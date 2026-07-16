import { GameConfig } from "../config/GameConfig.js";
import { Entity } from "./Entity.js";

export class Enemy extends Entity {
  constructor(type, x, y, sprite) {
    super(0, 0, 0);

    this.width = GameConfig.spriteSourceSize.width;
    this.height = GameConfig.spriteSourceSize.height;
    this.knockbackVelocity = { x: 0, y: 0 };
    this.reset(type, x, y, sprite);
  }

  reset(type, x, y, sprite, modifiers = {}) {
    const settings = GameConfig.enemies[type];
    if (!settings) throw new Error(`Unknown enemy type: ${type}`);

    this.resetTransform(x, y);
    this.type = type;
    this.sprite = sprite;
    const displayScale = settings.visual.displayScale ?? 1;
    this.width = GameConfig.spriteSourceSize.width * displayScale;
    this.height = GameConfig.spriteSourceSize.height * displayScale;
    this.speed = settings.speed * (modifiers.speedMultiplier ?? 1);
    this.maxHealth = settings.maxHealth * (modifiers.healthMultiplier ?? 1);
    this.currentHealth = this.maxHealth;
    this.radius = settings.radius;
    this.contactDamage = settings.contactDamage;
    this.knockbackResistance = settings.knockbackResistance;
    this.visual = settings.visual;
    this.knockbackVelocity.x = 0;
    this.knockbackVelocity.y = 0;
    this.hitFlashTimer = 0;
    this.animationTime = Math.random() * Math.PI * 2;
  }

  update(deltaTime, player) {
    if (!this.isAlive) return;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 0) {
      this.velocity.x = (dx / distance) * this.speed;
      this.velocity.y = (dy / distance) * this.speed;
    } else {
      this.velocity.x = 0;
      this.velocity.y = 0;
    }

    this.x += (this.velocity.x + this.knockbackVelocity.x) * deltaTime;
    this.y += (this.velocity.y + this.knockbackVelocity.y) * deltaTime;
    const knockbackDamping = Math.exp(-GameConfig.feedback.knockbackDamping * deltaTime);
    this.knockbackVelocity.x *= knockbackDamping;
    this.knockbackVelocity.y *= knockbackDamping;

    this.animationTime += deltaTime;
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - deltaTime);
  }

  takeDamage(amount) {
    if (!this.isAlive) return false;

    this.currentHealth -= amount;
    this.hitFlashTimer = GameConfig.feedback.enemyHitFlashDuration;

    if (this.currentHealth > 0) return false;

    this.currentHealth = 0;
    this.deactivate();
    return true;
  }

  applyKnockback(directionX, directionY, force) {
    const adjustedForce = force * this.knockbackResistance;
    this.knockbackVelocity.x += directionX * adjustedForce;
    this.knockbackVelocity.y += directionY * adjustedForce;
  }

  get isAlive() {
    return this.isActive;
  }

  render(renderer) {
    if (this.isActive) renderer.drawEnemy(this);
  }
}
