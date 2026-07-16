import { Game } from "./core/Game.js";
import { MainMenu } from "./ui/MainMenu.js";

const canvas = document.querySelector("#gameCanvas");
const gameShell = document.querySelector(".game-shell");

if (!(canvas instanceof HTMLCanvasElement) || !(gameShell instanceof HTMLElement)) {
  throw new Error("The game screen could not be found.");
}

let game = null;

const menu = await MainMenu.create(canvas, async (actionId) => {
  if (actionId !== "start-new-game") return;

  const nextGame = await Game.create(canvas);
  gameShell.dataset.screen = "game";
  canvas.setAttribute(
    "aria-label",
    "Game canvas. Move with WASD or the arrow keys. Press R to restart after game over.",
  );

  game = nextGame;
  game.start();
  window.game = game;
});

menu.start();

// These references make the tutorial examples easy to inspect in browser tools.
window.mainMenu = menu;
window.game = game;
