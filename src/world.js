// 広大なマルチバイオーム・ワールド生成＆高速ミニマップレンダリング

export const TILE_SIZE = 52;
export const WORLD_WIDTH = 160;
export const WORLD_HEIGHT = 160;
export const PITCH_RATIO = 0.72;

export const BIOMES = {
  DEEP_WATER: 0,
  WATER: 1,
  SAND: 2,
  GRASS: 3,
  FOREST: 4,
  MOUNTAIN: 5,
  DESERT: 6,
  SAVANNA: 7,
  SWAMP: 8,
  AUTUMN_FOREST: 9,
  SNOW: 10,
  VOLCANIC: 11
};

export const BIOME_INFO = {
  [BIOMES.DEEP_WATER]: { name: '深海', icon: '🌊', rgb: [14, 39, 64] },
  [BIOMES.WATER]: { name: '浅瀬・水辺', icon: '💧', rgb: [25, 94, 147] },
  [BIOMES.SAND]: { name: '砂浜', icon: '🏖️', rgb: [223, 190, 131] },
  [BIOMES.GRASS]: { name: '草原', icon: '🌿', rgb: [66, 142, 62] },
  [BIOMES.FOREST]: { name: '森林', icon: '🌲', rgb: [34, 88, 34] },
  [BIOMES.MOUNTAIN]: { name: '岩山', icon: '⛰️', rgb: [98, 112, 126] },
  [BIOMES.DESERT]: { name: '砂漠', icon: '🏜️', rgb: [219, 162, 86] },
  [BIOMES.SAVANNA]: { name: 'サバンナ', icon: '🦁', rgb: [164, 158, 58] },
  [BIOMES.SWAMP]: { name: '湿地帯', icon: '🐊', rgb: [54, 84, 58] },
  [BIOMES.AUTUMN_FOREST]: { name: '紅葉の森', icon: '🍁', rgb: [184, 82, 34] },
  [BIOMES.SNOW]: { name: '雪原', icon: '❄️', rgb: [226, 240, 250] },
  [BIOMES.VOLCANIC]: { name: '火山荒野', icon: '🌋', rgb: [62, 46, 54] }
};

// 高速ルックアップ用カラーパレット
const BIOME_PALETTE = {
  [BIOMES.DEEP_WATER]: '#0e2740',
  [BIOMES.WATER]: '#195e93',
  [BIOMES.SAND]: '#dfbe83',
  [BIOMES.GRASS]: '#428e3e',
  [BIOMES.FOREST]: '#225822',
  [BIOMES.MOUNTAIN]: '#62707e',
  [BIOMES.DESERT]: '#dba256',
  [BIOMES.SAVANNA]: '#a49e3a',
  [BIOMES.SWAMP]: '#36543a',
  [BIOMES.AUTUMN_FOREST]: '#b85222',
  [BIOMES.SNOW]: '#e2f0fa',
  [BIOMES.VOLCANIC]: '#3e2e36'
};

export const WEATHER_INFO = {
  clear: { id: 'clear', name: '快晴', icon: '☀️' },
  cloudy: { id: 'cloudy', name: '曇り', icon: '☁️' },
  rain: { id: 'rain', name: '雨', icon: '🌧️' },
  storm: { id: 'storm', name: '雷雨', icon: '⛈️' },
  snow: { id: 'snow', name: '雪', icon: '❄️' },
  fog: { id: 'fog', name: '濃霧', icon: '🌫️' },
  sandstorm: { id: 'sandstorm', name: '砂嵐', icon: '🌪️' }
};

export class World {
  constructor() {
    this.width = WORLD_WIDTH;
    this.height = WORLD_HEIGHT;
    this.tiles = new Uint8Array(this.width * this.height);
    this.resources = [];
    this.timeOfDay = 8.5;
    this.dayCount = 1;
    this.timeSpeed = 0.035;
    this.windTime = 0;
    this.weather = 'clear';
    this.weatherTimer = 30 + Math.random() * 30;
    this.windStrength = 1.0;
    this.lightningTimer = 5;
    this.lightningFlash = 0;
    this._justFlashedLightning = false;
    this.setWeather(this.pickNextWeather(false), 24 + Math.random() * 26);

    // 空間ハッシュ（近傍リソース高速検索用）
    this._bucketSize = TILE_SIZE * 4;
    this._resBuckets = null;
    this._resBucketCols = 0;
    this._resBucketRows = 0;
    this._resBucketCount = -1;
    this._nearbyResult = [];

    // ミニマップ事前描画バッファ
    this.minimapBgCanvas = null;
  }

