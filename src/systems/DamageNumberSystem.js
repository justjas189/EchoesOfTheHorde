import { GameConfig } from "../config/GameConfig.js";
import { ObjectPool } from "../core/ObjectPool.js";
import { DamageNumber } from "../entities/DamageNumber.js";

export class DamageNumberSystem {
  constructor() {
    this.activeNumbers = [];
    this.numberPool = new ObjectPool(
      () => new DamageNumber(),
      GameConfig.feedback.damageNumberPoolSize,
    );
  }

  spawn(x, y, value) {
    const number = this.numberPool.acquire();
    number.activate(x, y, value);
    this.activeNumbers.push(number);
  }

  update(deltaTime) {
    for (const number of this.activeNumbers) number.update(deltaTime);
    this.recycleInactiveNumbers();
  }

  recycleInactiveNumbers() {
    this.numberPool.recycleInactive(this.activeNumbers);
  }

  reset() {
    this.numberPool.releaseAll(this.activeNumbers);
  }
}
