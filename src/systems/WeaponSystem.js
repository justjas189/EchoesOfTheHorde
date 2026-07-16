import { GameConfig } from "../config/GameConfig.js";
import { ObjectPool } from "../core/ObjectPool.js";
import { OrbitingBlade } from "../entities/OrbitingBlade.js";
import { Projectile } from "../entities/Projectile.js";
import { WeaponEffect } from "../entities/WeaponEffect.js";
import {
  STARTING_WEAPON_ID,
  WeaponCatalog,
  WeaponDefinitions,
} from "../data/WeaponCatalog.js";

const FULL_CIRCLE = Math.PI * 2;

export class WeaponSystem {
  constructor(projectileSprite) {
    this.projectileSprite = projectileSprite;
    this._globalDamageMultiplier = 1;
    this._globalCooldownMultiplier = 1;
    this.ownedWeapons = new Map();
    this.activeProjectiles = [];
    this.activeBlades = [];
    this.activeEffects = [];
    this.attackEvents = [];
    this.visibleEnemies = [];
    this.elapsedTime = 0;

    this.projectilePool = new ObjectPool(
      () => new Projectile(),
      GameConfig.weapon.projectilePoolSize,
    );
    this.bladePool = new ObjectPool(() => new OrbitingBlade(), 3);
    this.effectPool = new ObjectPool(
      () => new WeaponEffect(),
      GameConfig.weapon.effectPoolSize,
    );

    this.acquireWeapon(STARTING_WEAPON_ID);
  }

  update(deltaTime, player, enemies, camera) {
    this.elapsedTime += deltaTime;
    this.attackEvents.length = 0;

    for (const projectile of this.activeProjectiles) {
      projectile.update(deltaTime);
      if (projectile.isOutside(camera)) projectile.deactivate();
    }
    for (const effect of this.activeEffects) effect.update(deltaTime);
    this.recycleInactiveEntities();

    for (const weapon of this.ownedWeapons.values()) {
      if (weapon.id === "arcaneBolt") {
        this.updateArcaneBolt(weapon, deltaTime, player, enemies);
      } else if (weapon.id === "orbitingBlade") {
        this.updateOrbitingBlade(weapon, deltaTime, player);
      } else if (weapon.id === "holyPulse") {
        this.updateHolyPulse(weapon, deltaTime, player);
      } else if (weapon.id === "lightningMark") {
        this.updateLightningMark(weapon, deltaTime, enemies, camera);
      }
    }
  }

  updateArcaneBolt(weapon, deltaTime, player, enemies) {
    weapon.cooldown -= deltaTime;
    if (weapon.cooldown > 0) return;

    const target = this.findNearestEnemy(player, enemies);
    if (!target) return;

    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return;

    const directionX = dx / distance;
    const directionY = dy / distance;
    const projectile = this.projectilePool.acquire();
    projectile.activate({
      x: player.x + directionX * GameConfig.weapon.muzzleOffset,
      y: player.y + directionY * GameConfig.weapon.muzzleOffset,
      directionX,
      directionY,
      speed: weapon.stats.projectileSpeed,
      damage: this.getEffectiveDamage(weapon.stats.damage),
      pierce: weapon.stats.pierce,
      knockbackForce: GameConfig.weapon.projectileKnockbackForce,
      sprite: this.projectileSprite,
      weaponId: weapon.id,
    });
    this.activeProjectiles.push(projectile);
    weapon.cooldown = this.getEffectiveCooldown(weapon.stats.cooldown);
  }

  updateOrbitingBlade(weapon, deltaTime, player) {
    weapon.angle = (weapon.angle + weapon.stats.orbitSpeed * deltaTime) % FULL_CIRCLE;
    const count = weapon.blades.length;

    for (let index = 0; index < count; index += 1) {
      const angle = weapon.angle + (index / count) * FULL_CIRCLE;
      weapon.blades[index].updatePosition(player, angle, weapon.stats.orbitRadius);
    }
  }

