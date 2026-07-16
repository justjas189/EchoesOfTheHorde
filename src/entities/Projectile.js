import { GameConfig } from "../config/GameConfig.js";
import { Entity } from "./Entity.js";

export class Projectile extends Entity {
  constructor() {
    super(0, 0, GameConfig.weapon.projectileRadius);

    this.damage = 0;
    this.rotation = 0;
    this.sprite = null;
    this.weaponId = "";
    this.remainingPierce = 0;
    this.knockbackForce = 0;
    this.hitEnemies = new Set();
    this.isActive = false;
  }

  activate({
    x,
    y,
    directionX,
    directionY,
    speed,
    damage,
    pierce,
    knockbackForce,
    sprite,
    weaponId,
  }) {
    this.resetTransform(x, y);
    this.velocity.x = directionX * speed;
    this.velocity.y = directionY * speed;
    this.damage = damage;
    this.rotation = Math.atan2(directionY, directionX);
    this.sprite = sprite;
    this.weaponId = weaponId;
    this.remainingPierce = pierce;
    this.knockbackForce = knockbackForce;
    this.hitEnemies.clear();
    this.isActive = true;
  }

  canHit(enemy) {
    return !this.hitEnemies.has(enemy);
  }

  registerHit(enemy) {
    this.hitEnemies.add(enemy);
    if (this.remainingPierce <= 0) {
      this.deactivate();
      return;
    }
    this.remainingPierce -= 1;
  }

  update(deltaTime) {
    this.x += this.velocity.x * deltaTime;
    this.y += this.velocity.y * deltaTime;
  }

  isOutside(camera, padding = GameConfig.weapon.projectileCullPadding) {
    return (
      this.x < camera.left - padding ||
      this.x > camera.right + padding ||
      this.y < camera.top - padding ||
      this.y > camera.bottom + padding
    );
  }

  render(renderer) {
    if (this.isActive) renderer.drawProjectile(this);
  }
}
