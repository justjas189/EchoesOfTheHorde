import { GameConfig } from "../config/GameConfig.js";

const SOURCE_SIZE = GameConfig.spriteSourceSize.width;
const PROJECTILE_SIZE = GameConfig.weapon.projectileDisplaySize;
const PLAYER_FRAME_COUNT = GameConfig.player.animationFrameCount;

const PLAYER_SPRITE_URLS = Object.freeze({
  idle: Object.freeze({
    up: new URL("../../player/Sprites/IDLE/idle_up.png", import.meta.url).href,
    down: new URL("../../player/Sprites/IDLE/idle_down.png", import.meta.url).href,
    left: new URL("../../player/Sprites/IDLE/idle_left.png", import.meta.url).href,
    right: new URL("../../player/Sprites/IDLE/idle_right.png", import.meta.url).href,
  }),
  run: Object.freeze({
    up: new URL("../../player/Sprites/RUN/run_up.png", import.meta.url).href,
    down: new URL("../../player/Sprites/RUN/run_down.png", import.meta.url).href,
    left: new URL("../../player/Sprites/RUN/run_left.png", import.meta.url).href,
    right: new URL("../../player/Sprites/RUN/run_right.png", import.meta.url).href,
  }),
});

export async function loadGameSprites() {
  const player = await loadPlayerDirectionalSprites();

  return {
    player,
    slime: createSlimeSprite(),
    bat: createBatSprite(),
    crawler: createCrawlerSprite(),
    brute: createBruteSprite(),
    elite: createEliteSprite(),
    projectile: createProjectileSprite(),
  };
}

async function loadPlayerDirectionalSprites() {
  const [idle, run] = await Promise.all([
    loadSpriteGroup(PLAYER_SPRITE_URLS.idle),
    loadSpriteGroup(PLAYER_SPRITE_URLS.run),
  ]);

  return {
    idle,
    run,
    frameCount: PLAYER_FRAME_COUNT,
  };
}

async function loadSpriteGroup(spriteUrls) {
  const entries = await Promise.all(
    Object.entries(spriteUrls).map(async ([direction, url]) => {
      const image = await loadImage(url);
      validatePlayerStrip(image, url);
      return [direction, image];
    }),
  );

  return Object.fromEntries(entries);
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image), { once: true });
    image.addEventListener(
      "error",
      () => reject(new Error(`Could not load player sprite: ${url}`)),
      { once: true },
    );
    image.src = url;
  });
}

function validatePlayerStrip(image, url) {
  if (image.naturalWidth % PLAYER_FRAME_COUNT !== 0) {
    throw new Error(
      `Player sprite width must contain ${PLAYER_FRAME_COUNT} equal frames: ${url}`,
    );
  }

  if (image.naturalHeight <= 0) {
    throw new Error(`Player sprite has an invalid height: ${url}`);
  }
}

function createSurface(size) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a procedural sprite.");

  context.translate(size / 2, size / 2);
  context.lineJoin = "round";
  context.lineCap = "round";
  return { canvas, context };
}