  rebuildResourceBuckets() {
    this._bucketSize = TILE_SIZE * 4;
    this._resBucketCols = Math.ceil((this.width * TILE_SIZE) / this._bucketSize) + 1;
    this._resBucketRows = Math.ceil((this.height * TILE_SIZE) / this._bucketSize) + 1;
    const total = this._resBucketCols * this._resBucketRows;
    this._resBuckets = new Array(total);
    for (let i = 0; i < total; i++) this._resBuckets[i] = [];

    for (let i = 0; i < this.resources.length; i++) {
      const r = this.resources[i];
      if (!r || r.hp <= 0) continue;
      const bx = Math.max(0, Math.min(this._resBucketCols - 1, Math.floor(r.x / this._bucketSize)));
      const by = Math.max(0, Math.min(this._resBucketRows - 1, Math.floor(r.y / this._bucketSize)));
      this._resBuckets[by * this._resBucketCols + bx].push(r);
    }
    this._resBucketCount = this.resources.length;
  }

  getNearbyResources(worldX, worldY, radius = 90) {
    if (!this._resBuckets || this._resBucketCount !== this.resources.length) {
      this.rebuildResourceBuckets();
    }
    const out = this._nearbyResult;
    out.length = 0;
    const bs = this._bucketSize;
    const minBx = Math.max(0, Math.floor((worldX - radius) / bs));
    const maxBx = Math.min(this._resBucketCols - 1, Math.floor((worldX + radius) / bs));
    const minBy = Math.max(0, Math.floor((worldY - radius) / bs));
    const maxBy = Math.min(this._resBucketRows - 1, Math.floor((worldY + radius) / bs));

    for (let by = minBy; by <= maxBy; by++) {
      const rowOff = by * this._resBucketCols;
      for (let bx = minBx; bx <= maxBx; bx++) {
        const bucket = this._resBuckets[rowOff + bx];
        for (let i = 0; i < bucket.length; i++) {
          const r = bucket[i];
          if (r.hp > 0) out.push(r);
        }
      }
    }
    return out;
  }

