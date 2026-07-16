import {
  PassiveCatalog,
  PassiveDefinitions,
} from "../data/PassiveCatalog.js";

export class PassiveSystem {
  constructor() {
    this.levels = new Map();
  }

  getUpgradeChoices() {
    const choices = [];
    for (const definition of PassiveDefinitions) {
      const currentLevel = this.getLevel(definition.id);
      if (currentLevel >= definition.maxLevel) continue;

      const nextLevel = currentLevel + 1;
      choices.push({
        id: `passive:${definition.id}`,
        type: "passive",
        categoryLabel: currentLevel === 0 ? "NEW PASSIVE" : "PASSIVE UPGRADE",
        passiveId: definition.id,
        name: definition.name,
        description: definition.description,
        effectText: definition.levels[nextLevel - 1].effectText,
        currentLevel,
        nextLevel,
        maxLevel: definition.maxLevel,
      });
    }
    return choices;
  }

  applyUpgradeChoice(upgradeId, context) {
    if (!upgradeId.startsWith("passive:")) return false;
    return this.levelUpPassive(upgradeId.slice("passive:".length), context);
  }

  levelUpPassive(passiveId, context) {
    const definition = PassiveCatalog[passiveId];
    if (!definition) return false;

    const currentLevel = this.getLevel(passiveId);
    if (currentLevel >= definition.maxLevel) return false;

    const nextLevelData = definition.levels[currentLevel];
    for (const passiveEffect of nextLevelData.effects) {
      this.applyEffect(passiveEffect, context);
    }
    this.levels.set(passiveId, currentLevel + 1);
    return true;
  }

  applyEffect(passiveEffect, context) {
    const target = context[passiveEffect.target];
    if (!target) throw new Error(`Unknown passive target: ${passiveEffect.target}`);

    const currentValue = target[passiveEffect.property];
    if (passiveEffect.operation === "set") {
      target[passiveEffect.property] = passiveEffect.value;
      return;
    }
    if (passiveEffect.operation === "add") {
      target[passiveEffect.property] = currentValue + passiveEffect.value;
      return;
    }
    if (passiveEffect.operation === "clampedAdd") {
      target[passiveEffect.property] = Math.min(
        target[passiveEffect.maximumProperty],
        currentValue + passiveEffect.value,
      );
      return;
    }
    throw new Error(`Unknown passive operation: ${passiveEffect.operation}`);
  }

  getLevel(passiveId) {
    return this.levels.get(passiveId) ?? 0;
  }

  getOwnedPassives() {
    return PassiveDefinitions
      .filter((definition) => this.getLevel(definition.id) > 0)
      .map((definition) => ({
        id: definition.id,
        definition,
        level: this.getLevel(definition.id),
      }));
  }

  reset() {
    this.levels.clear();
  }
}