  updateHolyPulse(weapon, deltaTime, player) {
    weapon.cooldown -= deltaTime;
    if (weapon.cooldown > 0) return;

    this.attackEvents.push({
      type: "area",
      x: player.x,
      y: player.y,
      radius: weapon.stats.radius,
      damage: this.getEffectiveDamage(weapon.stats.damage),
      knockbackForce: GameConfig.weapon.pulseKnockbackForce,
    });
    this.spawnEffect(
      "pulse",
      player.x,
      player.y,
      weapon.stats.radius,
      GameConfig.weapon.pulseEffectDuration,
      weapon.definition.color,
    );
    weapon.cooldown = this.getEffectiveCooldown(weapon.stats.cooldown);
  }

  updateLightningMark(weapon, deltaTime, enemies, camera) {
    weapon.cooldown -= deltaTime;
    if (weapon.cooldown > 0) return;

    this.visibleEnemies.length = 0;
    for (const enemy of enemies) {
      if (
        enemy.isAlive &&
        enemy.x >= camera.left && enemy.x <= camera.right &&
        enemy.y >= camera.top && enemy.y <= camera.bottom
      ) {
        this.visibleEnemies.push(enemy);
      }
    }
    if (this.visibleEnemies.length === 0) return;

    const strikeCount = Math.min(weapon.stats.strikes, this.visibleEnemies.length);
    for (let index = 0; index < strikeCount; index += 1) {
      const randomIndex = index + Math.floor(
        Math.random() * (this.visibleEnemies.length - index),
      );
      const target = this.visibleEnemies[randomIndex];
      this.visibleEnemies[randomIndex] = this.visibleEnemies[index];
      this.visibleEnemies[index] = target;

      this.attackEvents.push({
        type: "target",
        target,
        damage: this.getEffectiveDamage(weapon.stats.damage),
        knockbackForce: 0,
      });
      this.spawnEffect(
        "lightning",
        target.x,
        target.y,
        target.radius,
        GameConfig.weapon.lightningEffectDuration,
        weapon.definition.color,
      );
    }
    weapon.cooldown = this.getEffectiveCooldown(weapon.stats.cooldown);
  }

