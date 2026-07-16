import { FallbackUpgradeCatalog } from "../data/UpgradeCatalog.js";

export class UpgradeSystem {
  constructor(fallbackCatalog = FallbackUpgradeCatalog) {
    this.fallbackCatalog = fallbackCatalog;
  }

  getChoices(count = 3, context = {}) {
    const available = [];
    if (context.weaponSystem) {
      available.push(...context.weaponSystem.getUpgradeChoices());
    }
    if (context.passiveSystem) {
      available.push(...context.passiveSystem.getUpgradeChoices());
    }

    this.shuffle(available);
    const choices = available.slice(0, count);

    // Near the end of a run, rewards fill empty cards so every menu stays usable.
    if (choices.length < count) {
      const fallbacks = [...this.fallbackCatalog];
      this.shuffle(fallbacks);
      choices.push(...fallbacks.slice(0, count - choices.length));
    }
    return choices;
  }

  applyUpgrade(upgradeId, context) {
    if (upgradeId.startsWith("weapon:")) {
      return context.weaponSystem?.applyUpgradeChoice(upgradeId) ?? false;
    }
    if (upgradeId.startsWith("passive:")) {
      return context.passiveSystem?.applyUpgradeChoice(upgradeId, context) ?? false;
    }

    const fallback = this.fallbackCatalog.find((entry) => entry.id === upgradeId);
    if (!fallback) return false;
    for (const fallbackEffect of fallback.effects) {
      this.applyEffect(fallbackEffect, context);
    }
    return true;
  }

  applyEffect(upgradeEffect, context) {
    const target = context[upgradeEffect.target];
    if (!target) throw new Error(`Unknown upgrade target: ${upgradeEffect.target}`);

    const currentValue = target[upgradeEffect.property];
    if (upgradeEffect.operation === "add") {
      target[upgradeEffect.property] = currentValue + upgradeEffect.value;
      return;
    }
    if (upgradeEffect.operation === "set") {
      target[upgradeEffect.property] = upgradeEffect.value;
      return;
    }
    if (upgradeEffect.operation === "clampedAdd") {
      target[upgradeEffect.property] = Math.min(
        target[upgradeEffect.maximumProperty],
        currentValue + upgradeEffect.value,
      );
      return;
    }
    throw new Error(`Unknown upgrade operation: ${upgradeEffect.operation}`);
  }

  shuffle(entries) {
    for (let index = entries.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [entries[index], entries[swapIndex]] = [entries[swapIndex], entries[index]];
    }
  }

  reset() {}
}
