import { GameConfig } from "../config/GameConfig.js";
import { moveTowards } from "../core/MathUtils.js";
import { Entity } from "./Entity.js";

export class XPGem extends Entity {
  constructor() {
    super(0, 0, 12);
    this.isActive = false;
    this.value = 1;
    this.color = "#49bfff";
    this.size = 26;
    this.animationTime = 0;
  }

  activate(x, y, drop) {
    this.resetTransform(x, y);
    this.value = drop.value;
    this.color = drop.color;
    this.size = drop.size;
    this.radius = drop.size * 0.36;
    this.animationTime = Math.random() * Math.PI * 2;
  }

  update(deltaTime, player, magnetRadius) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 0 && distance <= magnetRadius) {
      const pullRatio = 1 - distance / magnetRadius;
      const targetSpeed =
        GameConfig.experience.magnetMinimumSpeed +
        pullRatio *
          (GameConfig.experience.magnetMaximumSpeed -
            GameConfig.experience.magnetMinimumSpeed);
      const maximumChange = GameConfig.experience.magnetAcceleration * deltaTime;
      this.velocity.x = moveTowards(
        this.velocity.x,
        (dx / distance) * targetSpeed,
        maximumChange,
      );
      this.velocity.y = moveTowards(
        this.velocity.y,
        (dy / distance) * targetSpeed,
        maximumChange,
      );
    } else {
      const damping = Math.exp(-GameConfig.experience.idleDamping * deltaTime);
      this.velocity.x *= damping;
      this.velocity.y *= damping;
    }

    this.x += this.velocity.x * deltaTime;
    this.y += this.velocity.y * deltaTime;
    this.animationTime += deltaTime;
  }

  render(renderer) {
    if (this.isActive) renderer.drawXPGem(this);
  }
}