  findNearestEnemy(origin, enemies) {
    let nearestEnemy = null;
    let nearestDistanceSquared = Infinity;

    for (const enemy of enemies) {
      if (!enemy.isAlive) continue;
      const dx = enemy.x - origin.x;
      const dy = enemy.y - origin.y;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared < nearestDistanceSquared) {
        nearestDistanceSquared = distanceSquared;
        nearestEnemy = enemy;
      }
    }
    return nearestEnemy;
  }

  spawnEffect(type, x, y, radius, duration, color) {
    const effect = this.effectPool.acquire();
    effect.activate(type, x, y, radius, duration, color);
    this.activeEffects.push(effect);
  }

  acquireWeapon(weaponId) {
    const definition = WeaponCatalog[weaponId];
    if (!definition || this.ownedWeapons.has(weaponId)) return false;

    const runtime = {
      id: weaponId,
      definition,
      level: 1,
      stats: definition.levels[0].stats,
      cooldown: 0,
      angle: 0,
      blades: [],
    };
    this.ownedWeapons.set(weaponId, runtime);
    this.refreshWeaponRuntime(runtime);
    return true;
  }

  levelUpWeapon(weaponId) {
    const runtime = this.ownedWeapons.get(weaponId);
    if (!runtime) return this.acquireWeapon(weaponId);
    if (runtime.level >= runtime.definition.maxLevel) return false;

    runtime.level += 1;
    runtime.stats = runtime.definition.levels[runtime.level - 1].stats;
    runtime.cooldown = Math.min(
      runtime.cooldown,
      this.getEffectiveCooldown(runtime.stats.cooldown),
    );
    this.refreshWeaponRuntime(runtime);
    return true;
  }

  refreshWeaponRuntime(runtime) {
    if (runtime.id !== "orbitingBlade") return;

    while (runtime.blades.length < runtime.stats.count) {
      const blade = this.bladePool.acquire();
      blade.resetHits();
      runtime.blades.push(blade);
      this.activeBlades.push(blade);
    }

    for (const blade of runtime.blades) {
      blade.configure({
        damage: this.getEffectiveDamage(runtime.stats.damage),
        size: runtime.stats.size,
        hitCooldown:
          runtime.stats.hitCooldown * this._globalCooldownMultiplier,
        color: runtime.definition.color,
      });
    }
  }

  getUpgradeChoices() {
    const choices = [];
    for (const definition of WeaponDefinitions) {
      const runtime = this.ownedWeapons.get(definition.id);
      if (runtime && runtime.level >= definition.maxLevel) continue;

      const currentLevel = runtime?.level ?? 0;
      const nextLevel = currentLevel + 1;
      const nextLevelData = definition.levels[nextLevel - 1];
      choices.push({
        id: `weapon:${definition.id}`,
        type: "weapon",
        categoryLabel: runtime ? "WEAPON UPGRADE" : "NEW WEAPON",
        weaponId: definition.id,
        name: definition.name,
        description: definition.description,
        effectText: nextLevelData.effectText,
        currentLevel,
        nextLevel,
        maxLevel: definition.maxLevel,
      });
    }
    return choices;
  }

  applyUpgradeChoice(upgradeId) {
    if (!upgradeId.startsWith("weapon:")) return false;
    return this.levelUpWeapon(upgradeId.slice("weapon:".length));
  }

  getOwnedWeapons() {
    return Array.from(this.ownedWeapons.values());
  }

  getWeapon(weaponId) {
    return this.ownedWeapons.get(weaponId) ?? null;
  }

  getEffectiveDamage(baseDamage) {
    return Math.round(baseDamage * this._globalDamageMultiplier * 100) / 100;
  }

  getEffectiveCooldown(baseCooldown) {
    if (baseCooldown === undefined) return Infinity;
    return baseCooldown * this._globalCooldownMultiplier;
  }

  get globalDamageMultiplier() {
    return this._globalDamageMultiplier;
  }

  set globalDamageMultiplier(value) {
    this._globalDamageMultiplier = value;
    const orbitingBlade = this.ownedWeapons.get("orbitingBlade");
    if (orbitingBlade) this.refreshWeaponRuntime(orbitingBlade);
  }

  get globalCooldownMultiplier() {
    return this._globalCooldownMultiplier;
  }

  set globalCooldownMultiplier(value) {
    this._globalCooldownMultiplier = value;
    for (const weapon of this.ownedWeapons.values()) {
      weapon.cooldown = Math.min(
        weapon.cooldown,
        this.getEffectiveCooldown(weapon.stats.cooldown),
      );
    }
    const orbitingBlade = this.ownedWeapons.get("orbitingBlade");
    if (orbitingBlade) this.refreshWeaponRuntime(orbitingBlade);
  }

  recycleInactiveEntities() {
    this.projectilePool.recycleInactive(this.activeProjectiles);
    this.effectPool.recycleInactive(this.activeEffects);
  }

  recycleInactiveProjectiles() {
    this.recycleInactiveEntities();
  }

  reset() {
    this.projectilePool.releaseAll(this.activeProjectiles);
    this.effectPool.releaseAll(this.activeEffects);
    this.bladePool.releaseAll(this.activeBlades);
    this.ownedWeapons.clear();
    this.attackEvents.length = 0;
    this.visibleEnemies.length = 0;
    this.elapsedTime = 0;
    this._globalDamageMultiplier = 1;
    this._globalCooldownMultiplier = 1;
    this.acquireWeapon(STARTING_WEAPON_ID);
  }
}
