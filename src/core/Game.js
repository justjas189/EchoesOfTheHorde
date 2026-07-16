import { loadGameSprites } from "../assets/ProceduralSprites.js";
import { GameConfig } from "../config/GameConfig.js";
import { Player } from "../entities/Player.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { DamageNumberSystem } from "../systems/DamageNumberSystem.js";
import { ExperienceSystem } from "../systems/ExperienceSystem.js";
import { PassiveSystem } from "../systems/PassiveSystem.js";
import { Renderer } from "../systems/Renderer.js";
import { Spawner } from "../systems/Spawner.js";
import { UISystem } from "../systems/UISystem.js";
import { UpgradeSystem } from "../systems/UpgradeSystem.js";
import { WeaponSystem } from "../systems/WeaponSystem.js";
import { WaveDirector } from "../systems/WaveDirector.js";
import { Camera } from "./Camera.js";
import { Input } from "./Input.js";

export const INTERNAL_WIDTH = GameConfig.internalResolution.width;
export const INTERNAL_HEIGHT = GameConfig.internalResolution.height;

const GAME_STATES = Object.freeze({
  RUNNING: "running",
  LEVEL_UP: "levelUp",
  GAME_OVER: "gameOver",
});

export class Game {
  static async create(canvas) {
    const sprites = await loadGameSprites();
    return new Game(canvas, sprites);
  }

  constructor(canvas, sprites) {
    this.canvas = canvas;
    this.canvas.width = INTERNAL_WIDTH;
    this.canvas.height = INTERNAL_HEIGHT;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("A 2D canvas context is required to run the game.");
    }

    this.context = context;
    this.input = new Input(window, canvas);
    this.camera = new Camera(INTERNAL_WIDTH, INTERNAL_HEIGHT);
    this.renderer = new Renderer(context, this.camera);
    this.ui = new UISystem(context);
    this.spawner = new Spawner(sprites);
    this.waveDirector = new WaveDirector();
    this.collisionSystem = new CollisionSystem();
    this.damageNumberSystem = new DamageNumberSystem();
    this.experienceSystem = new ExperienceSystem();
    this.passiveSystem = new PassiveSystem();
    this.upgradeSystem = new UpgradeSystem();
    this.weaponSystem = new WeaponSystem(sprites.projectile);
    this.player = new Player(0, 0, sprites.player);
    this.enemies = [];
    this.defeatedEnemies = [];
    this.levelUpChoices = [];
    this.survivalTime = 0;
    this.killCount = 0;
    this.state = GAME_STATES.RUNNING;
    this.camera.snapTo(this.player.x, this.player.y);

    this.isRunning = false;
    this.lastTimestamp = 0;
    this.framesPerSecond = 0;
    this.frameRequest = null;
    this.boundFrame = this.frame.bind(this);

