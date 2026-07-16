const effect = (target, property, operation, value, extra = {}) =>
  Object.freeze({ target, property, operation, value, ...extra });

const level = (effectText, effects) => Object.freeze({
  effectText,
  effects: Object.freeze(effects),
});

const passive = (definition) => Object.freeze({
  maxLevel: 5,
  ...definition,
  levels: Object.freeze(definition.levels),
});

export const PassiveCatalog = Object.freeze({
  spellbook: passive({
    id: "spellbook",
    name: "SPELLBOOK",
    description: "Shortens every automatic weapon cooldown.",
    color: "#8cc8ff",
    levels: [
      level("6% faster weapon cooldowns", [effect("weaponSystem", "globalCooldownMultiplier", "set", 0.94)]),
      level("12% faster weapon cooldowns", [effect("weaponSystem", "globalCooldownMultiplier", "set", 0.88)]),
      level("18% faster weapon cooldowns", [effect("weaponSystem", "globalCooldownMultiplier", "set", 0.82)]),
      level("24% faster weapon cooldowns", [effect("weaponSystem", "globalCooldownMultiplier", "set", 0.76)]),
      level("30% faster weapon cooldowns", [effect("weaponSystem", "globalCooldownMultiplier", "set", 0.7)]),
    ],
  }),

  powerStone: passive({
    id: "powerStone",
    name: "POWER STONE",
    description: "Increases damage dealt by every weapon.",
    color: "#ff8d78",
    levels: [
      level("+10% all weapon damage", [effect("weaponSystem", "globalDamageMultiplier", "set", 1.1)]),
      level("+20% all weapon damage", [effect("weaponSystem", "globalDamageMultiplier", "set", 1.2)]),
      level("+30% all weapon damage", [effect("weaponSystem", "globalDamageMultiplier", "set", 1.3)]),
      level("+40% all weapon damage", [effect("weaponSystem", "globalDamageMultiplier", "set", 1.4)]),
      level("+50% all weapon damage", [effect("weaponSystem", "globalDamageMultiplier", "set", 1.5)]),
    ],
  }),

  windBoots: passive({
    id: "windBoots",
    name: "WIND BOOTS",
    description: "Improves movement speed for safer escapes.",
    color: "#84e6cf",
    levels: [
      level("+30 movement speed", [effect("player", "speed", "add", 30)]),
      level("+30 movement speed", [effect("player", "speed", "add", 30)]),
      level("+30 movement speed", [effect("player", "speed", "add", 30)]),
      level("+30 movement speed", [effect("player", "speed", "add", 30)]),
      level("+30 movement speed", [effect("player", "speed", "add", 30)]),
    ],
  }),

  magnetCharm: passive({
    id: "magnetCharm",
    name: "MAGNET CHARM",
    description: "Pulls experience gems from farther away.",
    color: "#61d6ff",
    levels: [
      level("+55 XP magnet range", [effect("experienceSystem", "magnetRadius", "add", 55)]),
      level("+55 XP magnet range", [effect("experienceSystem", "magnetRadius", "add", 55)]),
      level("+55 XP magnet range", [effect("experienceSystem", "magnetRadius", "add", 55)]),
      level("+55 XP magnet range", [effect("experienceSystem", "magnetRadius", "add", 55)]),
      level("+55 XP magnet range", [effect("experienceSystem", "magnetRadius", "add", 55)]),
    ],
  }),

  ironHeart: passive({
    id: "ironHeart",
    name: "IRON HEART",
    description: "Raises maximum health and grants that health now.",
    color: "#f29b72",
    levels: [1, 2, 3, 4, 5].map(() => level("+20 maximum HP and HP", [
      effect("player", "maxHealth", "add", 20),
      effect("player", "currentHealth", "clampedAdd", 20, { maximumProperty: "maxHealth" }),
    ])),
  }),

  cloverCoin: passive({
    id: "cloverCoin",
    name: "CLOVER COIN",
    description: "Improves luck for future chest reward rolls.",
    color: "#b7e56a",
    levels: [
      level("+10% chest reward luck", [effect("player", "chestLuck", "add", 0.1)]),
      level("+10% chest reward luck", [effect("player", "chestLuck", "add", 0.1)]),
      level("+10% chest reward luck", [effect("player", "chestLuck", "add", 0.1)]),
      level("+10% chest reward luck", [effect("player", "chestLuck", "add", 0.1)]),
      level("+10% chest reward luck", [effect("player", "chestLuck", "add", 0.1)]),
    ],
  }),
});

export const PassiveDefinitions = Object.freeze(Object.values(PassiveCatalog));
