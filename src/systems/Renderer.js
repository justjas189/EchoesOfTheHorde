import { GameConfig } from "../config/GameConfig.js";
import { clamp } from "../core/MathUtils.js";

export class Renderer {
  constructor(context, camera) {
    this.context = context;
    this.camera = camera;
    this.width = context.canvas.width;
    this.height = context.canvas.height;

    this.context.imageSmoothingEnabled = true;
    this.context.imageSmoothingQuality = "high";

    this.backgroundGlow = context.createRadialGradient(
      this.width / 2,
      this.height / 2,
      20,
      this.width / 2,
      this.height / 2,
      this.height * 0.72,
    );
    this.backgroundGlow.addColorStop(0, "rgba(38, 100, 111, 0.12)");
    this.backgroundGlow.addColorStop(1, "rgba(2, 7, 13, 0.46)");
  }

  beginFrame() {
    this.context.clearRect(0, 0, this.width, this.height);
  }

  renderEntities(entities) {
    for (const entity of entities) entity.render(this);
  }

  drawBackground() {
    const context = this.context;
    const gridSize = GameConfig.rendering.gridSize;
    const majorGridSize = gridSize * 4;

    context.fillStyle = "#081421";
    context.fillRect(0, 0, this.width, this.height);

    this.drawGrid(gridSize, "rgba(116, 174, 190, 0.07)", 2);
    this.drawGrid(majorGridSize, "rgba(124, 224, 205, 0.10)", 3);

    context.fillStyle = this.backgroundGlow;
    context.fillRect(0, 0, this.width, this.height);
  }

  drawEnemy(enemy) {
    const context = this.context;

    const screenX = this.camera.worldToScreenX(enemy.x);
    const screenY = this.camera.worldToScreenY(enemy.y);
    const cullPadding = enemy.width;
    if (
      screenX < -cullPadding ||
      screenX > this.width + cullPadding ||
      screenY < -cullPadding ||
      screenY > this.height + cullPadding
    ) {
      return;
    }

    const visual = enemy.visual;
    const bob =
      Math.sin(enemy.animationTime * visual.bobFrequency) * visual.bobAmount;
    const wobble =
      Math.sin(enemy.animationTime * visual.wobbleFrequency) * visual.wobbleAmount;

    context.save();
    context.translate(screenX, screenY + bob);
    context.rotate(wobble);

    context.fillStyle = "rgba(0, 0, 0, 0.30)";
    context.beginPath();
    context.ellipse(0, 56 - bob, visual.shadowWidth, 18, 0, 0, Math.PI * 2);
    context.fill();

    context.drawImage(
      enemy.sprite,
      -enemy.width / 2,
      -enemy.height / 2,
      enemy.width,
      enemy.height,
    );

    if (enemy.hitFlashTimer > 0) {
      const flashStrength =
        enemy.hitFlashTimer / GameConfig.feedback.enemyHitFlashDuration;
      context.save();
      context.globalCompositeOperation = "screen";
      context.globalAlpha = flashStrength * 0.72;
      context.drawImage(
        enemy.sprite,
        -enemy.width / 2,
        -enemy.height / 2,
        enemy.width,
        enemy.height,
      );
      context.restore();

      context.globalAlpha = flashStrength;
      context.strokeStyle = "#fffbd1";
      context.lineWidth = 6;
      context.beginPath();
      context.arc(0, 0, enemy.radius + 7, 0, Math.PI * 2);
      context.stroke();
    }

    context.restore();

    const bar = GameConfig.rendering.enemyHealthBar;
    const healthBarScale = Math.min(1.35, enemy.width / GameConfig.spriteSourceSize.width);
    this.drawHealthBar(
      screenX,
      screenY + bob - enemy.height / 2 - 15,
      bar.width * healthBarScale,
      bar.height,
      enemy.currentHealth / enemy.maxHealth,
      visual.healthBarColor,
    );
  }

