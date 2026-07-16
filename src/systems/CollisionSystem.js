import { GameConfig } from "../config/GameConfig.js";

export class CollisionSystem {
  resolveWeaponHits(weaponSystem, enemies, damageNumberSystem, defeatedEnemies = []) {
    let kills = 0;
    kills += this.resolveProjectileHits(
      weaponSystem.activeProjectiles,
      enemies,
      damageNumberSystem,
      defeatedEnemies,
    );
    kills += this.resolveBladeHits(
      weaponSystem.activeBlades,
      weaponSystem.elapsedTime,
      enemies,
      damageNumberSystem,
      defeatedEnemies,
    );
    kills += this.resolveAttackEvents(
      weaponSystem.attackEvents,
      enemies,
      damageNumberSystem,
      defeatedEnemies,
    );
    return kills;
  }

  resolveProjectileHits(projectiles, enemies, damageNumberSystem, defeatedEnemies = []) {
    let kills = 0;

    for (const projectile of projectiles) {
      if (!projectile.isActive) continue;

      for (const enemy of enemies) {
        if (!enemy.isAlive || !projectile.canHit(enemy)) continue;
        if (!this.circlesOverlap(projectile, enemy)) continue;

        const speed = Math.hypot(projectile.velocity.x, projectile.velocity.y);
        const directionX = speed === 0 ? 0 : projectile.velocity.x / speed;
        const directionY = speed === 0 ? 0 : projectile.velocity.y / speed;
        projectile.registerHit(enemy);
        if (this.applyEnemyHit(
          enemy,
          projectile.damage,
          directionX,
          directionY,
          projectile.knockbackForce,
          damageNumberSystem,
          defeatedEnemies,
        )) {
          kills += 1;
        }
        if (!projectile.isActive) break;
      }
    }
    return kills;
  }

  resolveBladeHits(blades, currentTime, enemies, damageNumberSystem, defeatedEnemies) {
    let kills = 0;
    for (const blade of blades) {
      if (!blade.isActive || !blade.isPositioned) continue;
      for (const enemy of enemies) {
        if (!enemy.isAlive || !this.circlesOverlap(blade, enemy)) continue;
        if (!blade.canHit(enemy, currentTime)) continue;

        const dx = enemy.x - blade.x;
        const dy = enemy.y - blade.y;
        const distance = Math.hypot(dx, dy);
        if (this.applyEnemyHit(
          enemy,
          blade.damage,
          distance === 0 ? 0 : dx / distance,
          distance === 0 ? 0 : dy / distance,
          GameConfig.weapon.bladeKnockbackForce,
          damageNumberSystem,
          defeatedEnemies,
        )) {
          kills += 1;
        }
      }
    }
    return kills;
  }

  resolveAttackEvents(events, enemies, damageNumberSystem, defeatedEnemies) {
    let kills = 0;
    for (const event of events) {
      if (event.type === "target") {
        if (!event.target?.isAlive) continue;
        if (this.applyEnemyHit(
          event.target,
          event.damage,
          0,
          0,
          event.knockbackForce,
          damageNumberSystem,
          defeatedEnemies,
        )) {
          kills += 1;
        }
        continue;
      }

      if (event.type !== "area") continue;
      for (const enemy of enemies) {
        if (!enemy.isAlive) continue;
        const dx = enemy.x - event.x;
        const dy = enemy.y - event.y;
        const collisionDistance = event.radius + enemy.radius;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared > collisionDistance * collisionDistance) continue;

        const distance = Math.sqrt(distanceSquared);
        if (this.applyEnemyHit(
          enemy,
          event.damage,
          distance === 0 ? 0 : dx / distance,
          distance === 0 ? 0 : dy / distance,
          event.knockbackForce,
          damageNumberSystem,
          defeatedEnemies,
        )) {
          kills += 1;
        }
      }
    }
    return kills;
  }

  applyEnemyHit(
    enemy,
    damage,
    directionX,
    directionY,
    knockbackForce,
    damageNumberSystem,
    defeatedEnemies,
  ) {
    if (!enemy.isAlive) return false;
    if (knockbackForce > 0) {
      enemy.applyKnockback(directionX, directionY, knockbackForce);
    }
    damageNumberSystem.spawn(
      enemy.x,
      enemy.y - GameConfig.feedback.damageNumberOffsetY,
      damage,
    );
    const defeated = enemy.takeDamage(damage);
    if (defeated) defeatedEnemies.push(enemy);
    return defeated;
  }

  circlesOverlap(first, second) {
    const dx = first.x - second.x;
    const dy = first.y - second.y;
    const collisionDistance = first.radius + second.radius;
    return dx * dx + dy * dy <= collisionDistance * collisionDistance;
  }

  resolvePlayerEnemyContacts(player, enemies) {
    let playerWasDamaged = false;

    for (const enemy of enemies) {
      if (!enemy.isAlive) continue;

      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const minimumDistance = player.radius + enemy.radius;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared >= minimumDistance * minimumDistance) continue;

      const distance = Math.sqrt(distanceSquared);
      const normalX = distance === 0 ? 1 : dx / distance;
      const normalY = distance === 0 ? 0 : dy / distance;
      const pushDistance =
        minimumDistance - distance + GameConfig.collision.playerContactPadding;

      enemy.x += normalX * pushDistance;
      enemy.y += normalY * pushDistance;
      if (player.takeDamage(enemy.contactDamage)) playerWasDamaged = true;
    }
    return playerWasDamaged;
  }

  resolveEnemySeparation(enemies) {
    for (let firstIndex = 0; firstIndex < enemies.length; firstIndex += 1) {
      const first = enemies[firstIndex];
      if (!first.isAlive) continue;

      for (let secondIndex = firstIndex + 1; secondIndex < enemies.length; secondIndex += 1) {
        const second = enemies[secondIndex];
        if (!second.isAlive) continue;

        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const minimumDistance =
          (first.radius + second.radius) *
          GameConfig.collision.enemySeparationRatio;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared >= minimumDistance * minimumDistance) continue;

        const distance = Math.sqrt(distanceSquared);
        const normalX = distance === 0 ? 1 : dx / distance;
        const normalY = distance === 0 ? 0 : dy / distance;
        const correction = (minimumDistance - distance) * 0.5;

        first.x -= normalX * correction;
        first.y -= normalY * correction;
        second.x += normalX * correction;
        second.y += normalY * correction;
      }
    }
  }
}
