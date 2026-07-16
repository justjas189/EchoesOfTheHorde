const level = (effectText, stats) => Object.freeze({
  effectText,
  stats: Object.freeze(stats),
});

const weapon = (definition) => Object.freeze({
  maxLevel: 8,
  evolutionId: null,
  ...definition,
  levels: Object.freeze(definition.levels),
});

export const WeaponCatalog = Object.freeze({
  arcaneBolt: weapon({
    id: "arcaneBolt",
    name: "ARCANE BOLT",
    description: "Fires focused bolts at the nearest enemy.",
    color: "#83d8ff",
    levels: [
      level("Unlock Arcane Bolt", { damage: 1, cooldown: 0.6, projectileSpeed: 920, pierce: 0 }),
      level("Damage 1 → 2", { damage: 2, cooldown: 0.6, projectileSpeed: 920, pierce: 0 }),
      level("Cooldown 0.60s → 0.53s", { damage: 2, cooldown: 0.53, projectileSpeed: 920, pierce: 0 }),
      level("Projectile speed 920 → 1080", { damage: 2, cooldown: 0.53, projectileSpeed: 1080, pierce: 0 }),
      level("Pierce 0 → 1", { damage: 2, cooldown: 0.53, projectileSpeed: 1080, pierce: 1 }),
      level("Damage 2 → 3", { damage: 3, cooldown: 0.53, projectileSpeed: 1080, pierce: 1 }),
      level("Cooldown 0.53s → 0.44s", { damage: 3, cooldown: 0.44, projectileSpeed: 1080, pierce: 1 }),
      level("Pierce 1 → 2", { damage: 3, cooldown: 0.44, projectileSpeed: 1080, pierce: 2 }),
    ],
  }),

  orbitingBlade: weapon({
    id: "orbitingBlade",
    name: "ORBITING BLADE",
    description: "Blades circle you and cut enemies on contact.",
    color: "#f6c96d",
    levels: [
      level("Unlock 1 orbiting blade", { count: 1, damage: 1, orbitSpeed: 1.8, size: 26, orbitRadius: 128, hitCooldown: 0.62 }),
      level("Blade count 1 → 2", { count: 2, damage: 1, orbitSpeed: 1.8, size: 26, orbitRadius: 128, hitCooldown: 0.62 }),
      level("Damage 1 → 2", { count: 2, damage: 2, orbitSpeed: 1.8, size: 26, orbitRadius: 128, hitCooldown: 0.62 }),
      level("Orbit speed 1.8 → 2.35", { count: 2, damage: 2, orbitSpeed: 2.35, size: 26, orbitRadius: 128, hitCooldown: 0.62 }),
      level("Blade size 26 → 33", { count: 2, damage: 2, orbitSpeed: 2.35, size: 33, orbitRadius: 134, hitCooldown: 0.62 }),
      level("Blade count 2 → 3", { count: 3, damage: 2, orbitSpeed: 2.35, size: 33, orbitRadius: 134, hitCooldown: 0.62 }),
      level("Damage 2 → 3", { count: 3, damage: 3, orbitSpeed: 2.35, size: 33, orbitRadius: 134, hitCooldown: 0.62 }),
      level("Bigger, faster blades", { count: 3, damage: 3, orbitSpeed: 2.85, size: 40, orbitRadius: 142, hitCooldown: 0.56 }),
    ],
  }),

  holyPulse: weapon({
    id: "holyPulse",
    name: "HOLY PULSE",
    description: "Releases a periodic ring that harms nearby enemies.",
    color: "#fff0a3",
    levels: [
      level("Unlock a 190-radius pulse", { radius: 190, damage: 1, cooldown: 4.5 }),
      level("Radius 190 → 230", { radius: 230, damage: 1, cooldown: 4.5 }),
      level("Damage 1 → 2", { radius: 230, damage: 2, cooldown: 4.5 }),
      level("Cooldown 4.50s → 3.85s", { radius: 230, damage: 2, cooldown: 3.85 }),
      level("Radius 230 → 285", { radius: 285, damage: 2, cooldown: 3.85 }),
      level("Damage 2 → 3", { radius: 285, damage: 3, cooldown: 3.85 }),
      level("Cooldown 3.85s → 3.20s", { radius: 285, damage: 3, cooldown: 3.2 }),
      level("Radius 285 → 350", { radius: 350, damage: 3, cooldown: 3.2 }),
    ],
  }),

  lightningMark: weapon({
    id: "lightningMark",
    name: "LIGHTNING MARK",
    description: "Marks random visible enemies with sudden lightning.",
    color: "#b998ff",
    levels: [
      level("Unlock 1 lightning strike", { strikes: 1, damage: 1, cooldown: 3.8 }),
      level("Damage 1 → 2", { strikes: 1, damage: 2, cooldown: 3.8 }),
      level("Strikes 1 → 2", { strikes: 2, damage: 2, cooldown: 3.8 }),
      level("Cooldown 3.80s → 3.25s", { strikes: 2, damage: 2, cooldown: 3.25 }),
      level("Damage 2 → 3", { strikes: 2, damage: 3, cooldown: 3.25 }),
      level("Strikes 2 → 3", { strikes: 3, damage: 3, cooldown: 3.25 }),
      level("Cooldown 3.25s → 2.75s", { strikes: 3, damage: 3, cooldown: 2.75 }),
      level("Damage 3 → 4", { strikes: 3, damage: 4, cooldown: 2.75 }),
    ],
  }),
});

export const WeaponDefinitions = Object.freeze(Object.values(WeaponCatalog));
export const STARTING_WEAPON_ID = "arcaneBolt";