function createSlimeSprite() {
  const { canvas, context } = createSurface(SOURCE_SIZE);

  const aura = context.createRadialGradient(0, 8, 20, 0, 8, 78);
  aura.addColorStop(0, "rgba(126, 232, 141, 0.24)");
  aura.addColorStop(1, "rgba(126, 232, 141, 0)");
  context.fillStyle = aura;
  context.fillRect(-91, -91, 182, 182);

  const body = context.createLinearGradient(0, -65, 0, 70);
  body.addColorStop(0, "#82e78e");
  body.addColorStop(1, "#2f8f67");
  context.fillStyle = body;
  context.strokeStyle = "#102d2a";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(-66, 55);
  context.quadraticCurveTo(-72, 9, -38, -29);
  context.quadraticCurveTo(-13, -58, 3, -70);
  context.quadraticCurveTo(8, -46, 35, -30);
  context.quadraticCurveTo(70, 0, 68, 55);
  context.quadraticCurveTo(40, 75, 10, 63);
  context.quadraticCurveTo(-21, 79, -66, 55);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "rgba(223, 255, 214, 0.48)";
  context.beginPath();
  context.ellipse(-25, -24, 15, 25, -0.55, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#102d2a";
  context.beginPath();
  context.arc(-20, 15, 6, 0, Math.PI * 2);
  context.arc(23, 15, 6, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#17443a";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-9, 37);
  context.quadraticCurveTo(2, 44, 14, 35);
  context.stroke();

  return canvas;
}

function createBatSprite() {
  const { canvas, context } = createSurface(SOURCE_SIZE);

  const aura = context.createRadialGradient(0, 0, 15, 0, 0, 84);
  aura.addColorStop(0, "rgba(202, 142, 255, 0.24)");
  aura.addColorStop(1, "rgba(202, 142, 255, 0)");
  context.fillStyle = aura;
  context.fillRect(-91, -91, 182, 182);

  context.fillStyle = "#7450a7";
  context.strokeStyle = "#1b1731";
  context.lineWidth = 7;

  context.beginPath();
  context.moveTo(-18, -15);
  context.lineTo(-47, -53);
  context.lineTo(-82, -64);
  context.lineTo(-67, -24);
  context.lineTo(-82, 14);
  context.lineTo(-45, 8);
  context.lineTo(-18, 38);
  context.closePath();
  context.fill();
  context.stroke();

  context.beginPath();
  context.moveTo(18, -15);
  context.lineTo(47, -53);
  context.lineTo(82, -64);
  context.lineTo(67, -24);
  context.lineTo(82, 14);
  context.lineTo(45, 8);
  context.lineTo(18, 38);
  context.closePath();
  context.fill();
  context.stroke();

  const body = context.createLinearGradient(0, -50, 0, 55);
  body.addColorStop(0, "#b27bd1");
  body.addColorStop(1, "#4a356e");
  context.fillStyle = body;
  context.beginPath();
  context.moveTo(-27, -27);
  context.lineTo(-20, -60);
  context.lineTo(-4, -39);
  context.lineTo(20, -60);
  context.lineTo(27, -27);
  context.quadraticCurveTo(38, 20, 0, 59);
  context.quadraticCurveTo(-38, 20, -27, -27);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "#ffe681";
  context.shadowColor = "#ffe681";
  context.shadowBlur = 10;
  context.beginPath();
  context.arc(-10, -14, 4, 0, Math.PI * 2);
  context.arc(10, -14, 4, 0, Math.PI * 2);
  context.fill();

  return canvas;
}

function createCrawlerSprite() {
  const { canvas, context } = createSurface(SOURCE_SIZE);

  context.strokeStyle = "#173b3b";
  context.lineWidth = 8;
  for (const side of [-1, 1]) {
    for (const y of [-38, -5, 28]) {
      context.beginPath();
      context.moveTo(side * 35, y);
      context.lineTo(side * 66, y + 10);
      context.lineTo(side * 78, y + 28);
      context.stroke();
    }
  }

  const shell = context.createLinearGradient(0, -70, 0, 70);
  shell.addColorStop(0, "#72d8c0");
  shell.addColorStop(1, "#226f70");
  context.fillStyle = shell;
  context.strokeStyle = "#102b32";
  context.beginPath();
  context.ellipse(0, 3, 43, 67, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.strokeStyle = "rgba(202, 255, 226, 0.38)";
  context.lineWidth = 5;
  for (const y of [-31, -5, 22]) {
    context.beginPath();
    context.moveTo(-31, y);
    context.quadraticCurveTo(0, y + 13, 31, y);
    context.stroke();
  }

  context.fillStyle = "#ffe67b";
  context.shadowColor = "#ffe67b";
  context.shadowBlur = 9;
  context.beginPath();
  context.arc(-14, -42, 5, 0, Math.PI * 2);
  context.arc(14, -42, 5, 0, Math.PI * 2);
  context.fill();
  return canvas;
}

function createBruteSprite() {
  const { canvas, context } = createSurface(SOURCE_SIZE);

  const body = context.createLinearGradient(0, -73, 0, 72);
  body.addColorStop(0, "#c98150");
  body.addColorStop(1, "#673a38");
  context.fillStyle = body;
  context.strokeStyle = "#2b1b24";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(-62, 61);
  context.quadraticCurveTo(-79, 5, -55, -34);
  context.lineTo(-35, -65);
  context.lineTo(-13, -53);
  context.lineTo(0, -76);
  context.lineTo(16, -52);
  context.lineTo(39, -64);
  context.lineTo(58, -31);
  context.quadraticCurveTo(78, 13, 62, 61);
  context.quadraticCurveTo(0, 79, -62, 61);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "#3b2730";
  context.beginPath();
  context.arc(-25, 5, 8, 0, Math.PI * 2);
  context.arc(25, 5, 8, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#f0ae64";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-31, 34);
  context.quadraticCurveTo(0, 17, 31, 34);
  context.stroke();
  return canvas;
}

function createEliteSprite() {
  const { canvas, context } = createSurface(SOURCE_SIZE);

  context.shadowColor = "#e6b553";
  context.shadowBlur = 18;
  context.strokeStyle = "#f3cd72";
  context.lineWidth = 6;
  context.beginPath();
  context.arc(0, 4, 72, 0, Math.PI * 2);
  context.stroke();
  context.shadowBlur = 0;

  const body = context.createRadialGradient(-18, -25, 8, 0, 0, 74);
  body.addColorStop(0, "#8766b0");
  body.addColorStop(0.62, "#4c376e");
  body.addColorStop(1, "#251c3f");
  context.fillStyle = body;
  context.strokeStyle = "#130f23";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(-67, 60);
  context.quadraticCurveTo(-77, -4, -42, -51);
  context.lineTo(-20, -72);
  context.lineTo(0, -53);
  context.lineTo(22, -73);
  context.lineTo(43, -50);
  context.quadraticCurveTo(78, -4, 67, 60);
  context.quadraticCurveTo(0, 79, -67, 60);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "#ffe58a";
  context.shadowColor = "#ffe58a";
  context.shadowBlur = 13;
  context.beginPath();
  context.moveTo(-35, -4);
  context.lineTo(-10, -12);
  context.lineTo(-18, 7);
  context.closePath();
  context.moveTo(35, -4);
  context.lineTo(10, -12);
  context.lineTo(18, 7);
  context.closePath();
  context.fill();

  context.strokeStyle = "#e4b95a";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-28, 33);
  context.quadraticCurveTo(0, 48, 28, 33);
  context.stroke();
  return canvas;
}

function createProjectileSprite() {
  const { canvas, context } = createSurface(PROJECTILE_SIZE);

  context.shadowColor = "#fff09a";
  context.shadowBlur = 12;
  context.fillStyle = "#fff3a8";
  context.strokeStyle = "#d88745";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(21, 0);
  context.lineTo(-7, -10);
  context.lineTo(-17, 0);
  context.lineTo(-7, 10);
  context.closePath();
  context.fill();
  context.stroke();

  return canvas;
}
