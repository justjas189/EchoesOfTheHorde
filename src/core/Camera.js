export class Camera {
  constructor(viewWidth, viewHeight) {
    this.x = 0;
    this.y = 0;
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.shakeTimeRemaining = 0;
  }

  snapTo(x, y) {
    this.x = x;
    this.y = y;
  }

  update(deltaTime) {
    if (this.shakeTimeRemaining <= 0) {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
      return;
    }

    this.shakeTimeRemaining = Math.max(0, this.shakeTimeRemaining - deltaTime);
    const strength = this.shakeDuration === 0
      ? 0
      : this.shakeTimeRemaining / this.shakeDuration;
    this.shakeOffsetX = (Math.random() * 2 - 1) * this.shakeIntensity * strength;
    this.shakeOffsetY = (Math.random() * 2 - 1) * this.shakeIntensity * strength;
  }

  shake(intensity, duration) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
    this.shakeTimeRemaining = Math.max(this.shakeTimeRemaining, duration);
  }

  resetShake() {
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.shakeTimeRemaining = 0;
  }

  worldToScreen(worldX, worldY) {
    return {
      x: worldX - this.x + this.viewWidth / 2 + this.shakeOffsetX,
      y: worldY - this.y + this.viewHeight / 2 + this.shakeOffsetY,
    };
  }

  worldToScreenX(worldX) {
    return worldX - this.x + this.viewWidth / 2 + this.shakeOffsetX;
  }

  worldToScreenY(worldY) {
    return worldY - this.y + this.viewHeight / 2 + this.shakeOffsetY;
  }

  get left() {
    return this.x - this.viewWidth / 2;
  }

  get top() {
    return this.y - this.viewHeight / 2;
  }

  get right() {
    return this.x + this.viewWidth / 2;
  }

  get bottom() {
    return this.y + this.viewHeight / 2;
  }
}
