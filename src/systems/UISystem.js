import { GameConfig } from "../config/GameConfig.js";
import { clamp } from "../core/MathUtils.js";

export class UISystem {
  constructor(context) {
    this.context = context;
  }

  draw({
    fps,
    player,
    survivalTime,
    killCount,
    experience,
    weapons,
    passives,
    wave,
  }) {
    const context = this.context;
    context.save();

    context.fillStyle = "rgba(2, 8, 14, 0.72)";
    context.strokeStyle = "rgba(121, 231, 209, 0.22)";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(40, 40, 650, 270, 18);
    context.fill();
    context.stroke();

    context.fillStyle = "#bffcf0";
    context.font = "700 34px system-ui, sans-serif";
    context.fillText("HORDE GAME PROTOTYPE", 70, 92);

    context.fillStyle = "#7f9eaa";
    context.font = "500 22px system-ui, sans-serif";
    context.fillText("MOVE · WASD / ARROW KEYS", 70, 127);

    context.fillStyle = "#e6fbff";
    context.font = "600 24px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(`TIME   ${formatTime(survivalTime)}`, 70, 171);
    context.fillText(`KILLS  ${killCount.toString().padStart(3, "0")}`, 330, 171);

    const healthRatio = player.currentHealth / player.maxHealth;
    const healthColor = healthRatio > 0.5
      ? "#62d99a"
      : healthRatio > 0.25
        ? "#e6c45f"
        : "#ef6c68";
    context.fillStyle = "#d9edf0";
    context.font = "700 20px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText("HP", 70, 218);
    this.drawBar(120, 193, 530, 30, healthRatio, healthColor);

    context.fillStyle = "#f4ffff";
    context.textAlign = "center";
    context.font = "700 17px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(
      `${Math.ceil(player.currentHealth)} / ${player.maxHealth}`,
      385,
      215,
    );
    context.textAlign = "left";

    context.fillStyle = "#91aeb8";
    context.font = "500 20px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(`FPS  ${Math.round(fps).toString().padStart(3, " ")}`, 70, 274);
    context.fillText(`POS  ${Math.round(player.x)}, ${Math.round(player.y)}`, 220, 274);
    context.fillText(`COINS  ${player.coins}`, 500, 274);

