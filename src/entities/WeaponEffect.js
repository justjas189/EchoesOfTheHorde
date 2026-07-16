import { Entity } from "./Entity.js";

export class WeaponEffect extends Entity {
  constructor() {
    super();
    this.type = "pulse";
    this.age = 0;
    this.duration = 0;
    this.color = "#ffffff";
    this.seed = 0;
    this.isActive = false;
  }

  activate(type, x, y, radius, duration, color) {
    this.resetTransform(x, y);
    this.type = type;
    this.radius = radius;
    this.duration = duration;
    this.color = color;
    this.age = 0;
    this.seed = Math.random() * 1000;
  }

  update(deltaTime) {
    this.age += deltaTime;
    if (this.age >= this.duration) this.deactivate();
  }

  get progress() {
    return this.duration <= 0 ? 1 : Math.min(1, this.age / this.duration);
  }

  render(renderer) {
    if (this.isActive) renderer.drawWeaponEffect(this);
  }
}
