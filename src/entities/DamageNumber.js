import { GameConfig } from "../config/GameConfig.js";
import { Entity } from "./Entity.js";

export class DamageNumber extends Entity {
  constructor() {
    super(0, 0, 0);

    this.value = 0;
    this.lifetime = 0;
    this.maximumLifetime = GameConfig.feedback.damageNumberLifetime;
    this.isActive = false;
  }

  activate(x, y, value) {
    this.resetTransform(x, y);
    this.value = value;
    this.velocity.x =
      (Math.random() * 2 - 1) * GameConfig.feedback.damageNumberHorizontalDrift;
    this.velocity.y = GameConfig.feedback.damageNumberInitialVelocityY;
    this.lifetime = this.maximumLifetime;
  }

  update(deltaTime) {
    this.x += this.velocity.x * deltaTime;
    this.y += this.velocity.y * deltaTime;
    this.velocity.y += GameConfig.feedback.damageNumberGravity * deltaTime;
    this.lifetime = Math.max(0, this.lifetime - deltaTime);
    if (this.lifetime === 0) this.isActive = false;
  }

  get alpha() {
    return Math.min(1, this.lifetime / GameConfig.feedback.damageNumberFadeDuration);
  }

  get scale() {
    const age = 1 - this.lifetime / this.maximumLifetime;
    return age < 0.12 ? 0.78 + (age / 0.12) * 0.32 : 1.1 - age * 0.1;
  }

  render(renderer) {
    if (this.isActive) renderer.drawDamageNumber(this);
  }
}