    context.restore();
    this.drawWaveStatus(wave);
    this.drawLoadout(weapons, passives);
    this.drawXPBar(experience);
  }

  drawWaveStatus(wave) {
    if (!wave) return;

    const context = this.context;
    const centerX = context.canvas.width / 2;
    const panelWidth = 440;
    const panelHeight = 48;
    const panelX = centerX - panelWidth / 2;
    const panelY = 40;

    context.save();
    context.fillStyle = "rgba(2, 8, 14, 0.72)";
    context.strokeStyle = "rgba(240, 198, 111, 0.38)";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(panelX, panelY, panelWidth, panelHeight, 15);
    context.fill();
    context.stroke();

    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#f0c66f";
    context.font = "800 19px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(
      `WAVE ${wave.waveNumber} · ${wave.waveName.toUpperCase()}`,
      centerX,
      panelY + panelHeight / 2 + 1,
    );

    if (wave.announcementTimer > 0) {
      const progress = clamp(wave.announcementProgress, 0, 1);
      const fadeIn = clamp((1 - progress) * 6, 0, 1);
      const fadeOut = clamp(progress * 3, 0, 1);
      context.globalAlpha = Math.min(fadeIn, fadeOut);
      context.fillStyle = "#ffe08a";
      context.shadowColor = "rgba(240, 198, 111, 0.65)";
      context.shadowBlur = 18;
      context.font = "900 42px system-ui, sans-serif";
      context.fillText(`WAVE ${wave.waveNumber}`, centerX, 145);
      context.shadowBlur = 0;
      context.fillStyle = "#d7edf0";
      context.font = "700 20px ui-monospace, SFMono-Regular, Consolas, monospace";
      context.fillText(wave.announcementMessage.toUpperCase(), centerX, 184);
    }
    context.restore();
  }

  drawLoadout(weaponSystem, passiveSystem) {
    const context = this.context;
    const weapons = weaponSystem.getOwnedWeapons();
    const passives = passiveSystem.getOwnedPassives();
    const width = 410;
    const weaponRowHeight = 46;
    const passiveRowHeight = 42;
    const passiveRowCount = Math.max(1, passives.length);
    const height =
      139 + weapons.length * weaponRowHeight + passiveRowCount * passiveRowHeight;
    const x = context.canvas.width - width - 40;
    const y = 40;

    context.save();
    context.fillStyle = "rgba(2, 8, 14, 0.76)";
    context.strokeStyle = "rgba(121, 231, 209, 0.24)";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(x, y, width, height, 18);
    context.fill();
    context.stroke();

    context.fillStyle = "#9abcc4";
    context.font = "800 20px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText("WEAPONS", x + 28, y + 39);

    let cursorY = y + 77;
    weapons.forEach((weapon, index) => {
      this.drawLoadoutRow(
        weapon.definition,
        weapon.level,
        weapon.definition.maxLevel,
        x,
        cursorY + index * weaponRowHeight,
        width,
      );
    });

    cursorY += weapons.length * weaponRowHeight;
    context.strokeStyle = "rgba(121, 231, 209, 0.16)";
    context.beginPath();
    context.moveTo(x + 24, cursorY - 18);
    context.lineTo(x + width - 24, cursorY - 18);
    context.stroke();

    context.fillStyle = "#9abcc4";
    context.font = "800 20px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText("PASSIVES", x + 28, cursorY + 11);
    cursorY += 48;

    if (passives.length === 0) {
      context.fillStyle = "#587481";
      context.font = "700 17px ui-monospace, SFMono-Regular, Consolas, monospace";
      context.fillText("NONE YET", x + 28, cursorY);
    } else {
      passives.forEach((passive, index) => {
        this.drawLoadoutRow(
          passive.definition,
          passive.level,
          passive.definition.maxLevel,
          x,
          cursorY + index * passiveRowHeight,
          width,
          17,
        );
      });
    }
    context.restore();
  }

  drawLoadoutRow(definition, level, maxLevel, x, y, width, fontSize = 19) {
    const context = this.context;
    context.fillStyle = definition.color;
    context.beginPath();
    context.arc(x + 30, y - 7, 7, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#e8fbff";
    context.font = `700 ${fontSize}px system-ui, sans-serif`;
    context.fillText(definition.name, x + 50, y);
    context.textAlign = "right";
    context.fillStyle = level >= maxLevel ? "#ffe08a" : "#79ead1";
    context.font = "800 17px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(level >= maxLevel ? "MAX" : `LV ${level}`, x + width - 25, y);
    context.textAlign = "left";
  }

  drawXPBar(experience) {
    const context = this.context;
    const barWidth = 1440;
    const barHeight = 34;
    const barX = (context.canvas.width - barWidth) / 2;
    const barY = context.canvas.height - 58;

    context.save();
    context.fillStyle = "rgba(3, 10, 18, 0.9)";
    context.strokeStyle = "rgba(104, 225, 255, 0.58)";
    context.lineWidth = 3;
    context.beginPath();
    context.roundRect(barX, barY, barWidth, barHeight, 12);
    context.fill();
    context.stroke();

    if (experience.xpRatio > 0) {
      const gradient = context.createLinearGradient(barX, 0, barX + barWidth, 0);
      gradient.addColorStop(0, "#3e9dff");
      gradient.addColorStop(1, "#74f1d0");
      context.fillStyle = gradient;
      context.beginPath();
      context.roundRect(
        barX + 4,
        barY + 4,
        (barWidth - 8) * clamp(experience.xpRatio, 0, 1),
        barHeight - 8,
        8,
      );
      context.fill();
    }

    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "800 19px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.lineWidth = 5;
    context.strokeStyle = "rgba(2, 7, 12, 0.9)";
    const label = `LEVEL ${experience.level}  ·  ${experience.currentXP} / ${experience.requiredXP} XP`;
    context.strokeText(label, context.canvas.width / 2, barY + barHeight / 2 + 1);
    context.fillStyle = "#ecffff";
    context.fillText(label, context.canvas.width / 2, barY + barHeight / 2 + 1);
    context.restore();
  }

  drawLevelUp(choices) {
    const context = this.context;
    context.save();
    context.fillStyle = "rgba(1, 5, 10, 0.82)";
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);

    context.textAlign = "center";
    context.fillStyle = "#ffe38a";
    context.font = "900 72px system-ui, sans-serif";
    context.fillText("LEVEL UP!", context.canvas.width / 2, 150);

    context.fillStyle = "#9abcc4";
    context.font = "700 24px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(
      "CHOOSE ONE UPGRADE · CLICK A CARD OR PRESS 1, 2, OR 3",
      context.canvas.width / 2,
      205,
    );

    choices.forEach((choice, index) => {
      this.drawUpgradeCard(choice, index);
    });
    context.restore();
  }

  drawUpgradeCard(choice, index) {
    const context = this.context;
    const bounds = this.getLevelUpCardBounds(index);

    context.fillStyle = "rgba(8, 24, 34, 0.97)";
    context.strokeStyle = "rgba(112, 229, 211, 0.62)";
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, 26);
    context.fill();
    context.stroke();

    context.fillStyle = "#f1c969";
    context.beginPath();
    context.arc(bounds.x + 54, bounds.y + 55, 27, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#172029";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "900 28px system-ui, sans-serif";
    context.fillText((index + 1).toString(), bounds.x + 54, bounds.y + 56);

    const categoryColor = choice.type === "weapon"
      ? "#6fcfff"
      : choice.type === "passive"
        ? "#7fe0b8"
        : "#d9a7ff";
    context.font = "800 15px ui-monospace, SFMono-Regular, Consolas, monospace";
    const categoryWidth = context.measureText(choice.categoryLabel).width + 28;
    const categoryX = bounds.x + bounds.width - categoryWidth - 32;
    context.fillStyle = `${categoryColor}22`;
    context.strokeStyle = categoryColor;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(categoryX, bounds.y + 34, categoryWidth, 34, 10);
    context.fill();
    context.stroke();
    context.fillStyle = categoryColor;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      choice.categoryLabel,
      categoryX + categoryWidth / 2,
      bounds.y + 51,
    );

    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    context.fillStyle = "#dffcf5";
    context.font = "900 30px system-ui, sans-serif";
    this.drawWrappedText(choice.name, bounds.x + 38, bounds.y + 128, bounds.width - 76, 38);

    context.fillStyle = "#91aeb8";
    context.font = "600 22px system-ui, sans-serif";
    this.drawWrappedText(
      choice.description,
      bounds.x + 38,
      bounds.y + 205,
      bounds.width - 76,
      31,
    );

    context.fillStyle = "rgba(2, 10, 16, 0.72)";
    context.beginPath();
    context.roundRect(bounds.x + 30, bounds.y + 295, bounds.width - 60, 82, 16);
    context.fill();

    context.fillStyle = "#79ead1";
    context.font = "800 20px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(
      choice.type === "reward"
        ? "NO LEVEL · INSTANT EFFECT"
        : `LEVEL ${choice.currentLevel} → ${choice.nextLevel}`,
      bounds.x + 50,
      bounds.y + 328,
    );
    context.fillStyle = "#ffe08a";
    context.font = "700 19px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(choice.effectText, bounds.x + 50, bounds.y + 359);
  }

  getLevelUpCardBounds(index) {
    const layout = GameConfig.levelUpUI;
    const totalWidth = layout.cardWidth * 3 + layout.cardGap * 2;
    const startX = (this.context.canvas.width - totalWidth) / 2;
    return {
      x: startX + index * (layout.cardWidth + layout.cardGap),
      y: layout.cardTop,
      width: layout.cardWidth,
      height: layout.cardHeight,
    };
  }

  getLevelUpChoiceIndexAt(x, y) {
    for (let index = 0; index < 3; index += 1) {
      const bounds = this.getLevelUpCardBounds(index);
      if (
        x >= bounds.x &&
        x <= bounds.x + bounds.width &&
        y >= bounds.y &&
        y <= bounds.y + bounds.height
      ) {
        return index;
      }
    }
    return -1;
  }

  drawWrappedText(text, x, y, maximumWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let lineY = y;

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (this.context.measureText(candidate).width <= maximumWidth) {
        line = candidate;
        continue;
      }

      this.context.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    }

    if (line) this.context.fillText(line, x, lineY);
  }

  drawGameOver({ survivalTime, killCount, level }) {
    const context = this.context;
    const panelWidth = 720;
    const panelHeight = 470;
    const panelX = (context.canvas.width - panelWidth) / 2;
    const panelY = (context.canvas.height - panelHeight) / 2;

    context.save();
    context.fillStyle = "rgba(1, 5, 10, 0.78)";
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);

    context.fillStyle = "rgba(8, 19, 29, 0.96)";
    context.strokeStyle = "rgba(255, 134, 112, 0.62)";
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(panelX, panelY, panelWidth, panelHeight, 28);
    context.fill();
    context.stroke();

    context.textAlign = "center";
    context.fillStyle = "#ff9a82";
    context.font = "800 64px system-ui, sans-serif";
    context.fillText("RUN ENDED", context.canvas.width / 2, panelY + 92);

    context.fillStyle = "#8faab5";
    context.font = "600 22px system-ui, sans-serif";
    context.fillText(
      "THE HORDE OVERTOOK THE WANDERER",
      context.canvas.width / 2,
      panelY + 132,
    );

    context.fillStyle = "#e9fbff";
    context.font = "700 28px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.fillText(
      `SURVIVAL TIME  ${formatTime(survivalTime)}`,
      context.canvas.width / 2,
      panelY + 210,
    );
    context.fillText(
      `ENEMIES SLAIN  ${killCount}`,
      context.canvas.width / 2,
      panelY + 262,
    );
    context.fillText(
      `FINAL LEVEL    ${level}`,
      context.canvas.width / 2,
      panelY + 314,
    );

    context.fillStyle = "#bffcf0";
    context.font = "800 28px system-ui, sans-serif";
    context.fillText("PRESS R TO RESTART", context.canvas.width / 2, panelY + 400);
    context.restore();
  }

  drawBar(x, y, width, height, ratio, color) {
    const context = this.context;
    const clampedRatio = clamp(ratio, 0, 1);

    context.fillStyle = "rgba(2, 7, 12, 0.86)";
    context.strokeStyle = "rgba(214, 244, 240, 0.28)";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(x, y, width, height, height / 2);
    context.fill();
    context.stroke();

    if (clampedRatio <= 0) return;

    context.fillStyle = color;
    context.beginPath();
    context.roundRect(
      x + 3,
      y + 3,
      (width - 6) * clampedRatio,
      height - 6,
      (height - 6) / 2,
    );
    context.fill();
  }
}

function formatTime(totalSeconds) {
  const wholeSeconds = Math.floor(totalSeconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const seconds = wholeSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}
