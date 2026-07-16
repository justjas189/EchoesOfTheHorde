import { GameConfig } from "../config/GameConfig.js";

const UP_KEYS = new Set(["KeyW", "ArrowUp"]);
const DOWN_KEYS = new Set(["KeyS", "ArrowDown"]);
const SELECT_KEYS = new Set(["Enter", "Space"]);

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image), { once: true });
    image.addEventListener(
      "error",
      () => reject(new Error(`Could not load the menu background: ${source}`)),
      { once: true },
    );
    image.src = source;
  });
}

export class MainMenu {
  static async create(canvas, onSelect = () => {}) {
    const background = await loadImage(GameConfig.menu.backgroundImage);
    return new MainMenu(canvas, background, onSelect);
  }

  constructor(canvas, background, onSelect) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("A 2D canvas context is required for the main menu.");
    }

    this.background = background;
    this.onSelect = onSelect;
    this.selectedIndex = 0;
    this.isRunning = false;
    this.isActivating = false;
    this.frameRequest = null;
    this.boundFrame = this.frame.bind(this);
    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const { width, height } = GameConfig.menu.resolution;
    const scale = GameConfig.menu.pixelScale;
    this.canvas.width = width;
    this.canvas.height = height;

    // UI text is drawn small, then enlarged without smoothing for crisp pixels.
    this.interfaceCanvas = document.createElement("canvas");
    this.interfaceCanvas.width = width / scale;
    this.interfaceCanvas.height = height / scale;
    this.interfaceContext = this.interfaceCanvas.getContext("2d");
  }

  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    window.addEventListener("keydown", this.boundKeyDown);
    this.updateAccessibleLabel();
    this.canvas.focus();
    this.frameRequest = requestAnimationFrame(this.boundFrame);
  }

  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    window.removeEventListener("keydown", this.boundKeyDown);
    if (this.frameRequest !== null) {
      cancelAnimationFrame(this.frameRequest);
      this.frameRequest = null;
    }
  }

  handleKeyDown(event) {
    if (UP_KEYS.has(event.code)) {
      event.preventDefault();
      this.moveSelection(-1);
      return;
    }

    if (DOWN_KEYS.has(event.code)) {
      event.preventDefault();
      this.moveSelection(1);
      return;
    }

    if (SELECT_KEYS.has(event.code)) {
      event.preventDefault();
      this.activateSelection();
    }
  }

  moveSelection(offset) {
    const optionCount = GameConfig.menu.options.length;
    this.selectedIndex = (this.selectedIndex + offset + optionCount) % optionCount;
    this.updateAccessibleLabel();
  }

  async activateSelection() {
    if (this.isActivating) return;

    const option = GameConfig.menu.options[this.selectedIndex];
    this.isActivating = true;
    console.info(`[Main Menu] ${option.label} selected`);

    const startsGame = option.id === "start-new-game";
    if (startsGame) this.stop();

    try {
      await this.onSelect(option.id);
    } catch (error) {
      console.error("The selected menu action could not be completed.", error);
      if (startsGame) this.start();
    } finally {
      this.isActivating = false;
    }
  }

  updateAccessibleLabel() {
    const selected = GameConfig.menu.options[this.selectedIndex].label;
    this.canvas.setAttribute(
      "aria-label",
      `Main menu. ${selected} selected. Use W, S, or the arrow keys to navigate. Press Enter or Space to select.`,
    );
  }

  frame(timestamp) {
    if (!this.isRunning) return;

    this.render(timestamp);
    this.frameRequest = requestAnimationFrame(this.boundFrame);
  }

  render(timestamp) {
    this.drawBackground();
    this.drawReadabilityVeil();
    this.drawInterface(timestamp);
  }

  drawBackground() {
    const { width, height } = GameConfig.menu.resolution;

    this.context.imageSmoothingEnabled = true;
    // Fit the complete source image into the 1920x1200 menu without cropping.
    this.context.drawImage(this.background, 0, 0, width, height);
  }

  drawReadabilityVeil() {
    const { width, height } = GameConfig.menu.resolution;
    const veil = this.context.createRadialGradient(
      width / 2,
      height * 0.72,
      60,
      width / 2,
      height * 0.72,
      width * 0.27,
    );
    veil.addColorStop(0, "rgb(18 8 4 / 34%)");
    veil.addColorStop(0.7, "rgb(18 8 4 / 16%)");
    veil.addColorStop(1, "rgb(18 8 4 / 0%)");
    this.context.fillStyle = veil;
    this.context.fillRect(0, 0, width, height);
  }

  drawInterface(timestamp) {
    const ui = this.interfaceContext;
    if (!ui) return;

    const { colors, options, pixelScale } = GameConfig.menu;
    const width = this.interfaceCanvas.width;
    const height = this.interfaceCanvas.height;
    const centerX = width / 2;

    ui.clearRect(0, 0, width, height);
    ui.textAlign = "center";
    ui.textBaseline = "middle";
    ui.lineJoin = "round";

    const pulse = this.reducedMotion
      ? 1
      : 0.78 + Math.sin(timestamp * 0.004) * 0.22;
    const firstOptionY = 325;
    const optionSpacing = 55;

    options.forEach((option, index) => {
      const isSelected = index === this.selectedIndex;
      const y = firstOptionY + index * optionSpacing;
      ui.font = '700 24px "Courier New", monospace';

      if (isSelected) {
        ui.save();
        ui.shadowColor = colors.glow;
        ui.shadowBlur = 8 * pulse;
        this.drawOutlinedText(ui, option.label, centerX, y, {
          font: '700 24px "Courier New", monospace',
          fill: colors.selectedText,
          outerWidth: 4,
          innerWidth: 1.5,
        });

        const halfTextWidth = ui.measureText(option.label).width / 2;
        this.drawDiamond(ui, centerX - halfTextWidth - 27, y, 7, pulse);
        this.drawDiamond(ui, centerX + halfTextWidth + 27, y, 7, pulse);
        ui.restore();
      } else {
        this.drawOutlinedText(ui, option.label, centerX, y, {
          font: '700 24px "Courier New", monospace',
          fill: colors.text,
          outerWidth: 4,
          innerWidth: 1.5,
        });
      }
    });

    this.context.imageSmoothingEnabled = false;
    this.context.drawImage(
      this.interfaceCanvas,
      0,
      0,
      width * pixelScale,
      height * pixelScale,
    );
  }

  drawOutlinedText(context, text, x, y, style) {
    const colors = GameConfig.menu.colors;
    context.font = style.font;
    context.strokeStyle = colors.outline;
    context.lineWidth = style.outerWidth;
    context.strokeText(text, x, y);
    context.strokeStyle = colors.innerOutline;
    context.lineWidth = style.innerWidth;
    context.strokeText(text, x, y);
    context.fillStyle = style.fill;
    context.fillText(text, x, y);
  }

  drawDiamond(context, x, y, size, pulse) {
    context.beginPath();
    context.moveTo(x, y - size);
    context.lineTo(x + size * 0.72, y);
    context.lineTo(x, y + size);
    context.lineTo(x - size * 0.72, y);
    context.closePath();
    context.fillStyle = GameConfig.menu.colors.selectedText;
    context.globalAlpha = pulse;
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = GameConfig.menu.colors.outline;
    context.lineWidth = 2;
    context.stroke();
  }
}
