const effect = (target, property, operation, value, extra = {}) =>
  Object.freeze({ target, property, operation, value, ...extra });

export const FallbackUpgradeCatalog = Object.freeze([
  Object.freeze({
    id: "reward:healing",
    type: "reward",
    categoryLabel: "INSTANT REWARD",
    name: "MENDING LIGHT",
    description: "Restore health immediately, up to your maximum.",
    effectText: "Restore 30 HP",
    effects: Object.freeze([
      effect("player", "currentHealth", "clampedAdd", 30, { maximumProperty: "maxHealth" }),
    ]),
  }),
  Object.freeze({
    id: "reward:coin-pouch",
    type: "reward",
    categoryLabel: "INSTANT REWARD",
    name: "COIN POUCH",
    description: "Take coins when no permanent upgrade remains.",
    effectText: "+25 coins",
    effects: Object.freeze([
      effect("player", "coins", "add", 25),
    ]),
  }),
  Object.freeze({
    id: "reward:coin-cache",
    type: "reward",
    categoryLabel: "INSTANT REWARD",
    name: "COIN CACHE",
    description: "Take a larger coin reward for this run.",
    effectText: "+50 coins",
    effects: Object.freeze([
      effect("player", "coins", "add", 50),
    ]),
  }),
]);