    document.addEventListener("visibilitychange", () => {
      // Avoid a large movement jump after returning to a background tab.
      this.lastTimestamp = 0;
    });
  }

  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.lastTimestamp = 0;
    this.frameRequest = requestAnimationFrame(this.boundFrame);
    this.canvas.focus();
  }

  stop() {
    this.isRunning = false;

    if (this.frameRequest !== null) {
      cancelAnimationFrame(this.frameRequest);
      this.frameRequest = null;
    }
  }

  frame(timestamp) {
    if (!this.isRunning) return;

    if (this.lastTimestamp === 0) {
      this.lastTimestamp = timestamp;
    }

    // Cap delta time so a paused tab cannot move the player a huge distance.
    const deltaTime = Math.min(
      (timestamp - this.lastTimestamp) / 1000,
      GameConfig.timing.maximumDeltaTime,
    );
    this.lastTimestamp = timestamp;

    this.update(deltaTime);
    this.render();

    this.frameRequest = requestAnimationFrame(this.boundFrame);
  }

  update(deltaTime) {
    const restartPressed = this.input.consumePress("KeyR");
    if (this.state === GAME_STATES.GAME_OVER) {
      if (restartPressed) this.restart();
      this.camera.update(deltaTime);
      return;
    }

    if (this.state === GAME_STATES.LEVEL_UP) {
      this.handleLevelUpInput();
      this.camera.update(deltaTime);
      return;
    }

    // Ignore number/click presses made during combat so they cannot select later.
    this.consumeLevelUpChoiceInput();

    this.survivalTime += deltaTime;

    const movement = this.input.getMovementVector();
    this.player.update(deltaTime, movement);
    this.camera.snapTo(this.player.x, this.player.y);

    const spawnCount = this.waveDirector.update(
      deltaTime,
      this.survivalTime,
      this.enemies.length,
    );
    for (let index = 0; index < spawnCount; index += 1) {
      this.spawner.spawnEnemy(
        this.camera,
        this.enemies,
        this.waveDirector.chooseEnemyType(),
        this.waveDirector.enemyModifiers,
      );
    }
    for (const enemy of this.enemies) {
      enemy.update(deltaTime, this.player);
    }

    this.collisionSystem.resolveEnemySeparation(this.enemies);
    this.weaponSystem.update(
      deltaTime,
      this.player,
      this.enemies,
      this.camera,
    );
    this.defeatedEnemies.length = 0;
    const killsThisFrame = this.collisionSystem.resolveWeaponHits(
      this.weaponSystem,
      this.enemies,
      this.damageNumberSystem,
      this.defeatedEnemies,
    );
    this.killCount += killsThisFrame;
    for (const enemy of this.defeatedEnemies) {
      this.experienceSystem.spawnDrop(enemy.x, enemy.y);
    }
    const playerWasDamaged = this.collisionSystem.resolvePlayerEnemyContacts(
      this.player,
      this.enemies,
    );
    if (playerWasDamaged) {
      this.camera.shake(
        GameConfig.feedback.cameraShakeIntensity,
        GameConfig.feedback.cameraShakeDuration,
      );
    }

    this.damageNumberSystem.update(deltaTime);
    this.experienceSystem.update(deltaTime, this.player);
    this.camera.update(deltaTime);
    this.weaponSystem.recycleInactiveProjectiles();
    this.spawner.recycleDefeated(this.enemies);

    if (!this.player.isAlive) {
      this.levelUpChoices.length = 0;
      this.state = GAME_STATES.GAME_OVER;
    } else if (this.experienceSystem.pendingLevelUps > 0) {
      this.enterLevelUp();
    }

    if (deltaTime > 0) {
      const currentFps = 1 / deltaTime;
      const smoothing = GameConfig.timing.fpsSmoothing;
      this.framesPerSecond = this.framesPerSecond === 0
        ? currentFps
        : this.framesPerSecond * (1 - smoothing) + currentFps * smoothing;
    }
  }

  restart() {
    this.spawner.releaseAll(this.enemies);

    this.spawner.reset();
    this.waveDirector.reset();
    this.weaponSystem.reset();
    this.damageNumberSystem.reset();
    this.experienceSystem.reset();
    this.passiveSystem.reset();
    this.upgradeSystem.reset();
    this.player.reset(0, 0);
    this.camera.snapTo(this.player.x, this.player.y);
    this.camera.resetShake();

    this.survivalTime = 0;
    this.killCount = 0;
    this.levelUpChoices.length = 0;
    this.framesPerSecond = 0;
    this.lastTimestamp = 0;
    this.state = GAME_STATES.RUNNING;
  }

  render() {
    this.renderer.beginFrame();
    this.renderer.drawBackground();
    this.renderer.renderEntities(this.experienceSystem.activeGems);
    this.renderer.renderEntities(this.enemies);
    this.player.render(this.renderer);
    this.renderer.renderEntities(this.weaponSystem.activeBlades);
    this.renderer.renderEntities(this.weaponSystem.activeProjectiles);
    this.renderer.renderEntities(this.weaponSystem.activeEffects);
    this.renderer.renderEntities(this.damageNumberSystem.activeNumbers);
    this.ui.draw({
      fps: this.framesPerSecond,
      player: this.player,
      survivalTime: this.survivalTime,
      killCount: this.killCount,
      experience: this.experienceSystem,
      weapons: this.weaponSystem,
      passives: this.passiveSystem,
      wave: this.waveDirector,
    });

    if (this.state === GAME_STATES.GAME_OVER) {
      this.ui.drawGameOver({
        survivalTime: this.survivalTime,
        killCount: this.killCount,
        level: this.level,
      });
    } else if (this.state === GAME_STATES.LEVEL_UP) {
      this.ui.drawLevelUp(this.levelUpChoices);
    }
  }

  enterLevelUp() {
    if (
      this.state !== GAME_STATES.RUNNING ||
      !this.player.isAlive ||
      this.experienceSystem.pendingLevelUps <= 0
    ) {
      return;
    }

    this.levelUpChoices = this.upgradeSystem.getChoices(3, {
      weaponSystem: this.weaponSystem,
      passiveSystem: this.passiveSystem,
    });
    if (this.levelUpChoices.length === 0) return;
    this.state = GAME_STATES.LEVEL_UP;
  }

  handleLevelUpInput() {
    const choiceIndex = this.consumeLevelUpChoiceInput();
    if (choiceIndex < 0) return;
    this.selectUpgrade(choiceIndex);
  }

  consumeLevelUpChoiceInput() {
    const keyGroups = [
      ["Digit1", "Numpad1"],
      ["Digit2", "Numpad2"],
      ["Digit3", "Numpad3"],
    ];
    let selectedIndex = -1;

    keyGroups.forEach((codes, index) => {
      for (const code of codes) {
        if (this.input.consumePress(code)) selectedIndex = index;
      }
    });

    const pointerPress = this.input.consumePointerPress();
    if (pointerPress) {
      selectedIndex = this.ui.getLevelUpChoiceIndexAt(
        pointerPress.x,
        pointerPress.y,
      );
    }

    return selectedIndex;
  }

  selectUpgrade(choiceIndex) {
    if (this.state !== GAME_STATES.LEVEL_UP) return false;

    const choice = this.levelUpChoices[choiceIndex];
    if (!choice) return false;

    const applied = this.upgradeSystem.applyUpgrade(choice.id, {
      player: this.player,
      weaponSystem: this.weaponSystem,
      passiveSystem: this.passiveSystem,
      experienceSystem: this.experienceSystem,
    });
    if (!applied) return false;

    this.experienceSystem.consumePendingLevelUp();
    if (this.experienceSystem.pendingLevelUps > 0) {
      this.levelUpChoices = this.upgradeSystem.getChoices(3, {
        weaponSystem: this.weaponSystem,
        passiveSystem: this.passiveSystem,
      });
    } else {
      this.levelUpChoices.length = 0;
      this.state = GAME_STATES.RUNNING;
    }
    return true;
  }

  get level() {
    return this.experienceSystem.level;
  }
}
