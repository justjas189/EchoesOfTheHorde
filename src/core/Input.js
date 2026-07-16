const GAME_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight",
  "KeyR", "Digit1", "Digit2", "Digit3", "Numpad1", "Numpad2", "Numpad3",
]);

const MOVEMENT_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight",
]);

const DIRECTION_BY_KEY = Object.freeze({
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
});

export class Input {
  constructor(target = window, pointerTarget = null) {
    this.keysDown = new Set();
    this.pressedKeys = new Set();
    this.Up = false;
    this.Down = false;
    this.Left = false;
    this.Right = false;
    this.lastDirection = "down";
    this.pointerPress = null;
    this.movementVector = {
      x: 0,
      y: 0,
      Up: false,
      Down: false,
      Left: false,
      Right: false,
      direction: this.lastDirection,
    };

    target.addEventListener("keydown", (event) => {
      if (!GAME_KEYS.has(event.code)) return;
      if (MOVEMENT_KEYS.has(event.code)) event.preventDefault();
      const isNewPress = !this.keysDown.has(event.code);
      if (isNewPress) {
        this.pressedKeys.add(event.code);
        if (DIRECTION_BY_KEY[event.code]) {
          this.lastDirection = DIRECTION_BY_KEY[event.code];
        }
      }
      this.keysDown.add(event.code);
    });

    target.addEventListener("keyup", (event) => {
      if (!GAME_KEYS.has(event.code)) return;
      if (MOVEMENT_KEYS.has(event.code)) event.preventDefault();
      this.keysDown.delete(event.code);
    });

    window.addEventListener("blur", () => {
      this.keysDown.clear();
      this.pressedKeys.clear();
    });

    pointerTarget?.addEventListener("pointerdown", (event) => {
      const bounds = pointerTarget.getBoundingClientRect();
      this.pointerPress = {
        x: ((event.clientX - bounds.left) / bounds.width) * pointerTarget.width,
        y: ((event.clientY - bounds.top) / bounds.height) * pointerTarget.height,
      };
    });
  }

  isDown(...codes) {
    return codes.some((code) => this.keysDown.has(code));
  }

  consumePress(code) {
    if (!this.pressedKeys.has(code)) return false;
    this.pressedKeys.delete(code);
    return true;
  }

  consumePointerPress() {
    const press = this.pointerPress;
    this.pointerPress = null;
    return press;
  }

  getMovementVector() {
    this.Up = this.isDown("KeyW", "ArrowUp");
    this.Down = this.isDown("KeyS", "ArrowDown");
    this.Left = this.isDown("KeyA", "ArrowLeft");
    this.Right = this.isDown("KeyD", "ArrowRight");

    const x = Number(this.Right) - Number(this.Left);
    const y = Number(this.Down) - Number(this.Up);
    const length = Math.hypot(x, y);
    this.movementVector.x = length === 0 ? 0 : x / length;
    this.movementVector.y = length === 0 ? 0 : y / length;
    this.movementVector.Up = this.Up;
    this.movementVector.Down = this.Down;
    this.movementVector.Left = this.Left;
    this.movementVector.Right = this.Right;
    this.movementVector.direction = this.getActiveDirection();
    return this.movementVector;
  }

  getActiveDirection() {
    if (this.isDirectionActive(this.lastDirection)) return this.lastDirection;
    if (this.Up) return "up";
    if (this.Down) return "down";
    if (this.Left) return "left";
    if (this.Right) return "right";
    return this.lastDirection;
  }

  isDirectionActive(direction) {
    if (direction === "up") return this.Up;
    if (direction === "down") return this.Down;
    if (direction === "left") return this.Left;
    if (direction === "right") return this.Right;
    return false;
  }
}
