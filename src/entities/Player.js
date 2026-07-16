import { GameConfig } from "../config/GameConfig.js";
import { moveTowards } from "../core/MathUtils.js";
import { Entity } from "./Entity.js";

export class Player extends Entity {
  constructor(x, y, directionalSprites) {
    super(x, y, GameConfig.player.radius);

    this.directionalSprites = directionalSprites;
    this.sprite = directionalSprites.idle.down;
    this.width = GameConfig.spriteSourceSize.width;
    this.height = GameConfig.spriteSourceSize.height;
    this.speed = GameConfig.player.speed;
    this.acceleration = GameConfig.player.acceleration;
    this.deceleration = GameConfig.player.deceleration;
    this.maxHealth = GameConfig.player.maxHealth;
    this.chestLuck = 0;
    this.coins = 0;
    this.invincibilityDuration = GameConfig.player.invincibilityDuration;
    this.idleFramesPerSecond = GameConfig.player.idleFramesPerSecond;
    this.runFramesPerSecond = GameConfig.player.runFramesPerSecond;

    // Deliberately much smaller than the artwork for fair-feeling collisions.
    this.reset(x, y);
  }

  reset(x = 0, y = 0) {
    this.resetTransform(x, y);
    this.speed = GameConfig.player.speed;
    this.acceleration = GameConfig.player.acceleration;
    this.deceleration = GameConfig.player.deceleration;
    this.maxHealth = GameConfig.player.maxHealth;
    this.chestLuck = 0;
    this.coins = 0;
    this.lastDirection = "down";
    this.animationState = "idle";
    this.animationFrame = 0;
    this.animationTimer = 0;
    this.sprite = this.directionalSprites.idle[this.lastDirection];
    this.currentHealth = this.maxHealth;
    this.hitFlashTimer = 0;
    this.invincibilityTimer = 0;
  }

  update(deltaTime, movement) {
    const isMoving = movement.x !== 0 || movement.y !== 0;
    const changeRate = isMoving ? this.acceleration : this.deceleration;
    const maximumChange = changeRate * deltaTime;

    this.velocity.x = moveTowards(
      this.velocity.x,
      movement.x * this.speed,
      maximumChange,
    );
    this.velocity.y = moveTowards(
      this.velocity.y,
      movement.y * this.speed,
      maximumChange,
    );

    this.x += this.velocity.x * deltaTime;
    this.y += this.velocity.y * deltaTime;
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - deltaTime);
    this.invincibilityTimer = Math.max(0, this.invincibilityTimer - deltaTime);
    this.updateSprite(deltaTime, isMoving, movement.direction);
  }

  updateSprite(deltaTime, isMoving, activeDirection) {
    if (isMoving && activeDirection) this.lastDirection = activeDirection;

    const nextState = isMoving ? "run" : "idle";
    const nextSprite = this.directionalSprites[nextState][this.lastDirection];

    if (this.sprite !== nextSprite) {
      this.sprite = nextSprite;
      this.animationState = nextState;
      this.animationFrame = 0;
      this.animationTimer = 0;
    }

    const framesPerSecond = isMoving
      ? this.runFramesPerSecond
      : this.idleFramesPerSecond;
    const frameDuration = 1 / framesPerSecond;
    this.animationTimer += deltaTime;

    while (this.animationTimer >= frameDuration) {
      this.animationTimer -= frameDuration;
      this.animationFrame =
        (this.animationFrame + 1) % this.directionalSprites.frameCount;
    }
  }

  get sourceFrameWidth() {
    return this.sprite.naturalWidth / this.directionalSprites.frameCount;
  }

  get sourceFrameHeight() {
    return this.sprite.naturalHeight;
  }

  get sourceFrameX() {
    return this.animationFrame * this.sourceFrameWidth;
  }

  takeDamage(amount) {
    if (this.invincibilityTimer > 0 || !this.isAlive) return false;

    this.currentHealth = Math.max(0, this.currentHealth - amount);
    this.hitFlashTimer = GameConfig.player.hitFlashDuration;
    this.invincibilityTimer = this.invincibilityDuration;
    if (this.currentHealth === 0) this.deactivate();
    return true;
  }

  get isAlive() {
    return this.isActive && this.currentHealth > 0;
  }

  render(renderer) {
    renderer.drawPlayer(this);
  }
}
