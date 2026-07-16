import { GameConfig } from "../config/GameConfig.js";
import { WaveStages } from "../data/WaveCatalog.js";

export class WaveDirector {
  constructor() {
    this.enemyModifiers = { healthMultiplier: 1, speedMultiplier: 1 };
    this.reset();
  }

  reset() {
    this.survivalTime = 0;
    this.currentWaveIndex = 0;
    this.currentWave = WaveStages[0];
    this.spawnTimer = 0;
    this.announcementTimer = 0;
    this.enemyModifiers.healthMultiplier = 1;
    this.enemyModifiers.speedMultiplier = 1;
  }

  update(deltaTime, survivalTime, enemyCount) {
    this.survivalTime = survivalTime;
    this.updateCurrentWave();
    this.announcementTimer = Math.max(0, this.announcementTimer - deltaTime);
    this.enemyModifiers.healthMultiplier =
      1 + survivalTime * GameConfig.spawn.healthGrowthPerSecond;
    this.enemyModifiers.speedMultiplier =
      1 + survivalTime * GameConfig.spawn.speedGrowthPerSecond;

    this.spawnTimer -= deltaTime;
    if (this.spawnTimer > 0) return 0;

    const availableSlots = this.maximumEnemies - enemyCount;
    if (availableSlots <= 0) {
      this.spawnTimer = GameConfig.spawn.capRetryDelay;
      return 0;
    }

    let spawnCount = 1;
    if (Math.random() < this.currentWave.extraSpawnChance) spawnCount += 1;

    this.spawnTimer = this.getSpawnIntervalWithJitter();
    return Math.min(spawnCount, availableSlots);
  }

  updateCurrentWave() {
    let nextWaveIndex = 0;
    for (let index = 1; index < WaveStages.length; index += 1) {
      if (this.survivalTime < WaveStages[index].startsAt) break;
      nextWaveIndex = index;
    }

    if (nextWaveIndex === this.currentWaveIndex) return;
    this.currentWaveIndex = nextWaveIndex;
    this.currentWave = WaveStages[nextWaveIndex];
    this.announcementTimer = GameConfig.spawn.announcementDuration;
    this.spawnTimer = 0;
  }

  chooseEnemyType() {
    const roll = Math.random();
    let accumulatedWeight = 0;

    for (const [type, weight] of Object.entries(this.currentWave.enemyWeights)) {
      accumulatedWeight += weight;
      if (roll <= accumulatedWeight) return type;
    }

    return Object.keys(this.currentWave.enemyWeights).at(-1);
  }

  getSpawnInterval() {
    const endlessSeconds = Math.max(0, this.survivalTime - 300);
    const endlessScale =
      1 + endlessSeconds * GameConfig.spawn.endlessSpawnGrowthPerSecond;
    return Math.max(
      GameConfig.spawn.minimumInterval,
      this.currentWave.spawnInterval / endlessScale,
    );
  }

  getSpawnIntervalWithJitter() {
    const jitter = GameConfig.spawn.intervalJitter;
    return this.getSpawnInterval() * (1 + (Math.random() * 2 - 1) * jitter);
  }

  get waveNumber() { return this.currentWaveIndex + 1; }
  get waveName() { return this.currentWave.name; }
  get announcementMessage() { return this.currentWave.announcement; }
  get announcementProgress() {
    return this.announcementTimer / GameConfig.spawn.announcementDuration;
  }
  get maximumEnemies() {
    return Math.min(
      this.currentWave.maximumEnemies,
      GameConfig.spawn.hardMaximumEnemies,
    );
  }
}