  drawProjectile(projectile) {
    const context = this.context;
    const size = GameConfig.weapon.projectileDisplaySize;

    const screenX = this.camera.worldToScreenX(projectile.x);
    const screenY = this.camera.worldToScreenY(projectile.y);

    context.save();
    context.translate(screenX, screenY);
    context.rotate(projectile.rotation);

    context.strokeStyle = "rgba(255, 210, 108, 0.45)";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(-36, 0);
    context.lineTo(-12, 0);
    context.stroke();

    context.drawImage(projectile.sprite, -size / 2, -size / 2, size, size);
    context.restore();
  }

  drawOrbitingBlade(blade) {
    const context = this.context;
    const screenX = this.camera.worldToScreenX(blade.x);
    const screenY = this.camera.worldToScreenY(blade.y);
    const size = blade.radius;

    context.save();
    context.translate(screenX, screenY);
    context.rotate(blade.rotation);
    context.shadowColor = blade.color;
    context.shadowBlur = 16;
    context.fillStyle = blade.color;
    context.strokeStyle = "rgba(28, 20, 17, 0.92)";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(0, -size);
    context.quadraticCurveTo(size * 0.9, 0, 0, size);
    context.lineTo(-size * 0.42, size * 0.25);
    context.lineTo(-size * 0.42, -size * 0.25);
    context.closePath();
    context.fill();
    context.stroke();
    context.restore();
  }

  drawWeaponEffect(effect) {
    if (effect.type === "pulse") {
      this.drawPulseEffect(effect);
    } else if (effect.type === "lightning") {
      this.drawLightningEffect(effect);
    }
  }

