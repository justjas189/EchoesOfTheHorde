import { GameConfig } from "../config/GameConfig.js";
import { ObjectPool } from "../core/ObjectPool.js";
import { XPGem } from "../entities/XPGem.js";

export function getRequiredXP(level) {
  const progression = GameConfig.experience;
  return Math.floor(
    progression.baseLevelXP +
      Math.pow(Math.max(0, level - 1), progression.levelExponent) *
        progression.levelGrowth,
  );
}

export class ExperienceSystem {
  constructor() {
    this.activeGems = [];
    this.gemPool = new ObjectPool(
      () => new XPGem(),
      GameConfig.experience.gemPoolSize,
    );
    this.reset();
  }

  reset() {
    this.gemPool.releaseAll(this.activeGems);
    this.currentXP = 0;
    this.level = 1;
    this.requiredXP = getRequiredXP(this.level);
    this.pendingLevelUps = 0;
    this.magnetRadius = GameConfig.experience.magnetRadius;
    this.pickupRadius = GameConfig.experience.pickupRadius;
  }

  spawnDrop(x, y) {
    const gem = this.gemPool.acquire();
    gem.activate(x, y, this.rollDrop());
    this.activeGems.push(gem);
  }

  rollDrop() {
    const roll = Math.random();
    let cumulativeChance = 0;

    for (const drop of GameConfig.experience.drops) {
      cumulativeChance += drop.chance;
      if (roll <= cumulativeChance) return drop;
    }

    return GameConfig.experience.drops[0];
  }

  update(deltaTime, player) {
    let levelsGained = 0;
    const pickupDistanceSquared = this.pickupRadius * this.pickupRadius;

    for (const gem of this.activeGems) {
      if (!gem.isActive) continue;

      gem.update(deltaTime, player, this.magnetRadius);
      const dx = player.x - gem.x;
      const dy = player.y - gem.y;
      if (dx * dx + dy * dy > pickupDistanceSquared) continue;

      gem.deactivate();
      levelsGained += this.addXP(gem.value);
    }

    this.gemPool.recycleInactive(this.activeGems);
    return levelsGained;
  }

  addXP(amount) {
    this.currentXP += amount;
    let levelsGained = 0;

    while (this.currentXP >= this.requiredXP) {
      this.currentXP -= this.requiredXP;
      this.level += 1;
      this.requiredXP = getRequiredXP(this.level);
      this.pendingLevelUps += 1;
      levelsGained += 1;
    }

    return levelsGained;
  }

  consumePendingLevelUp() {
    if (this.pendingLevelUps <= 0) return false;
    this.pendingLevelUps -= 1;
    return true;
  }

  get xpRatio() {
    return this.requiredXP === 0 ? 0 : this.currentXP / this.requiredXP;
  }
}
