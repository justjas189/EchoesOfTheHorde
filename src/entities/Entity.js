export class Entity {
  constructor(x = 0, y = 0, radius = 0) {
    this.position = { x, y };
    this.velocity = { x: 0, y: 0 };
    this.radius = radius;
    this.isActive = true;
  }

  get x() {
    return this.position.x;
  }

  set x(value) {
    this.position.x = value;
  }

  get y() {
    return this.position.y;
  }

  set y(value) {
    this.position.y = value;
  }

  resetTransform(x, y) {
    this.position.x = x;
    this.position.y = y;
    this.velocity.x = 0;
    this.velocity.y = 0;
    this.isActive = true;
  }

  deactivate() {
    this.isActive = false;
  }

  update(_deltaTime) {}

  render(_renderer) {}
}
