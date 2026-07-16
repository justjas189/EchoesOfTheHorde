import { Entity } from "./Entity.js";

export class OrbitingBlade extends Entity {
  constructor() {
    super();
    this.rotation = 0;
    this.damage = 0;
    this.hitCooldown = 0;
    this.color = "#ffffff";
    this.lastHitTimes = new Map();
    this.isPositioned = false;
  }

  configure({ damage, size, hitCooldown, color }) {
    this.damage = damage;
    this.radius = size;
    this.hitCooldown = hitCooldown;
    this.color = color;
    this.isActive = true;
  }

  updatePosition(player, angle, orbitRadius) {
    this.x = player.x + Math.cos(angle) * orbitRadius;
    this.y = player.y + Math.sin(angle) * orbitRadius;
    this.rotation = angle + Math.PI / 2;
    this.isPositioned = true;
  }

  canHit(enemy, currentTime) {
    const lastHitTime = this.lastHitTimes.get(enemy) ?? -Infinity;
    if (currentTime - lastHitTime < this.hitCooldown) return false;
    this.lastHitTimes.set(enemy, currentTime);
    return true;
  }

  resetHits() {
    this.lastHitTimes.clear();
    this.isPositioned = false;
  }

  render(renderer) {
    if (this.isActive && this.isPositioned) renderer.drawOrbitingBlade(this);
  }
}