  drawPulseEffect(effect) {
    const context = this.context;
    const screenX = this.camera.worldToScreenX(effect.x);
    const screenY = this.camera.worldToScreenY(effect.y);
    const progress = effect.progress;
    const radius = effect.radius * (0.55 + progress * 0.45);

    context.save();
    context.globalAlpha = 1 - progress;
    context.strokeStyle = effect.color;
    context.shadowColor = effect.color;
    context.shadowBlur = 26;
    context.lineWidth = 18 * (1 - progress) + 4;
    context.beginPath();
    context.arc(screenX, screenY, radius, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  drawLightningEffect(effect) {
    const context = this.context;
    const targetX = this.camera.worldToScreenX(effect.x);
    const targetY = this.camera.worldToScreenY(effect.y);
    const startY = targetY - 430;
    const segments = 8;

    context.save();
    context.globalAlpha = 1 - effect.progress;
    context.strokeStyle = effect.color;
    context.shadowColor = effect.color;
    context.shadowBlur = 24;
    context.lineWidth = 10;
    context.beginPath();
    context.moveTo(targetX, startY);
    for (let index = 1; index < segments; index += 1) {
      const ratio = index / segments;
      const offset = Math.sin(effect.seed + index * 9.7) * 34 * (1 - ratio * 0.5);
      context.lineTo(targetX + offset, startY + (targetY - startY) * ratio);
    }
    context.lineTo(targetX, targetY);
    context.stroke();

    context.fillStyle = effect.color;
    context.beginPath();
    context.arc(targetX, targetY, 24 * (1 - effect.progress) + 8, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  drawXPGem(gem) {
    const context = this.context;
    const screenX = this.camera.worldToScreenX(gem.x);
    const screenY = this.camera.worldToScreenY(gem.y);
    const cullPadding = gem.size * 2;
    if (
      screenX < -cullPadding ||
      screenX > this.width + cullPadding ||
      screenY < -cullPadding ||
      screenY > this.height + cullPadding
    ) {
      return;
    }

    const bob = Math.sin(gem.animationTime * 4.5) * 4;
    const pulse = 1 + Math.sin(gem.animationTime * 6) * 0.08;
    const halfSize = (gem.size / 2) * pulse;

    context.save();
    context.translate(screenX, screenY + bob);
    context.shadowColor = gem.color;
    context.shadowBlur = 18;
    context.fillStyle = gem.color;
    context.strokeStyle = "rgba(235, 255, 255, 0.82)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, -halfSize);
    context.lineTo(halfSize * 0.72, 0);
    context.lineTo(0, halfSize);
    context.lineTo(-halfSize * 0.72, 0);
    context.closePath();
    context.fill();
    context.stroke();

    context.shadowBlur = 0;
    context.globalAlpha = 0.62;
    context.strokeStyle = "#ffffff";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, -halfSize * 0.66);
    context.lineTo(0, halfSize * 0.66);
    context.stroke();
    context.restore();
  }

  drawDamageNumber(number) {
    const context = this.context;
    const damageLabel = Number.isInteger(number.value)
      ? number.value.toString()
      : number.value.toFixed(1);

    const screenX = this.camera.worldToScreenX(number.x);
    const screenY = this.camera.worldToScreenY(number.y);

    context.save();
    context.translate(screenX, screenY);
    context.scale(number.scale, number.scale);
    context.globalAlpha = number.alpha;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "800 30px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.lineWidth = 7;
    context.strokeStyle = "rgba(18, 12, 17, 0.88)";
    context.strokeText(damageLabel, 0, 0);
    context.fillStyle = "#ffe58c";
    context.fillText(damageLabel, 0, 0);
    context.restore();
  }

  drawGrid(gridSize, color, lineWidth) {
    const context = this.context;
    const xOffset = ((-this.camera.left % gridSize) + gridSize) % gridSize;
    const yOffset = ((-this.camera.top % gridSize) + gridSize) % gridSize;

    context.beginPath();
    for (let x = xOffset; x <= this.width; x += gridSize) {
      context.moveTo(Math.round(x), 0);
      context.lineTo(Math.round(x), this.height);
    }
    for (let y = yOffset; y <= this.height; y += gridSize) {
      context.moveTo(0, Math.round(y));
      context.lineTo(this.width, Math.round(y));
    }

    context.strokeStyle = color;
    context.lineWidth = lineWidth;
    context.stroke();
  }

  drawPlayer(player) {
    const context = this.context;
    const screenX = this.camera.worldToScreenX(player.x);
    const screenY = this.camera.worldToScreenY(player.y);

    context.save();
    context.translate(screenX, screenY);

    context.fillStyle = "rgba(0, 0, 0, 0.34)";
    context.beginPath();
    context.ellipse(0, 58, 58, 24, 0, 0, Math.PI * 2);
    context.fill();

    const isFlashing =
      player.invincibilityTimer > 0 &&
      Math.floor(player.invincibilityTimer * 20) % 2 === 0;
    if (isFlashing) context.globalAlpha = 0.38;
    context.drawImage(
      player.sprite,
      player.sourceFrameX,
      0,
      player.sourceFrameWidth,
      player.sourceFrameHeight,
      -player.width / 2,
      -player.height / 2,
      player.width,
      player.height,
    );
    context.globalAlpha = 1;

    if (player.hitFlashTimer > 0) {
      const pulse = player.hitFlashTimer / GameConfig.player.hitPulseDuration;
      context.globalAlpha = pulse;
      context.strokeStyle = "#ff9f7a";
      context.lineWidth = 10;
      context.beginPath();
      context.arc(0, 0, player.radius + 18 * (1 - pulse), 0, Math.PI * 2);
      context.stroke();
    }

    context.restore();
    const bar = GameConfig.rendering.playerHealthBar;
    this.drawHealthBar(
      screenX,
      screenY + bar.offsetY,
      bar.width,
      bar.height,
      player.currentHealth / player.maxHealth,
      "#65dfa0",
    );
  }

  drawHealthBar(centerX, topY, width, height, ratio, color) {
    const context = this.context;
    const clampedRatio = clamp(ratio, 0, 1);
    const left = centerX - width / 2;

    context.save();
    context.fillStyle = "rgba(3, 8, 13, 0.82)";
    context.strokeStyle = "rgba(228, 250, 246, 0.38)";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(left, topY, width, height, height / 2);
    context.fill();
    context.stroke();

    if (clampedRatio > 0) {
      context.fillStyle = color;
      context.beginPath();
      context.roundRect(
        left + 2,
        topY + 2,
        (width - 4) * clampedRatio,
        height - 4,
        Math.max(1, (height - 4) / 2),
      );
      context.fill();
    }

    context.restore();
  }
}