  generate() {
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const maxRadius = Math.min(centerX, centerY) * 0.88;
    const seed = Math.random() * 100;

    const pseudoNoise = (x, y, freq) => {
      const sx = x + seed;
      const sy = y + seed * 1.37;
      return (
        Math.sin(sx * freq + 1.3) * Math.cos(sy * freq + 2.7) +
        Math.sin((sx + sy) * (freq * 1.75)) * 0.48 +
        Math.cos((sx * 0.72 - sy * 1.28) * (freq * 0.95)) * 0.35
      );
    };

    // 周囲の離島（サテライトアイランド）中心座標
    const islets = [
      { x: centerX - maxRadius * 0.78, y: centerY - maxRadius * 0.62, r: maxRadius * 0.28, biome: BIOMES.SNOW },
      { x: centerX + maxRadius * 0.82, y: centerY + maxRadius * 0.58, r: maxRadius * 0.26, biome: BIOMES.SWAMP },
      { x: centerX - maxRadius * 0.72, y: centerY + maxRadius * 0.72, r: maxRadius * 0.25, biome: BIOMES.DESERT },
      { x: centerX + maxRadius * 0.75, y: centerY - maxRadius * 0.68, r: maxRadius * 0.24, biome: BIOMES.VOLCANIC }
    ];

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const normDist = dist / maxRadius;

        const coastNoise = pseudoNoise(x, y, 0.045) * 0.24 + pseudoNoise(x, y, 0.11) * 0.12;
        let elevation = 1.04 - normDist + coastNoise;

        // 離島による地形隆起
        let forcedIsletBiome = null;
        for (let k = 0; k < islets.length; k++) {
          const isl = islets[k];
          const idist = Math.hypot(x - isl.x, y - isl.y) / isl.r;
          const iElev = 0.62 - idist * 0.55 + pseudoNoise(x, y, 0.12) * 0.12;
          if (iElev > elevation) {
            elevation = iElev;
            forcedIsletBiome = isl.biome;
          }
        }

        const moisture = pseudoNoise(x + 31, y - 19, 0.038);
        const detail = pseudoNoise(x - 17, y + 43, 0.14);
        const nx = dx / maxRadius;
        const ny = dy / maxRadius;

        let biome;
        if (elevation < 0.13) {
          biome = BIOMES.DEEP_WATER;
        } else if (elevation < 0.25) {
          biome = BIOMES.WATER;
        } else if (elevation < 0.34) {
          biome = BIOMES.SAND;
        } else if (forcedIsletBiome !== null && elevation > 0.37) {
          biome = forcedIsletBiome;
          if (forcedIsletBiome === BIOMES.SNOW && elevation > 0.62) biome = BIOMES.MOUNTAIN;
        } else {
          // 中央付近 (normDist < 0.24) は安全で穏やかな草原・森林に保つ
          if (normDist < 0.24) {
            biome = detail > 0.14 ? BIOMES.FOREST : BIOMES.GRASS;
          } else if (elevation > 0.86) {
            // 高地：北東は火山、北部は雪山、その他は岩山
            if (nx > 0.18 && ny < -0.05) {
              biome = BIOMES.VOLCANIC;
            } else if (ny < -0.25) {
              biome = elevation > 0.96 ? BIOMES.MOUNTAIN : BIOMES.SNOW;
            } else {
              biome = BIOMES.MOUNTAIN;
            }
          } else {
            // 気候帯と方角による多彩なバイオーム配置
            const coldScore = -ny + detail * 0.16;
            const heatScore = ny + detail * 0.16;
            const eastScore = nx + moisture * 0.22;
            const westScore = -nx + moisture * 0.22;

            if (nx > 0.28 && ny < -0.18 && elevation > 0.52) {
              biome = BIOMES.VOLCANIC;
            } else if (coldScore > 0.34) {
              biome = elevation > 0.72 && detail > 0.35 ? BIOMES.MOUNTAIN : BIOMES.SNOW;
            } else if (heatScore > 0.38 && nx < 0.28) {
              biome = (heatScore > 0.56 || moisture < -0.18) ? BIOMES.DESERT : BIOMES.SAVANNA;
            } else if (heatScore > 0.22 && moisture < 0.05 && nx < 0.32) {
              biome = BIOMES.SAVANNA;
            } else if (eastScore > 0.34 && ny > -0.12 && elevation < 0.68) {
              biome = BIOMES.SWAMP;
            } else if (westScore > 0.30 && ny < 0.22) {
              biome = BIOMES.AUTUMN_FOREST;
            } else {
              biome = detail > 0.10 ? BIOMES.FOREST : BIOMES.GRASS;
            }
          }
        }

        this.tiles[y * this.width + x] = biome;
      }
    }

    // 淡水の湖を複数配置（草原・森林・サバンナ・湿地帯周辺）
    for (let i = 0; i < 6; i++) {
      const lakeX = Math.floor(centerX + (Math.random() - 0.5) * (this.width * 0.52));
      const lakeY = Math.floor(centerY + (Math.random() - 0.5) * (this.height * 0.52));
      const tileAt = this.getTile(lakeX, lakeY);
      if (tileAt === BIOMES.DEEP_WATER || tileAt === BIOMES.DESERT || tileAt === BIOMES.VOLCANIC) continue;
      const lakeRadius = 3 + Math.floor(Math.random() * 4);

      for (let ly = -lakeRadius; ly <= lakeRadius; ly++) {
        for (let lx = -lakeRadius; lx <= lakeRadius; lx++) {
          if (lx * lx + ly * ly <= lakeRadius * lakeRadius + (Math.random() - 0.5) * 2) {
            const tx = lakeX + lx;
            const ty = lakeY + ly;
            if (this.isValidTile(tx, ty) && this.getTile(tx, ty) !== BIOMES.DEEP_WATER) {
              this.tiles[ty * this.width + tx] = BIOMES.WATER;
            }
          }
        }
      }
    }

    this.populateResources();
    this.preRenderMinimap();
  }

  // ミニマップを1度だけ事前描画
  preRenderMinimap() {
    const size = 160;
    this.minimapBgCanvas = document.createElement('canvas');
    this.minimapBgCanvas.width = size;
    this.minimapBgCanvas.height = size;
    const ctx = this.minimapBgCanvas.getContext('2d');
    const scale = size / this.width;

    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const tx = Math.min(this.width - 1, Math.floor(x / scale));
        const ty = Math.min(this.height - 1, Math.floor(y / scale));
        const biome = this.tiles[ty * this.width + tx];
        const info = BIOME_INFO[biome] || BIOME_INFO[BIOMES.GRASS];
        const [r, g, b] = info.rgb;

        const idx = (y * size + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  isValidTile(x, y) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  getTile(x, y) {
    if (!this.isValidTile(x, y)) return BIOMES.DEEP_WATER;
    return this.tiles[y * this.width + x];
  }

  getBiomeAtWorld(worldX, worldY) {
    const tx = Math.floor(worldX / TILE_SIZE);
    const ty = Math.floor(worldY / TILE_SIZE);
    const biome = this.getTile(tx, ty);
    return { id: biome, ...(BIOME_INFO[biome] || BIOME_INFO[BIOMES.GRASS]) };
  }

  isWater(x, y) {
    const tile = this.getTile(x, y);
    return tile === BIOMES.WATER || tile === BIOMES.DEEP_WATER;
  }

  isWalkable(worldX, worldY) {
    const tx = Math.floor(worldX / TILE_SIZE);
    const ty = Math.floor(worldY / TILE_SIZE);
    const tile = this.getTile(tx, ty);
    return tile !== BIOMES.DEEP_WATER;
  }

  populateResources() {
    this.resources = [];
    let idCounter = 1;

    const pushTree = (wx, wy, variant = 'normal') => {
      this.resources.push({
        id: idCounter++,
        type: 'tree',
        variant,
        x: wx,
        y: wy,
        radius: 24,
        maxHp: 25,
        hp: 25,
        shake: 0,
        swayOffset: Math.random() * Math.PI * 2,
        seed: Math.random()
      });
    };

    const pushRock = (wx, wy, isIron = false, variant = 'normal', radius = 20) => {
      this.resources.push({
        id: idCounter++,
        type: isIron ? 'iron_rock' : 'rock',
        variant,
        x: wx,
        y: wy,
        radius,
        maxHp: isIron ? (variant === 'volcanic' ? 60 : 50) : 35,
        hp: isIron ? (variant === 'volcanic' ? 60 : 50) : 35,
        shake: 0,
        seed: Math.random()
      });
    };

    const pushBush = (wx, wy) => {
      this.resources.push({
        id: idCounter++,
        type: 'berry_bush',
        x: wx,
        y: wy,
        radius: 17,
        maxHp: 10,
        hp: 10,
        hasBerries: true,
        regrowTimer: 0,
        shake: 0,
        swayOffset: Math.random() * Math.PI * 2
      });
    };

    const pushWildCrop = (wx, wy, wildType) => {
      this.resources.push({
        id: idCounter++,
        type: wildType,
        x: wx,
        y: wy,
        radius: 16,
        maxHp: 8,
        hp: 8,
        shake: 0,
        swayOffset: Math.random() * Math.PI * 2,
        seed: Math.random()
      });
    };

    const pushBiomeNode = (wx, wy, nodeType, radius = 14, maxHp = 8) => {
      this.resources.push({
        id: idCounter++,
        type: nodeType,
        x: wx,
        y: wy,
        radius,
        maxHp,
        hp: maxHp,
        shake: 0,
        swayOffset: Math.random() * Math.PI * 2,
        seed: Math.random()
      });
    };

    for (let y = 3; y < this.height - 3; y++) {
      for (let x = 3; x < this.width - 3; x++) {
        const tile = this.getTile(x, y);
        const wx = x * TILE_SIZE + TILE_SIZE / 2 + (Math.random() - 0.5) * 16;
        const wy = y * TILE_SIZE + TILE_SIZE / 2 + (Math.random() - 0.5) * 16;
        const r = Math.random();

        if (tile === BIOMES.FOREST) {
          if (r < 0.24) pushTree(wx, wy, 'normal');
          else if (r < 0.32) pushBush(wx, wy);
          else if (r < 0.365) pushBiomeNode(wx, wy, 'mushroom_patch', 15, 6);
        } else if (tile === BIOMES.GRASS) {
          if (r < 0.08) pushTree(wx, wy, 'normal');
          else if (r < 0.14) pushRock(wx, wy, false, 'normal', 19);
          else if (r < 0.19) pushBush(wx, wy);
          else if (r < 0.24) {
            const cropTypes = ['wild_wheat', 'wild_carrot', 'wild_tomato', 'wild_potato'];
            pushWildCrop(wx, wy, cropTypes[Math.floor(Math.random() * cropTypes.length)]);
          } else if (r < 0.28) {
            pushBiomeNode(wx, wy, 'herb_patch', 15, 6);
          }
        } else if (tile === BIOMES.MOUNTAIN) {
          if (r < 0.23) {
            pushRock(wx, wy, Math.random() < 0.42, 'normal', 20);
          } else if (r < 0.32) {
            pushBiomeNode(wx, wy, 'crystal_node', 17, 42);
          }
        } else if (tile === BIOMES.SAND) {
          if (r < 0.04) pushTree(wx, wy, 'palm');
          else if (r < 0.07) pushRock(wx, wy, false, 'sandstone', 15);
          else if (r < 0.115) pushBiomeNode(wx, wy, 'seashell', 14, 6);
        } else if (tile === BIOMES.DESERT) {
          if (r < 0.075) {
            this.resources.push({
              id: idCounter++,
              type: 'cactus',
              x: wx,
              y: wy,
              radius: 17,
              maxHp: 18,
              hp: 18,
              shake: 0,
              seed: Math.random()
            });
          } else if (r < 0.13) {
            pushRock(wx, wy, false, 'sandstone', 18);
          } else if (r < 0.17) {
            pushBiomeNode(wx, wy, 'amber_node', 17, 35);
          }
        } else if (tile === BIOMES.SAVANNA) {
          if (r < 0.075) pushTree(wx, wy, 'acacia');
          else if (r < 0.115) pushRock(wx, wy, false, 'sandstone', 18);
          else if (r < 0.165) pushWildCrop(wx, wy, Math.random() < 0.7 ? 'wild_wheat' : 'wild_carrot');
          else if (r < 0.195) pushBush(wx, wy);
          else if (r < 0.235) pushBiomeNode(wx, wy, 'spice_plant', 15, 6);
        } else if (tile === BIOMES.SWAMP) {
          if (r < 0.15) pushTree(wx, wy, 'swamp');
          else if (r < 0.21) pushBush(wx, wy);
          else if (r < 0.26) pushWildCrop(wx, wy, Math.random() < 0.5 ? 'wild_tomato' : 'wild_potato');
          else if (r < 0.305) pushBiomeNode(wx, wy, 'glow_mushroom_patch', 15, 6);
        } else if (tile === BIOMES.AUTUMN_FOREST) {
          if (r < 0.22) pushTree(wx, wy, 'autumn');
          else if (r < 0.29) pushBush(wx, wy);
          else if (r < 0.335) pushWildCrop(wx, wy, Math.random() < 0.5 ? 'wild_carrot' : 'wild_wheat');
          else if (r < 0.375) pushBiomeNode(wx, wy, 'chestnut_pile', 15, 6);
        } else if (tile === BIOMES.SNOW) {
          if (r < 0.14) pushTree(wx, wy, 'snow');
          else if (r < 0.21) pushRock(wx, wy, false, 'ice', 19);
          else if (r < 0.26) pushRock(wx, wy, true, 'ice', 20);
          else if (r < 0.305) pushBiomeNode(wx, wy, 'ice_crystal_node', 17, 38);
        } else if (tile === BIOMES.VOLCANIC) {
          if (r < 0.13) pushRock(wx, wy, true, 'volcanic', 21);
          else if (r < 0.25) pushRock(wx, wy, false, 'volcanic', 19);
          else if (r < 0.31) pushTree(wx, wy, 'dead');
          else if (r < 0.355) pushBiomeNode(wx, wy, 'magma_node', 18, 50);
        }
      }
    }
    this.rebuildResourceBuckets();
  }

  getEffectiveWeather(worldX, worldY) {
    if (typeof worldX === 'number' && typeof worldY === 'number') {
      const tx = Math.floor(worldX / TILE_SIZE);
      const ty = Math.floor(worldY / TILE_SIZE);
      const biome = this.getTile(tx, ty);
      if (biome === BIOMES.DESERT && (this.weather === 'rain' || this.weather === 'storm' || this.weather === 'snow')) {
        return 'sandstorm';
      }
      if (biome === BIOMES.SNOW && (this.weather === 'rain' || this.weather === 'storm')) {
        return 'snow';
      }
    }
    return this.weather || 'clear';
  }

  getWeatherInfo(worldX, worldY) {
    const id = this.getEffectiveWeather(worldX, worldY);
    return WEATHER_INFO[id] || WEATHER_INFO.clear;
  }

  pickNextWeather(excludeCurrent = true) {
    const candidates = [
      { id: 'clear', weight: 24 },
      { id: 'cloudy', weight: 20 },
      { id: 'rain', weight: 20 },
      { id: 'storm', weight: 12 },
      { id: 'snow', weight: 12 },
      { id: 'fog', weight: 12 }
    ].filter((c) => !excludeCurrent || c.id !== this.weather);

    let totalWeight = 0;
    for (let i = 0; i < candidates.length; i++) {
      totalWeight += candidates[i].weight;
    }

    let roll = Math.random() * totalWeight;
    for (let i = 0; i < candidates.length; i++) {
      roll -= candidates[i].weight;
      if (roll <= 0) return candidates[i].id;
    }
    return candidates[candidates.length - 1].id;
  }

  setWeather(nextWeather, duration = null) {
    this.weather = WEATHER_INFO[nextWeather] ? nextWeather : 'clear';
    if (typeof duration === 'number' && duration > 0) {
      this.weatherTimer = duration;
    } else if (this.weather === 'storm') {
      this.weatherTimer = 25 + Math.random() * 25;
    } else if (this.weather === 'rain' || this.weather === 'snow' || this.weather === 'fog') {
      this.weatherTimer = 32 + Math.random() * 30;
    } else {
      this.weatherTimer = 35 + Math.random() * 35;
    }
    if (this.weather === 'storm') {
      this.lightningTimer = 2.0 + Math.random() * 4.0;
    }
  }

  update(dt) {
    this.timeOfDay += (this.timeSpeed * dt);
    if (this.timeOfDay >= 24.0) {
      this.timeOfDay -= 24.0;
      this.dayCount++;
    }

    // 天候サイクル・風速・雷フラッシュ更新
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.setWeather(this.pickNextWeather());
    }

    const targetWind = this.weather === 'storm'
      ? 2.35
      : (this.weather === 'rain' || this.weather === 'snow'
        ? 1.48
        : (this.weather === 'cloudy' ? 1.2 : (this.weather === 'fog' ? 0.65 : 1.0)));
    this.windStrength += (targetWind - this.windStrength) * Math.min(1, dt * 1.4);
    this.windTime += dt * 1.8 * this.windStrength;

    this.lightningFlash = Math.max(0, this.lightningFlash - dt * 4.5);
    if (this.weather === 'storm') {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.lightningTimer = 6.5 + Math.random() * 11.5;
        this._justFlashedLightning = true;
      }
    }

    for (const res of this.resources) {
      if (res.shake > 0) {
        res.shake = Math.max(0, res.shake - dt * 12);
      }
      if (res.type === 'berry_bush' && !res.hasBerries) {
        res.regrowTimer += dt;
        if (res.regrowTimer > 75) {
          res.hasBerries = true;
          res.regrowTimer = 0;
        }
      }
    }
  }

  getAmbientLight() {
    const t = this.timeOfDay;
    if (t >= 4.5 && t < 7) {
      return 0.25 + ((t - 4.5) / 2.5) * 0.75;
    }
    if (t >= 7 && t < 17.0) {
      return 1.0;
    }
    if (t >= 17.0 && t < 20.0) {
      return 1.0 - ((t - 17.0) / 3.0) * 0.75;
    }
    return 0.25;
  }

  getSkyColor() {
    const t = this.timeOfDay;
    if (t >= 5 && t < 7.5) {
      return { r: 255, g: 195, b: 130, a: 0.15 };
    } else if (t >= 17.0 && t < 20.0) {
      return { r: 250, g: 130, b: 80, a: 0.20 };
    } else if (t >= 20.0 || t < 5) {
      return { r: 20, g: 30, b: 48, a: 0.28 };
    }
    return null;
  }

  getTimeFormatted() {
    const hours = Math.floor(this.timeOfDay);
    const minutes = Math.floor((this.timeOfDay - hours) * 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  getTimePhaseInfo() {
    const t = this.timeOfDay;
    if (t >= 4.5 && t < 6.5) {
      return { id: 'dawn', name: '朝焼け', icon: '🌅', isNight: false };
    } else if (t >= 6.5 && t < 10.5) {
      return { id: 'morning', name: '朝', icon: '🌤️', isNight: false };
    } else if (t >= 10.5 && t < 16.5) {
      return { id: 'noon', name: '昼', icon: '☀️', isNight: false };
    } else if (t >= 16.5 && t < 18.5) {
      return { id: 'sunset', name: '夕暮れ', icon: '🌇', isNight: false };
    } else if (t >= 18.5 && t < 20.0) {
      return { id: 'dusk', name: '黄昏', icon: '🌆', isNight: true };
    } else if (t >= 20.0 && t < 23.5) {
      return { id: 'night', name: '夜', icon: '🌙', isNight: true };
    } else {
      return { id: 'midnight', name: '深夜', icon: '🌌', isNight: true };
    }
  }

  isNight() {
    return this.timeOfDay >= 19.5 || this.timeOfDay < 5.0;
  }

  renderTiles(ctx, camera) {
    const tileH = TILE_SIZE * PITCH_RATIO;
    const startCol = Math.max(0, Math.floor(camera.x / TILE_SIZE));
    const endCol = Math.min(this.width - 1, Math.ceil((camera.x + camera.width) / TILE_SIZE));
    const startRow = Math.max(0, Math.floor((camera.y / PITCH_RATIO) / TILE_SIZE));
    const endRow = Math.min(this.height - 1, Math.ceil(((camera.y + camera.height) / PITCH_RATIO) / TILE_SIZE) + 2);

    const time = performance.now() * 0.002;

    for (let y = startRow; y <= endRow; y++) {
      const screenY = (y * TILE_SIZE) * PITCH_RATIO - camera.y;

      for (let x = startCol; x <= endCol; x++) {
        const biome = this.tiles[y * this.width + x];
        const screenX = x * TILE_SIZE - camera.x;

        ctx.fillStyle = BIOME_PALETTE[biome] || '#225822';
        ctx.fillRect(screenX, screenY, TILE_SIZE + 0.5, tileH + 0.5);

        if (biome === BIOMES.WATER) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
          const waveOff = Math.sin(time + x * 0.5 + y) * 4;
          ctx.fillRect(screenX + 10 + waveOff, screenY + 8, 16, 2);
        } else if (biome === BIOMES.SAND) {
          if (this.isWater(x + 1, y) || this.isWater(x - 1, y) || this.isWater(x, y + 1) || this.isWater(x, y - 1)) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fillRect(screenX, screenY, TILE_SIZE, 2.5);
          }
        }
      }
    }
  }

  renderResources(ctx, camera) {
    // 3Dレンダラーを主描画として使用
  }

  renderMinimap(canvas, playerX, playerY) {
    if (!this.minimapBgCanvas) return;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(this.minimapBgCanvas, 0, 0, canvas.width, canvas.height);

    const pMinimapX = (playerX / (this.width * TILE_SIZE)) * canvas.width;
    const pMinimapY = (playerY / (this.height * TILE_SIZE)) * canvas.height;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pMinimapX, pMinimapY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff1744';
    ctx.beginPath();
    ctx.arc(pMinimapX, pMinimapY, 3.0, 0, Math.PI * 2);
    ctx.fill();
  }
}
