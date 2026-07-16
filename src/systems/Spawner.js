import { GameConfig } from "../config/GameConfig.js";
import { ObjectPool } from "../core/ObjectPool.js";
import { Enemy } from "../entities/Enemy.js";

export class Spawner {
  constructor(sprites) {
    this.sprites = sprites;
    this.lastSpawnEdge = -1;
    this.enemyPool = new ObjectPool(
      () => new Enemy("slime", 0, 0, this.sprites.slime),
    );
  }

  spawnEnemy(camera, enemies, type, modifiers) {
    const edge = this.getSpawnEdge();
    let x;
    let y;

    if (edge === 0) {
      x = camera.left - GameConfig.spawn.padding;
      y = camera.top + Math.random() * camera.viewHeight;
    } else if (edge === 1) {
      x = camera.right + GameConfig.spawn.padding;
      y = camera.top + Math.random() * camera.viewHeight;
    } else if (edge === 2) {
      x = camera.left + Math.random() * camera.viewWidth;
      y = camera.top - GameConfig.spawn.padding;
    } else {
      x = camera.left + Math.random() * camera.viewWidth;
      y = camera.bottom + GameConfig.spawn.padding;
    }

    const enemy = this.enemyPool.acquire();
    enemy.reset(type, x, y, this.sprites[type], modifiers);
    enemies.push(enemy);
    return enemy;
  }

  getSpawnEdge() {
    let edge = Math.floor(Math.random() * 4);
    if (edge === this.lastSpawnEdge && Math.random() < 0.7) {
      edge = (edge + 1 + Math.floor(Math.random() * 3)) % 4;
    }
    this.lastSpawnEdge = edge;
    return edge;
  }

  recycleDefeated(enemies) {
    this.enemyPool.recycleInactive(enemies);
  }

  releaseAll(enemies) {
    this.enemyPool.releaseAll(enemies);
  }

  reset() {
    this.lastSpawnEdge = -1;
  }
}
