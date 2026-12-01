// 二人称（Second-Person）3D サバイバルクラフト メインゲームエンジン
import { World, TILE_SIZE, BIOMES } from './world.js';
import { Player } from './player.js';
import { Building, Animal, Enemy, DroppedItem, Particle, PopupText } from './entities.js';
import { ITEMS, RECIPES } from './items.js';
import { sound } from './audio.js';
import { Renderer3D, WORLD_SCALE } from './renderer3d.js';
import { TouchControls } from './touchControls.js';
import * as THREE from './vendor/three.module.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    if (this.canvas) this.canvas.style.display = 'none'; // 3D WebGLキャンバスを主画面に

    this.minimapCanvas = document.getElementById('minimapCanvas');

    // 3D レンダリングエンジン初期化
    this.renderer3d = new Renderer3D(document.getElementById('game-container'));

    this.screenShake = 0;

    // 入力
    this.input = {
      keys: {},
      mouseX: window.innerWidth / 2,
      mouseY: window.innerHeight / 2,
      mouseWorldX: 0,
      mouseWorldY: 0,
      mouseWorldAngle: 0,
      moveDx: 0,
      moveDy: 0,
      justPressedWater: false,
      hasMouseMoved: false,
      isTouchActive: false,
      isSprinting: false
    };

    // タッチコントロール初期化
    this.touchControls = new TouchControls(this);

    // マウス視点操作
    this.isRightDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // ワールドとエンティティ
    this.world = new World();
    this.entities = {
      buildings: [],
      animals: [],
      enemies: [],
      droppedItems: [],
      particles: [],
      popups: [],
      ambientParticles: []
    };

    // クエストシステム
    this.quests = [
      { id: 'wood', text: '木を伐採して木材を4個集めよう', check: () => this.countPlayerItem('wood') >= 4 },
      { id: 'workbench', text: 'インベントリ[E]から作業台を作成・設置しよう', check: () => this.entities.buildings.some(b => b.type === 'workbench') },
      { id: 'tools', text: '作業台の近くで木の斧かツルハシを作ろう', check: () => this.countPlayerItem('wooden_axe') >= 1 || this.countPlayerItem('wooden_pickaxe') >= 1 },
      { id: 'campfire', text: '夜に備えて焚き火を作って設置しよう', check: () => this.entities.buildings.some(b => b.type === 'campfire') },
      { id: 'fishing', text: '釣り竿[🎣]を作って水辺で釣りをしよう', check: () => this.fishingStats.caughtCount >= 1 || this.countPlayerItem('raw_fish') >= 1 || this.countPlayerItem('salmon') >= 1 || this.countPlayerItem('shrimp') >= 1 || this.countPlayerItem('seaweed') >= 1 },
      { id: 'cooking', text: '焚き火をクリックして料理を作ろう', check: () => this.cookingStats.cookedCount >= 1 || this.countPlayerItem('cooked_meat') >= 1 || this.countPlayerItem('cooked_fish') >= 1 || this.countPlayerItem('grilled_salmon') >= 1 },
      { id: 'stone', text: '石を採掘して石の斧やツルハシを作ろう', check: () => this.countPlayerItem('stone_axe') >= 1 || this.countPlayerItem('stone_pickaxe') >= 1 },
      { id: 'survive_night', text: '夜のモンスターから生き延びよう (Day 2を迎える)', check: () => this.world.dayCount >= 2 },
      { id: 'iron', text: '山岳地帯から鉄鉱石を採掘し、鉄の剣を作ろう', check: () => this.countPlayerItem('iron_sword') >= 1 },
      { id: 'master', text: '木箱(チェスト)と防壁を作って拠点を完成させよう！', check: () => this.entities.buildings.some(b => b.type === 'chest') }
    ];
    this.currentQuestIdx = 0;

    // UI参照キャッシュ
    this.inventoryModal = document.getElementById('inventory-modal');
    this.chestModal = document.getElementById('chest-modal');
    this.cookingModal = document.getElementById('cooking-modal');
    this.gameoverModal = document.getElementById('gameover-modal');
    this.buffBar = document.getElementById('buff-bar');
    this.fishingHud = document.getElementById('fishing-hud');
    this.fishingStatusText = document.getElementById('fishing-status-text');
    this.fishingTimerTrack = document.getElementById('fishing-timer-track');
    this.fishingTimerFill = document.getElementById('fishing-timer-fill');
    this.healthBar = document.getElementById('health-bar');
    this.healthText = document.getElementById('health-text');
    this.hungerBar = document.getElementById('hunger-bar');
    this.hungerText = document.getElementById('hunger-text');
    this.thirstBar = document.getElementById('thirst-bar');
    this.thirstText = document.getElementById('thirst-text');
    this.staminaBar = document.getElementById('stamina-bar');
    this.staminaText = document.getElementById('stamina-text');
    this.dayCounter = document.getElementById('day-counter');
    this.clockDisplay = document.getElementById('clock-display');
    this.sunMoonIcon = document.getElementById('sun-moon-icon');
    this.timePhaseBadge = document.getElementById('time-phase-badge');
    this.timeDisplay = document.getElementById('time-display');
    this.biomeIcon = document.getElementById('biome-icon');
    this.biomeName = document.getElementById('biome-name');
    this.weatherDisplay = document.getElementById('weather-display');
    this.weatherIcon = document.getElementById('weather-icon');
    this.weatherName = document.getElementById('weather-name');
    this.currentTimePhaseId = null;
    this.currentWeatherHudId = null;
    this.lastAnnouncedWeather = 'clear';
    this.rainWaterTimer = 0;
    this.lastAnnouncedKey = null;
    this.lastAnnouncedPhase = null;
    this.questText = document.getElementById('quest-text');

    // 二人称HUD参照
    this.cameraTargetLabel = document.getElementById('camera-target-label');
    this.switchCameraBtn = document.getElementById('switch-camera-btn');
    this.visionJackOverlay = document.getElementById('vision-jack-overlay');

    this.activeChest = null;
    this.activeCampfire = null;
    this.selectedCraftCat = 'all';
    this.selectedCookingRecipeId = 'craft_cooked_meat';
    this.cookingState = {
      isCooking: false,
      elapsed: 0,
      duration: 1.0,
      recipeData: null
    };
    this.cookingStats = { cookedCount: 0 };
    this.fishingStats = { caughtCount: 0 };
    this.fishing = {
      state: 'idle', // 'idle' | 'waiting' | 'biting'
      bobberX: 0,
      bobberY: 0,
      castOriginX: 0,
      castOriginY: 0,
      waitTimer: 0,
      biteWindow: 0,
      maxBiteWindow: 2.6,
      rippleTimer: 0
    };
    this.dragState = null;
    this._suppressNextClick = false;

    this.SAVE_KEY = 'island_survival_save_v1';
    this.AUTOSAVE_KEY = 'island_survival_autosave_v1';
    this.saveModal = document.getElementById('save-modal');
    this.sleepOverlay = document.getElementById('sleep-fade-overlay');

    this.enemySpawnTimer = 0;
    this.animalSpawnTimer = 0;
    this.hudUpdateTimer = 0;
    this.autoSaveTimer = 0;
    this.lastTrampleAlertTime = 0;
    this.isSleeping = false;

    this.init();
  }

  findSafeSpawnPoint() {
    let spawnX = (this.world.width * TILE_SIZE) / 2;
    let spawnY = (this.world.height * TILE_SIZE) / 2;
    const cx = Math.floor(this.world.width / 2);
    const cy = Math.floor(this.world.height / 2);

    for (const allowed of [[BIOMES.GRASS, BIOMES.FOREST], [BIOMES.GRASS, BIOMES.FOREST, BIOMES.SAND]]) {
      for (let r = 0; r < 45; r++) {
        let found = false;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const tx = cx + dx;
            const ty = cy + dy;
            const tile = this.world.getTile(tx, ty);
            if (allowed.includes(tile)) {
              spawnX = tx * TILE_SIZE + TILE_SIZE / 2;
              spawnY = ty * TILE_SIZE + TILE_SIZE / 2;
              found = true;
              break;
            }
          }
          if (found) break;
        }
        if (found) return { x: spawnX, y: spawnY };
      }
    }
    return { x: spawnX, y: spawnY };
  }

  init() {
    // ワールド生成
    this.world.generate();

    // 島の 3D メッシュ構築
    this.renderer3d.buildIsland(this.world);

    // プレイヤー初期スポーン位置（平原または森林の陸地）
    const spawn = this.findSafeSpawnPoint();
    this.player = new Player(spawn.x, spawn.y);
    this.lastAnnouncedWeather = this.world.getEffectiveWeather
      ? this.world.getEffectiveWeather(this.player.x, this.player.y)
      : (this.world.weather || 'clear');

    // 野生動物のスポーン
    for (let i = 0; i < 34; i++) {
      this.spawnAnimal();
    }

    this.setupInputs();
    this.setupUIEvents();
    this.renderHotbarUI();

    if (this.hasAnySaveData()) {
      setTimeout(() => {
        this.showToast('💾 前回のセーブデータが見つかりました（右上の💾からロード可能）');
      }, 600);
    }

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  setupInputs() {
    window.addEventListener('keydown', (e) => {
      sound.init();
      this.input.keys[e.code] = true;

      // クイックセーブ [Ctrl+S]
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault();
        if (!this.player.isDead) {
          this.saveGame(false);
        }
        return;
      }

      // 二人称視界ジャック切替 [V]
      if (e.code === 'KeyV') {
        this.toggleVisionJack();
      }

      // インベントリ開閉 [E]
      if (e.code === 'KeyE') {
        if (this.saveModal && !this.saveModal.classList.contains('hidden')) {
          this.closeSaveModal();
        } else if (this.cookingModal && !this.cookingModal.classList.contains('hidden')) {
          this.closeCookingModal();
        } else if (!this.chestModal.classList.contains('hidden')) {
          this.closeChest();
        } else {
          this.toggleInventory();
        }
      }

      if (e.code === 'Escape') {
        if (this.saveModal && !this.saveModal.classList.contains('hidden')) {
          this.closeSaveModal();
        } else if (this.cookingModal && !this.cookingModal.classList.contains('hidden')) {
          this.closeCookingModal();
        } else if (!this.chestModal.classList.contains('hidden')) {
          this.closeChest();
        } else if (!this.inventoryModal.classList.contains('hidden')) {
          this.toggleInventory(false);
        }
      }

      // ホットバースロット [1〜8]
      if (e.code.startsWith('Digit')) {
        const num = parseInt(e.code.replace('Digit', ''));
        if (num >= 1 && num <= 8) {
          this.player.selectedSlot = num - 1;
          this.renderHotbarUI();
        }
      }

      // 水分補給 / 釣り上げ [Space]
      if (e.code === 'Space') {
        if (this.fishing.state !== 'idle') {
          this.handleFishingAction();
        } else {
          this.input.justPressedWater = true;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.input.keys[e.code] = false;
    });

    window.addEventListener('mousemove', (e) => {
      this.input.hasMouseMoved = true;
      this.input.mouseX = e.clientX;
      this.input.mouseY = e.clientY;

      if (this.isRightDragging) {
        // 右ドラッグで観察者のカメラ視点を旋回
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.renderer3d.spiritAngle -= dx * 0.007;
        this.renderer3d.spiritPitch = Math.max(0.12, Math.min(1.25, this.renderer3d.spiritPitch + dy * 0.005));
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        return;
      }

      // 3D レイキャスター更新（高頻度mousemove負荷を抑えるため約30Hzに間引き）
      const now = performance.now();
      if (!this._lastRaycastTime || now - this._lastRaycastTime >= 32) {
        this._lastRaycastTime = now;
        this.renderer3d.updateRaycast(e.clientX, e.clientY);

        if (this.renderer3d.hasGroundIntersection) {
          // 3D地上座標から2Dゲーム座標へ変換
          this.input.mouseWorldX = this.renderer3d.groundIntersection.x / WORLD_SCALE;
          this.input.mouseWorldY = this.renderer3d.groundIntersection.z / WORLD_SCALE;
          this.input.mouseWorldAngle = Math.atan2(
            this.input.mouseWorldY - this.player.y,
            this.input.mouseWorldX - this.player.x
          );
        }
      }
    });

    window.addEventListener('wheel', (e) => {
      if (e.shiftKey || e.ctrlKey) {
        // 観察者カメラ距離ズーム
        this.renderer3d.targetDistance = Math.max(8.0, Math.min(26.0, this.renderer3d.targetDistance + (e.deltaY > 0 ? 2.5 : -2.5)));
      } else {
        // ホットバースロット切り替え
        if (e.deltaY > 0) {
          this.player.selectedSlot = (this.player.selectedSlot + 1) % 8;
        } else {
          this.player.selectedSlot = (this.player.selectedSlot + 7) % 8;
        }
        this.renderHotbarUI();
      }
    });

    const domTarget = this.renderer3d.renderer.domElement;

    domTarget.addEventListener('mousedown', (e) => {
      sound.init();
      if (this.player.isDead) return;

      if (e.button === 0) {
        // 左クリック：採掘・伐採・攻撃・操作（Shift+左クリックで建築解体）
        this.handleLeftClick(e.shiftKey);
      } else if (e.button === 2) {
        // 右クリック：カメラドラッグ開始またはアイテム設置/使用
        this.isRightDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        this.rightClickDownTime = performance.now();
      }
    });

    domTarget.addEventListener('mouseup', (e) => {
      if (e.button === 2) {
        const pressDuration = performance.now() - (this.rightClickDownTime || 0);
        this.isRightDragging = false;

        // 短い右クリックの場合はアイテム設置・使用アクション
        if (pressDuration < 280) {
          this.handleRightClickAction();
        }
      }
    });

    domTarget.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // 二人称（Second-Person）視界ジャック切り替え
  toggleVisionJack() {
    const res = this.renderer3d.toggleCameraMode(this.entities.enemies, this.entities.animals, this.player);
    if (this.cameraTargetLabel) {
      this.cameraTargetLabel.textContent = res.name;
    }

    // 視界エフェクトの更新
    if (this.visionJackOverlay) {
      this.visionJackOverlay.className = '';
      if (res.mode === 'creature') {
        const entType = this.renderer3d.cameraTargetEntity ? this.renderer3d.cameraTargetEntity.type : '';
        if (entType === 'wolf') {
          this.visionJackOverlay.classList.add('wolf-vision');
        } else if (entType === 'zombie') {
          this.visionJackOverlay.classList.add('zombie-vision');
        } else {
          this.visionJackOverlay.classList.add('prey-vision');
        }
      } else {
        this.visionJackOverlay.classList.add('spirit-vision');
      }
    }

    this.showToast(`👁️ 二人称リンク: ${res.name} の視界`);
  }

  getPlacementRotation(placeType) {
    if (!['fence', 'wall', 'door', 'bed'].includes(placeType)) return 0;
    return Math.abs(Math.cos(this.player.angle)) > Math.abs(Math.sin(this.player.angle)) ? Math.PI / 2 : 0;
  }

  canPlaceBuildingAt(placeX, placeY, placeType) {
    const dist = Math.hypot(placeX - this.player.x, placeY - this.player.y);
    if (dist >= 180 || !this.world.isWalkable(placeX, placeY)) return false;

    const minSpacing = (placeType === 'fence' || placeType === 'wall' || placeType === 'door') ? 32 : 36;
    for (let i = 0; i < this.entities.buildings.length; i++) {
      const b = this.entities.buildings[i];
      if (Math.hypot(placeX - b.x, placeY - b.y) < Math.max(b.radius + 14, minSpacing)) {
        return false;
      }
    }

    if (this.world.resources) {
      const nearbyRes = this.world.getNearbyResources ? this.world.getNearbyResources(placeX, placeY, 60) : this.world.resources;
      for (let i = 0; i < nearbyRes.length; i++) {
        const res = nearbyRes[i];
        if (res.hp <= 0) continue;
        if (
          res.type === 'tree' ||
          res.type === 'rock' ||
          res.type === 'iron_rock' ||
          res.type === 'cactus' ||
          res.type === 'crystal_node' ||
          res.type === 'amber_node' ||
          res.type === 'ice_crystal_node' ||
          res.type === 'magma_node'
        ) {
          const resRadius = res.type === 'tree' ? 16 : (res.type === 'cactus' ? 17 : 18);
          if (Math.hypot(placeX - res.x, placeY - res.y) < resRadius + 16) {
            return false;
          }
        }
      }
    }
    return true;
  }

  waterFarmland(building) {
    building.watered = true;
    building.waterTimer = 60;
    sound.splash();
    for (let i = 0; i < 10; i++) {
      this.entities.particles.push(new Particle(
        building.x + (Math.random() - 0.5) * 28,
        building.y + (Math.random() - 0.5) * 28,
        (Math.random() - 0.5) * 45,
        -22 - Math.random() * 25,
        i % 2 === 0 ? '#38bdf8' : '#7dd3fc',
        0.65,
        2.8
      ));
    }
    this.entities.popups.push(new PopupText('💧 水やり！', building.x, building.y - 10, '#38bdf8'));
    this.showToast(building.cropId ? '💧 作物に水やりしました（成長2.5倍）' : '💧 畑に水を撒きました');
  }

  plantSeedOnFarmland(building, def) {
    building.cropId = def.cropType;
    building.growth = 0;
    building.stage = 0;
    this.player.removeItem(this.player.selectedSlot, 1);
    sound.pickup();
    for (let i = 0; i < 8; i++) {
      this.entities.particles.push(new Particle(
        building.x + (Math.random() - 0.5) * 24,
        building.y + (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 35,
        -18 - Math.random() * 22,
        i % 2 === 0 ? '#a3e635' : '#854d0e',
        0.6,
        2.6
      ));
    }
    const cropName = ITEMS[def.cropType] ? ITEMS[def.cropType].name : def.cropType;
    this.entities.popups.push(new PopupText(`🌱 ${cropName}を種まき!`, building.x, building.y - 10, '#a3e635'));
    this.showToast(`🌱 ${cropName}の種をまきました`);
    this.renderHotbarUI();
  }

  dismantleBuilding(building) {
    if (building.type === 'chest' && building.chestItems && building.chestItems.some(slot => slot !== null)) {
      this.showToast('⚠️ 中身が空のチェストのみ解体できます');
      return;
    }

    const idx = this.entities.buildings.indexOf(building);
    if (idx === -1) return;
    this.entities.buildings.splice(idx, 1);

    const BUILDING_TO_ITEM = {
      fence: 'wooden_fence',
      wall: 'wooden_wall',
      door: 'wooden_door',
      bed: 'bed',
      workbench: 'workbench',
      campfire: 'campfire',
      torch: 'torch',
      glow_lantern: 'glow_lantern',
      chest: 'chest'
    };

    const returnItemId = BUILDING_TO_ITEM[building.type];
    sound.build();
    this.triggerScreenShake(3);

    if (returnItemId && ITEMS[returnItemId]) {
      const added = this.player.addItem(returnItemId, 1);
      if (added <= 0) {
        this.entities.droppedItems.push(new DroppedItem(returnItemId, 1, building.x, building.y));
      }
      this.showToast(`🔧 ${ITEMS[returnItemId].name} を解体して回収しました`);
    } else if (building.type === 'farmland') {
      if (building.cropId && building.stage >= 3) {
        this.entities.droppedItems.push(new DroppedItem(building.cropId, 2, building.x, building.y));
      }
      this.showToast('🌱 畑を撤去しました');
    }
    this.renderHotbarUI();
  }

  // 左クリックによるインタラクション・攻撃
  handleLeftClick(isShift = false) {
    if (this.isSleeping) return;

    // 釣りの最中（待機中・ヒット中）は即座に釣り上げ判定
    if (this.fishing.state !== 'idle') {
      this.handleFishingAction();
      return;
    }

    // Shift+左クリックで建築・柵・ベッド等の解体回収
    if (isShift) {
      const hovered = this.renderer3d.hoveredObject;
      if (hovered && hovered.userData && hovered.userData.entity && hovered.userData.entity instanceof Building) {
        const b = hovered.userData.entity;
        if (Math.hypot(this.player.x - b.x, this.player.y - b.y) < 150) {
          this.dismantleBuilding(b);
          return;
        }
      }
      for (let i = this.entities.buildings.length - 1; i >= 0; i--) {
        const b = this.entities.buildings[i];
        const dist = Math.hypot(this.input.mouseWorldX - b.x, this.input.mouseWorldY - b.y);
        const pDist = Math.hypot(this.player.x - b.x, this.player.y - b.y);
        if (dist < b.radius + 28 && pDist < 150) {
          this.dismantleBuilding(b);
          return;
        }
      }
    }

    let interacted = false;

    const held = this.player.getHeldItem();
    const heldDef = held ? ITEMS[held.id] : null;
    const actionX = this.input.mouseWorldX;
    const actionY = this.input.mouseWorldY;
    const playerActionDist = Math.hypot(actionX - this.player.x, actionY - this.player.y);

    if (heldDef && heldDef.toolType === 'hoe') {
      if (playerActionDist < 180 && this.world.isWalkable(actionX, actionY)) {
        if (this.canPlaceBuildingAt(actionX, actionY, 'farmland')) {
          this.entities.buildings.push(new Building('farmland', actionX, actionY));
          this.player.reduceHeldItemDurability();
          sound.build();
          this.showToast('🌱 畑を耕しました');
          this.renderHotbarUI();
          interacted = true;
        } else {
          this.showToast('ここには畑を耕せません');
          interacted = true;
        }
      }
    } else if (heldDef && heldDef.toolType === 'watering_can') {
      for (const building of this.entities.buildings) {
        if (building.type === 'farmland' &&
            Math.hypot(actionX - building.x, actionY - building.y) < building.radius + 25 &&
            playerActionDist < 180) {
          this.waterFarmland(building);
          interacted = true;
          break;
        }
      }
    } else if (heldDef && heldDef.type === 'seed') {
      for (const building of this.entities.buildings) {
        if (building.type === 'farmland' &&
            Math.hypot(actionX - building.x, actionY - building.y) < building.radius + 25 &&
            playerActionDist < 180) {
          if (building.cropId) {
            this.showToast('この畑にはすでに作物があります');
          } else {
            this.plantSeedOnFarmland(building, heldDef);
          }
          interacted = true;
          break;
        }
      }
    }

    // 3Dレイキャストでホバーされているオブジェクトがあれば優先インタラクト
    const hovered = this.renderer3d.hoveredObject;
    if (!interacted && hovered && hovered.userData && hovered.userData.entity) {
      const ent = hovered.userData.entity;
      const pDist = Math.hypot(this.player.x - ent.x, this.player.y - ent.y);

      if (ent.type === 'farmland' && pDist < 120 && ent.stage >= 3 && ent.cropId) {
        const cropId = ent.cropId;
        const yieldCount = 2 + Math.floor(Math.random() * 2);
        this.entities.droppedItems.push(new DroppedItem(cropId, yieldCount, ent.x, ent.y));
        this.entities.droppedItems.push(new DroppedItem(`${cropId}_seed`, 1 + Math.floor(Math.random() * 2), ent.x + 8, ent.y));
        ent.cropId = null;
        ent.growth = 0;
        ent.stage = 0;
        sound.pickup();
        this.showToast(`🌾 ${ITEMS[cropId].name}を収穫しました`);
        interacted = true;
      } else if (ent.type === 'door' && pDist < 120) {
        ent.isOpen = !ent.isOpen;
        sound.build();
        this.showToast(ent.isOpen ? 'ドアを開けました' : 'ドアを閉めました');
        interacted = true;
      } else if (ent.type === 'chest' && pDist < 120) {
        this.openChest(ent);
        interacted = true;
      } else if (ent.type === 'campfire' && pDist < 130) {
        this.openCookingModal(ent);
        interacted = true;
      } else if (ent.type === 'bed' && pDist < 130) {
        this.useBed(ent);
        interacted = true;
      }
    }

    if (!interacted) {
      // ドア・チェスト・焚き火・ベッドの近接探索フォールバック
      for (let i = 0; i < this.entities.buildings.length; i++) {
        const b = this.entities.buildings[i];
        const dist = Math.hypot(this.input.mouseWorldX - b.x, this.input.mouseWorldY - b.y);
        const pDist = Math.hypot(this.player.x - b.x, this.player.y - b.y);

        if (dist < b.radius + 28 && pDist < 125) {
          if (b.type === 'farmland' && b.stage >= 3 && b.cropId) {
            const cropId = b.cropId;
            const yieldCount = 2 + Math.floor(Math.random() * 2);
            this.entities.droppedItems.push(new DroppedItem(cropId, yieldCount, b.x, b.y));
            this.entities.droppedItems.push(new DroppedItem(`${cropId}_seed`, 1 + Math.floor(Math.random() * 2), b.x + 8, b.y));
            b.cropId = null;
            b.growth = 0;
            b.stage = 0;
            sound.pickup();
            this.showToast(`🌾 ${ITEMS[cropId].name}を収穫しました`);
            interacted = true;
            break;
          } else if (b.type === 'door') {
            b.isOpen = !b.isOpen;
            sound.build();
            this.showToast(b.isOpen ? 'ドアを開けました' : 'ドアを閉めました');
            interacted = true;
            break;
          } else if (b.type === 'chest') {
            this.openChest(b);
            interacted = true;
            break;
          } else if (b.type === 'campfire') {
            this.openCookingModal(b);
            interacted = true;
            break;
          } else if (b.type === 'bed') {
            this.useBed(b);
            interacted = true;
            break;
          }
        }
      }
    }

    if (!interacted) {
      // 釣り竿を持っている場合は水辺チェックして釣り開始
      const held = this.player.getHeldItem();
      const heldDef = held ? ITEMS[held.id] : null;
      if (heldDef && heldDef.toolType === 'fishing_rod') {
        if (this.handleFishingAction()) {
          return;
        }
      }

      // プレイヤーの攻撃・伐採・採掘アクション実行
      this.player.performAttack(this.world, this.entities, this.entities.popups, this.entities.particles);
      this.triggerScreenShake(3);
      this.renderHotbarUI();
    }
  }

  // 右クリックによるアイテム使用または3D設置
  handleRightClickAction() {
    if (this.isSleeping) return;

    if (this.fishing.state !== 'idle') {
      this.handleFishingAction();
      return;
    }

    const held = this.player.getHeldItem();
    if (!held) return;
    const def = ITEMS[held.id];
    if (!def) return;

    if (def.toolType === 'fishing_rod') {
      this.handleFishingAction();
    } else if (def.toolType === 'water_canteen') {
      if (this.isNearWater()) {
        held.durability = def.maxDurability;
        sound.drink();
        this.showToast('💧 水筒を満たしました');
      } else if ((held.durability || 0) > 0) {
        if (this.player.thirst >= this.player.maxThirst) {
          this.showToast('喉は渇いていません');
        } else {
          held.durability -= 1;
          this.player.thirst = Math.min(this.player.maxThirst, this.player.thirst + 25);
          sound.drink();
          this.showToast('💧 水筒から水を飲んだ');
        }
      } else {
        this.showToast('水筒が空です。水辺で満たしてください');
      }
      this.renderHotbarUI();
    } else if (def.toolType === 'watering_can') {
      const actionX = this.input.mouseWorldX;
      const actionY = this.input.mouseWorldY;
      for (const building of this.entities.buildings) {
        if (building.type === 'farmland' &&
            Math.hypot(actionX - building.x, actionY - building.y) < building.radius + 25 &&
            Math.hypot(this.player.x - building.x, this.player.y - building.y) < 180) {
          this.waterFarmland(building);
          this.renderHotbarUI();
          return;
        }
      }
    } else if (def.type === 'seed') {
      const actionX = this.input.mouseWorldX;
      const actionY = this.input.mouseWorldY;
      for (const building of this.entities.buildings) {
        if (building.type === 'farmland' &&
            Math.hypot(actionX - building.x, actionY - building.y) < building.radius + 25 &&
            Math.hypot(this.player.x - building.x, this.player.y - building.y) < 180) {
          if (building.cropId) {
            this.showToast('この畑にはすでに作物があります');
          } else {
            this.plantSeedOnFarmland(building, def);
          }
          return;
        }
      }
      this.showToast('畑の近くで種を使ってください');
    } else if (def.type === 'food' || def.type === 'medical') {
      this.player.useHeldItem(this.world, this.entities, this.entities.popups);
      this.renderHotbarUI();
    } else if (def.type === 'placeable') {
      const placeX = this.input.mouseWorldX;
      const placeY = this.input.mouseWorldY;

      if (this.canPlaceBuildingAt(placeX, placeY, def.placeType)) {
        const rot = this.getPlacementRotation(def.placeType);
        this.entities.buildings.push(new Building(def.placeType, placeX, placeY, rot));
        this.player.removeItem(this.player.selectedSlot, 1);
        sound.build();
        this.triggerScreenShake(4);
        this.showToast(`🔨 ${def.name} を設置しました`);
        this.renderHotbarUI();
      } else {
        this.showToast('ここには設置できません');
      }
    }
  }

  triggerScreenShake(amount) {
    this.screenShake = Math.max(this.screenShake, amount);
  }

  spawnAnimal() {
    for (let attempt = 0; attempt < 8; attempt++) {
      const tx = Math.floor(Math.random() * this.world.width);
      const ty = Math.floor(Math.random() * this.world.height);
      const tile = this.world.getTile(tx, ty);

      if (
        tile === BIOMES.GRASS ||
        tile === BIOMES.FOREST ||
        tile === BIOMES.SAVANNA ||
        tile === BIOMES.AUTUMN_FOREST ||
        tile === BIOMES.SWAMP ||
        tile === BIOMES.SNOW ||
        tile === BIOMES.SAND
      ) {
        const x = tx * TILE_SIZE + 24;
        const y = ty * TILE_SIZE + 24;
        const type = Math.random() < 0.6 ? 'rabbit' : 'deer';
        this.entities.animals.push(new Animal(type, x, y));
        return;
      }
    }
  }

  spawnEnemy() {
    for (let attempt = 0; attempt < 12; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 220 + Math.random() * 140; // 220〜360px: 画面外近傍の適切な距離
      const x = this.player.x + Math.cos(angle) * dist;
      const y = this.player.y + Math.sin(angle) * dist;

      if (this.world.isWalkable(x, y)) {
        const type = Math.random() < 0.6 ? 'zombie' : 'wolf';
        this.entities.enemies.push(new Enemy(type, x, y));
        break;
      }
    }
  }

  countPlayerItem(itemId) {
    let count = 0;
    for (let i = 0; i < this.player.inventory.length; i++) {
      const slot = this.player.inventory[i];
      if (slot && slot.id === itemId) count += slot.count;
    }
    return count;
  }

  setupUIEvents() {
    document.getElementById('close-inventory-btn').addEventListener('click', () => this.toggleInventory(false));
    document.getElementById('close-chest-btn').addEventListener('click', () => this.closeChest());
    const closeCookingBtn = document.getElementById('close-cooking-btn');
    if (closeCookingBtn) {
      closeCookingBtn.addEventListener('click', () => this.closeCookingModal());
    }
    document.getElementById('respawn-btn').addEventListener('click', () => this.respawn());
    this.setupSlotDragAndDrop();

    if (this.switchCameraBtn) {
      this.switchCameraBtn.addEventListener('click', () => this.toggleVisionJack());
    }

    const helpBtn = document.getElementById('help-toggle-btn');
    const helpHint = document.getElementById('help-hint');
    if (helpBtn && helpHint) {
      helpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        helpHint.classList.toggle('hidden-hint');
      });
      document.addEventListener('click', (e) => {
        if (!helpHint.contains(e.target) && e.target !== helpBtn) {
          helpHint.classList.add('hidden-hint');
        }
      });
    }

    this.selectedCraftCat = 'all';
    this.selectedMaterialFilter = null;
    this.filterOnlyCraftable = false;
    this.selectedRecipeId = null;
    this.selectedInventorySlot = null;

    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.selectedCraftCat = tab.getAttribute('data-cat');
        this.renderCraftingUI();
      });
    });

    const craftableBtn = document.getElementById('filter-craftable-btn');
    if (craftableBtn) {
      craftableBtn.addEventListener('click', () => {
        this.filterOnlyCraftable = !this.filterOnlyCraftable;
        craftableBtn.classList.toggle('active', this.filterOnlyCraftable);
        this.renderCraftingUI();
      });
    }

    const clearFilterBtn = document.getElementById('clear-material-filter-btn');
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', () => {
        this.clearMaterialFilter();
      });
    }

    // セーブ＆ロードモーダル関連イベント
    const saveMenuBtn = document.getElementById('save-menu-btn');
    if (saveMenuBtn) {
      saveMenuBtn.addEventListener('click', () => this.openSaveModal());
    }
    const closeSaveBtn = document.getElementById('close-save-btn');
    if (closeSaveBtn) {
      closeSaveBtn.addEventListener('click', () => this.closeSaveModal());
    }
    const btnSaveManual = document.getElementById('btn-save-manual');
    if (btnSaveManual) {
      btnSaveManual.addEventListener('click', () => this.saveGame(false));
    }
    const btnLoadManual = document.getElementById('btn-load-manual');
    if (btnLoadManual) {
      btnLoadManual.addEventListener('click', () => this.loadGame(this.SAVE_KEY));
    }
    const btnDeleteManual = document.getElementById('btn-delete-manual');
    if (btnDeleteManual) {
      btnDeleteManual.addEventListener('click', () => this.deleteSave(this.SAVE_KEY));
    }
    const btnLoadAuto = document.getElementById('btn-load-auto');
    if (btnLoadAuto) {
      btnLoadAuto.addEventListener('click', () => this.loadGame(this.AUTOSAVE_KEY));
    }
    const btnNewGame = document.getElementById('btn-new-game');
    const newGameConfirm = document.getElementById('new-game-confirm');
    if (btnNewGame && newGameConfirm) {
      btnNewGame.addEventListener('click', () => {
        newGameConfirm.classList.remove('hidden');
      });
    }
    const btnConfirmNewGame = document.getElementById('btn-confirm-new-game');
    if (btnConfirmNewGame) {
      btnConfirmNewGame.addEventListener('click', () => this.startNewGame());
    }
    const btnCancelNewGame = document.getElementById('btn-cancel-new-game');
    if (btnCancelNewGame && newGameConfirm) {
      btnCancelNewGame.addEventListener('click', () => {
        newGameConfirm.classList.add('hidden');
      });
    }
  }

  toggleInventory(forced = null) {
    const isHidden = this.inventoryModal.classList.contains('hidden');
    const show = forced !== null ? forced : isHidden;

    if (show) {
      if (this.fishing.state !== 'idle') this.cancelFishing();
      this.inventoryModal.classList.remove('hidden');
      this.renderInventoryModal();
      this.renderCraftingUI();
    } else {
      this.inventoryModal.classList.add('hidden');
    }
  }

  openChest(building) {
    if (this.fishing.state !== 'idle') this.cancelFishing();
    this.activeChest = building;
    building._isOpenedModal = true;
    this.chestModal.classList.remove('hidden');
    this.renderChestModal();
  }

  closeChest() {
    if (this.activeChest) {
      this.activeChest._isOpenedModal = false;
    }
    this.activeChest = null;
    this.chestModal.classList.add('hidden');
  }

  showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  renderHotbarUI() {
    const hotbarEl = document.getElementById('hotbar');
    hotbarEl.innerHTML = '';

    for (let i = 0; i < 8; i++) {
      const slot = this.player.inventory[i];
      const slotDiv = document.createElement('div');
      slotDiv.className = `slot ${i === this.player.selectedSlot ? 'active' : ''}`;
      slotDiv.dataset.index = i;
      slotDiv.dataset.dragContainer = 'hotbar';
      slotDiv.dataset.hasItem = slot ? '1' : '0';

      const numBadge = document.createElement('span');
      numBadge.className = 'slot-num';
      numBadge.textContent = `${i + 1}`;
      slotDiv.appendChild(numBadge);

      if (slot) {
        const itemDef = ITEMS[slot.id];
        const iconDiv = document.createElement('div');
        iconDiv.className = 'slot-icon';
        iconDiv.textContent = itemDef.icon;
        slotDiv.appendChild(iconDiv);

        if (slot.count > 1) {
          const countSpan = document.createElement('span');
          countSpan.className = 'slot-count';
          countSpan.textContent = `${slot.count}`;
          slotDiv.appendChild(countSpan);
        }

        if (slot.durability !== null && itemDef.maxDurability) {
          const durBar = document.createElement('div');
          durBar.className = 'durability-bar';
          const durInner = document.createElement('div');
          durInner.className = 'durability-fill';
          durInner.style.width = `${(slot.durability / itemDef.maxDurability) * 100}%`;
          durBar.appendChild(durInner);
          slotDiv.appendChild(durBar);
        }
      }

      this.bindSlotDrag(slotDiv, 'hotbar', i);
      slotDiv.addEventListener('click', (e) => {
        if (this._suppressNextClick) return;
        if (e) e.stopPropagation();
        this.player.selectedSlot = i;
        this.renderHotbarUI();
      });

      hotbarEl.appendChild(slotDiv);
    }
  }

  renderInventoryModal() {
    const grid = document.getElementById('inventory-grid');
    grid.innerHTML = '';
    let count = 0;

    this.player.inventory.forEach((slot, idx) => {
      if (slot) count++;
      const slotDiv = document.createElement('div');
      slotDiv.className = `slot ${idx === this.selectedInventorySlot ? 'selected-slot' : ''}`;
      slotDiv.dataset.index = idx;
      slotDiv.dataset.dragContainer = 'inventory';
      slotDiv.dataset.hasItem = slot ? '1' : '0';

      if (idx < 8) {
        const numBadge = document.createElement('span');
        numBadge.className = 'slot-num';
        numBadge.textContent = `${idx + 1}`;
        slotDiv.appendChild(numBadge);
      }

      if (slot) {
        const itemDef = ITEMS[slot.id];
        const iconDiv = document.createElement('div');
        iconDiv.className = 'slot-icon';
        iconDiv.textContent = itemDef.icon;
        slotDiv.appendChild(iconDiv);

        if (slot.count > 1) {
          const countSpan = document.createElement('span');
          countSpan.className = 'slot-count';
          countSpan.textContent = `${slot.count}`;
          slotDiv.appendChild(countSpan);
        }

        if (slot.durability !== null && itemDef.maxDurability) {
          const durBar = document.createElement('div');
          durBar.className = 'durability-bar';
          const durInner = document.createElement('div');
          durInner.className = 'durability-fill';
          durInner.style.width = `${(slot.durability / itemDef.maxDurability) * 100}%`;
          durBar.appendChild(durInner);
          slotDiv.appendChild(durBar);
        }

        this.bindSlotDrag(slotDiv, 'inventory', idx);
        slotDiv.addEventListener('click', () => {
          if (this._suppressNextClick) return;
          this.selectedInventorySlot = idx;
          grid.querySelectorAll('.slot').forEach(s => s.classList.remove('selected-slot'));
          slotDiv.classList.add('selected-slot');
          this.showItemInfo(itemDef, slot);
          this.setMaterialFilter(itemDef.id);
        });
      } else {
        slotDiv.addEventListener('click', () => {
          if (this._suppressNextClick) return;
          this.selectedInventorySlot = null;
          grid.querySelectorAll('.slot').forEach(s => s.classList.remove('selected-slot'));
          this.clearMaterialFilter();
          const infoBox = document.getElementById('selected-item-info');
          infoBox.innerHTML = 'アイテムをクリックで詳細表示 / ドラッグでスロット入替';
        });
      }
      grid.appendChild(slotDiv);
    });

    document.getElementById('inv-count').textContent = `${count}`;
  }

  setMaterialFilter(matId) {
    this.selectedMaterialFilter = matId;
    const banner = document.getElementById('material-filter-banner');
    const textEl = document.getElementById('material-filter-text');
    const itemDef = ITEMS[matId];

    if (banner && textEl && itemDef) {
      // この素材で作れるレシピ数をカウント
      const matchingRecipes = RECIPES.filter(r => r.ingredients && r.ingredients.some(ing => ing.id === matId));
      if (matchingRecipes.length > 0) {
        banner.classList.remove('hidden');
        textEl.innerHTML = `🔍 <strong>${itemDef.icon} [${itemDef.name}]</strong> で作れるレシピ (${matchingRecipes.length}件)`;
      } else {
        banner.classList.remove('hidden');
        textEl.innerHTML = `🔍 <strong>${itemDef.icon} [${itemDef.name}]</strong> を使うレシピはありません`;
      }
    }
    this.renderCraftingUI();
  }

  clearMaterialFilter() {
    this.selectedMaterialFilter = null;
    const banner = document.getElementById('material-filter-banner');
    if (banner) {
      banner.classList.add('hidden');
    }
    this.renderCraftingUI();
  }

  showItemInfo(itemDef, slot) {
    const infoBox = document.getElementById('selected-item-info');
    
    // この素材を材料として使うレシピを全検索
    const usableInRecipes = RECIPES.filter(r => r.ingredients && r.ingredients.some(ing => ing.id === itemDef.id));
    
    let recipesChipsHtml = '';
    if (usableInRecipes.length > 0) {
      recipesChipsHtml = `
        <div class="craftable-products-title">🔨 この素材で作れるアイテム (タップで絞り込み):</div>
        <div class="craftable-products-list">
          ${usableInRecipes.map(r => {
            const resId = typeof r.result === 'string' ? r.result : (r.result && r.result.id);
            const resItem = ITEMS[resId];
            if (!resItem) return '';
            const canCraft = this.player.hasIngredients(r.ingredients);
            return `
              <span class="crafted-from-chip ${canCraft ? 'can-craft' : ''}" data-recipe-id="${r.id}" title="${resItem.name}">
                ${resItem.icon} ${resItem.name}
              </span>
            `;
          }).join('')}
        </div>
      `;
    }

    infoBox.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;">
        <span style="font-size:24px;">${itemDef.icon}</span>
        <div>
          <strong style="color:#f8fafc; font-size:14px;">${itemDef.name}</strong>
          <span style="font-size:11px; color:#94a3b8; margin-left:8px;">所持数: ${slot ? slot.count : 1} / スタック: ${itemDef.maxStack}</span>
        </div>
      </div>
      <p style="margin:0 0 6px 0; color:#cbd5e1; font-size:11.5px; line-height:1.4;">${itemDef.description || itemDef.desc || ''}</p>
      ${recipesChipsHtml}
    `;

    // チップをクリックしたときにそのレシピにジャンプ＆選択
    infoBox.querySelectorAll('.crafted-from-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const rId = chip.getAttribute('data-recipe-id');
        this.selectRecipe(rId);
      });
    });
  }

  selectRecipe(recipeId) {
    this.selectedRecipeId = recipeId;
    this.renderCraftingUI();
  }

  renderCraftingUI() {
    const listEl = document.getElementById('crafting-list');
    listEl.innerHTML = '';

    const isNearWorkbench = this.entities.buildings.some(b => b.type === 'workbench' && Math.hypot(this.player.x - b.x, this.player.y - b.y) < 130);
    const isNearCampfire = this.entities.buildings.some(b => b.type === 'campfire' && Math.hypot(this.player.x - b.x, this.player.y - b.y) < 130);

    const indicator = document.getElementById('workbench-indicator');
    if (indicator) {
      if (isNearWorkbench) {
        indicator.textContent = '作業台あり';
        indicator.style.background = '#059669';
      } else {
        indicator.textContent = '基本作業';
        indicator.style.background = '#2563eb';
      }
    }

    // フィルタリング処理
    const recipes = RECIPES.filter(r => {
      // 1. 素材フィルター
      if (this.selectedMaterialFilter) {
        const hasMat = r.ingredients && r.ingredients.some(ing => ing.id === this.selectedMaterialFilter);
        if (!hasMat) return false;
      } else {
        // 通常のカテゴリフィルター（素材フィルター適用時は全カテゴリ横断で表示）
        if (this.selectedCraftCat !== 'all' && r.category !== this.selectedCraftCat) return false;
      }

      // 2. 作成可能のみフィルター
      if (this.filterOnlyCraftable) {
        const reqWorkbench = !!(r.requiresWorkbench || r.needWorkbench);
        const reqCampfire = !!(r.requiresCampfire || r.needCampfire);
        const canReq = (!reqWorkbench || isNearWorkbench) && (!reqCampfire || isNearCampfire);
        const hasMats = this.player.hasIngredients(r.ingredients);
        if (!canReq || !hasMats) return false;
      }

      return true;
    });

    if (recipes.length === 0) {
      listEl.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: #94a3b8; font-size: 13px;">
          該当するレシピはありません。<br>
          ${this.selectedMaterialFilter ? '<button id="btn-reset-filter" class="clear-filter-btn" style="margin-top:8px;">すべてのレシピを表示する</button>' : ''}
        </div>
      `;
      const resetBtn = document.getElementById('btn-reset-filter');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => this.clearMaterialFilter());
      }
      this.renderCraftingPreview(null);
      return;
    }

    // デフォルトで現在選択中がなければ先頭レシピを選択
    if (!this.selectedRecipeId || !recipes.some(r => r.id === this.selectedRecipeId)) {
      this.selectedRecipeId = recipes[0].id;
    }

    let activeRecipe = null;

    recipes.forEach(r => {
      const resultId = typeof r.result === 'string' ? r.result : (r.result && r.result.id);
      const resultCount = typeof r.result === 'object' && r.result.count ? r.result.count : (r.count || 1);
      const targetItem = ITEMS[resultId];
      if (!targetItem) return;

      const reqWorkbench = !!(r.requiresWorkbench || r.needWorkbench);
      const reqCampfire = !!(r.requiresCampfire || r.needCampfire);
      const canMakeRequirement = (!reqWorkbench || isNearWorkbench) && (!reqCampfire || isNearCampfire);
      const hasMats = this.player.hasIngredients(r.ingredients);
      const canCraft = canMakeRequirement && hasMats;
      const isSelected = r.id === this.selectedRecipeId;

      if (isSelected) {
        activeRecipe = { ...r, resultId, resultCount, targetItem, canMakeRequirement, hasMats, canCraft, reqWorkbench, reqCampfire };
      }

      const card = document.createElement('div');
      card.className = `craft-card ${canCraft ? 'can-craft' : 'cannot-craft'} ${isSelected ? 'selected-recipe' : ''}`;

      let ingHtml = r.ingredients.map(ing => {
        const item = ITEMS[ing.id];
        const has = this.countPlayerItem(ing.id);
        const ok = has >= ing.count;
        return `<span class="mat-chip ${ok ? 'ok' : 'lack'}">${item ? item.icon : ''} ${item ? item.name : ing.id} ${has}/${ing.count}</span>`;
      }).join('');

      let statusBadge = '';
      if (canCraft) {
        statusBadge = '<span style="font-size:10px; color:#34d399; font-weight:700;">✨作成可</span>';
      } else if (!canMakeRequirement) {
        statusBadge = `<span style="font-size:10px; color:#fbbf24; font-weight:700;">⚠️${reqWorkbench ? '要:作業台' : '要:焚き火'}</span>`;
      } else {
        statusBadge = '<span style="font-size:10px; color:#f87171;">❌素材不足</span>';
      }

      card.innerHTML = `
        <div class="craft-card-icon">${targetItem.icon}</div>
        <div class="craft-details">
          <div class="craft-name">
            <span>${targetItem.name}${resultCount > 1 ? ` x${resultCount}` : ''}</span>
            ${statusBadge}
          </div>
          <div class="craft-mats">${ingHtml}</div>
        </div>
      `;

      card.addEventListener('click', () => {
        this.selectedRecipeId = r.id;
        this.renderCraftingUI();
      });

      listEl.appendChild(card);
    });

    this.renderCraftingPreview(activeRecipe);
  }

  renderCraftingPreview(recipeData) {
    const previewEl = document.getElementById('crafting-preview');
    if (!previewEl) return;

    if (!recipeData) {
      previewEl.innerHTML = '<div style="color:#64748b; font-size:12px; text-align:center; padding:12px;">レシピを選択してください</div>';
      return;
    }

    const { r, targetItem, resultCount, canMakeRequirement, hasMats, canCraft, reqWorkbench, reqCampfire } = recipeData;

    let reqLabel = '<span style="color:#38bdf8;">手元で作成可能</span>';
    if (reqWorkbench) reqLabel = canMakeRequirement ? '<span style="color:#34d399;">✅ 作業台の設備あり</span>' : '<span style="color:#fbbf24;">⚠️ 作業台の近くが必要です</span>';
    if (reqCampfire) reqLabel = canMakeRequirement ? '<span style="color:#34d399;">✅ 焚き火の設備あり</span>' : '<span style="color:#fbbf24;">⚠️ 焚き火の近くが必要です</span>';

    const matsListHtml = recipeData.ingredients.map(ing => {
      const item = ITEMS[ing.id];
      const has = this.countPlayerItem(ing.id);
      const ok = has >= ing.count;
      return `
        <span class="mat-chip ${ok ? 'ok' : 'lack'}" style="font-size:11.5px; padding:2px 8px; cursor:pointer;" data-mat-id="${ing.id}" title="クリックしてこの素材で作れるものを表示">
          ${item ? item.icon : ''} ${item ? item.name : ing.id}: <strong>${has}/${ing.count}</strong>
        </span>
      `;
    }).join('');

    previewEl.innerHTML = `
      <div class="preview-header">
        <span class="preview-icon">${targetItem.icon}</span>
        <div class="preview-title-col">
          <div class="preview-name">${targetItem.name}${resultCount > 1 ? ` x${resultCount}` : ''} <span style="font-size:11px; margin-left:8px;">${reqLabel}</span></div>
          <div class="preview-desc">${targetItem.description || targetItem.desc || ''}</div>
        </div>
      </div>
      <div class="preview-action-row">
        <div class="preview-mats-list">
          ${matsListHtml}
        </div>
        <button id="btn-do-craft" class="btn-craft-action" ${canCraft ? '' : 'disabled'}>
          🔨 クラフトする
        </button>
      </div>
    `;

    // プレビューの素材チップをクリックしたときも素材フィルターを起動
    previewEl.querySelectorAll('.mat-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const matId = chip.getAttribute('data-mat-id');
        if (matId && ITEMS[matId]) {
          this.setMaterialFilter(matId);
        }
      });
    });

    const craftBtn = document.getElementById('btn-do-craft');
    if (craftBtn && canCraft) {
      craftBtn.addEventListener('click', () => {
        this.executeCraft(recipeData);
      });
    }
  }

  executeCraft(recipeData) {
    const { targetItem, resultId, resultCount, ingredients, canMakeRequirement, hasMats } = recipeData;

    if (!canMakeRequirement) {
      this.showToast(recipeData.reqWorkbench ? '作業台の近くで作成してください' : '焚き火の近くで作成してください');
      return;
    }
    if (!hasMats) {
      this.showToast('素材が足りません');
      return;
    }

    ingredients.forEach(req => {
      let toRemove = req.count;
      for (let i = 0; i < this.player.inventory.length; i++) {
        const slot = this.player.inventory[i];
        if (slot && slot.id === req.id) {
          const take = Math.min(toRemove, slot.count);
          this.player.removeItem(i, take);
          toRemove -= take;
          if (toRemove <= 0) break;
        }
      }
    });

    this.player.addItem(resultId, resultCount, resultId === 'water_canteen' ? 0 : null);
    if (recipeData.reqCampfire) {
      this.cookingStats.cookedCount++;
      sound.cookDone();
      this.showToast(`🍳 ${targetItem.name} を調理しました！`);
    } else {
      sound.craft();
      this.showToast(`🔨 ${targetItem.name} をクラフトしました！`);
    }
    this.renderCraftingUI();
    this.renderInventoryModal();
    this.renderHotbarUI();
  }

  renderChestModal() {
    if (!this.activeChest) return;
    const cGrid = document.getElementById('chest-grid');
    const pGrid = document.getElementById('chest-player-grid');
    cGrid.innerHTML = '';
    pGrid.innerHTML = '';

    this.activeChest.chestItems.forEach((slot, idx) => {
      const slotDiv = document.createElement('div');
      slotDiv.className = 'slot';
      slotDiv.dataset.index = idx;
      slotDiv.dataset.dragContainer = 'chest';
      slotDiv.dataset.hasItem = slot ? '1' : '0';

      if (slot) {
        const itemDef = ITEMS[slot.id];
        slotDiv.innerHTML = `
          <div class="slot-icon">${itemDef.icon}</div>
          ${slot.count > 1 ? `<span class="slot-count">${slot.count}</span>` : ''}
        `;
        this.bindSlotDrag(slotDiv, 'chest', idx);
        slotDiv.addEventListener('click', () => {
          if (this._suppressNextClick) return;
          const added = this.player.addItem(slot.id, slot.count, slot.durability);
          if (added > 0) {
            slot.count -= added;
            if (slot.count <= 0) this.activeChest.chestItems[idx] = null;
            sound.pickup();
            this.renderChestModal();
            this.renderHotbarUI();
          }
        });
      }
      cGrid.appendChild(slotDiv);
    });

    this.player.inventory.forEach((slot, idx) => {
      const slotDiv = document.createElement('div');
      slotDiv.className = 'slot';
      slotDiv.dataset.index = idx;
      slotDiv.dataset.dragContainer = 'chest-player';
      slotDiv.dataset.hasItem = slot ? '1' : '0';

      if (slot) {
        const itemDef = ITEMS[slot.id];
        slotDiv.innerHTML = `
          <div class="slot-icon">${itemDef.icon}</div>
          ${slot.count > 1 ? `<span class="slot-count">${slot.count}</span>` : ''}
        `;
        this.bindSlotDrag(slotDiv, 'chest-player', idx);
        slotDiv.addEventListener('click', () => {
          if (this._suppressNextClick) return;
          for (let c = 0; c < this.activeChest.chestItems.length; c++) {
            if (!this.activeChest.chestItems[c]) {
              this.activeChest.chestItems[c] = { ...slot };
              this.player.inventory[idx] = null;
              sound.pickup();
              this.renderChestModal();
              this.renderHotbarUI();
              break;
            }
          }
        });
      }
      pGrid.appendChild(slotDiv);
    });
  }

  // ===================================================
  // インベントリ・ホットバー・チェスト ドラッグ＆ドロップ
  // ===================================================
  getSlotArrayByContainer(container) {
    if (container === 'inventory' || container === 'hotbar' || container === 'chest-player') {
      return this.player.inventory;
    }
    if (container === 'chest' && this.activeChest) {
      return this.activeChest.chestItems;
    }
    return null;
  }

  bindSlotDrag(slotEl, container, index) {
    slotEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const arr = this.getSlotArrayByContainer(container);
      if (!arr || !arr[index]) return;

      this.dragState = {
        container,
        index,
        slotEl,
        startX: e.clientX,
        startY: e.clientY,
        isDragging: false,
        ghostEl: null,
        hoveredSlotEl: null
      };
    });
  }

  setupSlotDragAndDrop() {
    window.addEventListener('pointermove', (e) => {
      const ds = this.dragState;
      if (!ds) return;

      if (!ds.isDragging) {
        const moveDist = Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY);
        if (moveDist < 6) return;

        const arr = this.getSlotArrayByContainer(ds.container);
        const item = arr ? arr[ds.index] : null;
        if (!item) {
          this.dragState = null;
          return;
        }
        const def = ITEMS[item.id];
        if (!def) {
          this.dragState = null;
          return;
        }

        ds.isDragging = true;
        ds.slotEl.classList.add('dragging-source');

        const ghost = document.createElement('div');
        ghost.id = 'drag-ghost';
        ghost.innerHTML = `
          <div class="slot-icon">${def.icon}</div>
          ${item.count > 1 ? `<span class="slot-count">${item.count}</span>` : ''}
        `;
        document.body.appendChild(ghost);
        ds.ghostEl = ghost;
      }

      if (ds.ghostEl) {
        ds.ghostEl.style.left = `${e.clientX}px`;
        ds.ghostEl.style.top = `${e.clientY}px`;
      }

      const under = document.elementFromPoint(e.clientX, e.clientY);
      const targetSlot = under ? under.closest('.slot[data-drag-container]') : null;

      if (ds.hoveredSlotEl && ds.hoveredSlotEl !== targetSlot) {
        ds.hoveredSlotEl.classList.remove('drag-over');
      }
      if (targetSlot && !(targetSlot.dataset.dragContainer === ds.container && Number(targetSlot.dataset.index) === ds.index)) {
        targetSlot.classList.add('drag-over');
        ds.hoveredSlotEl = targetSlot;
      } else {
        ds.hoveredSlotEl = null;
      }
    });

    const finishDrag = (e) => {
      const ds = this.dragState;
      if (!ds) return;

      if (ds.isDragging) {
        const under = document.elementFromPoint(e.clientX, e.clientY);
        const targetSlot = under ? under.closest('.slot[data-drag-container]') : null;

        if (targetSlot) {
          const dstContainer = targetSlot.dataset.dragContainer;
          const dstIndex = Number(targetSlot.dataset.index);
          const srcArr = this.getSlotArrayByContainer(ds.container);
          const dstArr = this.getSlotArrayByContainer(dstContainer);

          if (Player.transferSlot(srcArr, ds.index, dstArr, dstIndex)) {
            if (ds.container === 'inventory' && dstContainer === 'inventory' && this.selectedInventorySlot === ds.index) {
              this.selectedInventorySlot = dstIndex;
            }
            sound.pickup();
            this.renderHotbarUI();
            if (!this.inventoryModal.classList.contains('hidden')) {
              this.renderInventoryModal();
              this.renderCraftingUI();
            }
            if (!this.chestModal.classList.contains('hidden')) {
              this.renderChestModal();
            }
          }
        }

        this._suppressNextClick = true;
        setTimeout(() => {
          this._suppressNextClick = false;
        }, 0);
      }

      if (ds.slotEl) ds.slotEl.classList.remove('dragging-source');
      if (ds.hoveredSlotEl) ds.hoveredSlotEl.classList.remove('drag-over');
      if (ds.ghostEl) ds.ghostEl.remove();
      this.dragState = null;
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  // ===================================================
  // 焚き火・料理モーダル
  // ===================================================
  openCookingModal(campfire) {
    if (this.fishing.state !== 'idle') this.cancelFishing();
    this.activeCampfire = campfire;
    if (this.cookingModal) {
      this.cookingModal.classList.remove('hidden');
      this.renderCookingModal();
    }
  }

  closeCookingModal() {
    this.activeCampfire = null;
    this.cookingState.isCooking = false;
    const progWrap = document.getElementById('cooking-progress-wrap');
    if (progWrap) progWrap.classList.add('hidden');
    if (this.cookingModal) {
      this.cookingModal.classList.add('hidden');
    }
  }

  renderCookingModal() {
    const listEl = document.getElementById('cooking-recipe-list');
    const previewEl = document.getElementById('cooking-preview');
    if (!listEl || !previewEl) return;

    const cookingRecipes = RECIPES.filter(r => r.category === 'cooking' || r.requiresCampfire);
    listEl.innerHTML = '';

    if (!cookingRecipes.some(r => r.id === this.selectedCookingRecipeId) && cookingRecipes.length > 0) {
      this.selectedCookingRecipeId = cookingRecipes[0].id;
    }

    let selectedData = null;

    cookingRecipes.forEach(r => {
      const targetItem = ITEMS[r.result];
      if (!targetItem) return;

      const hasMats = this.player.hasIngredients(r.ingredients);
      const isSelected = r.id === this.selectedCookingRecipeId;
      if (isSelected) {
        selectedData = { recipe: r, targetItem, hasMats };
      }

      const ingHtml = r.ingredients.map(ing => {
        const item = ITEMS[ing.id];
        const has = this.countPlayerItem(ing.id);
        const ok = has >= ing.count;
        return `<span class="mat-chip ${ok ? 'ok' : 'lack'}">${item ? item.icon : ''} ${item ? item.name : ing.id} ${has}/${ing.count}</span>`;
      }).join('');

      const card = document.createElement('div');
      card.className = `craft-card ${hasMats ? 'can-craft' : 'cannot-craft'} ${isSelected ? 'selected-recipe' : ''}`;
      card.innerHTML = `
        <div class="craft-card-icon">${targetItem.icon}</div>
        <div class="craft-details">
          <div class="craft-name">
            <span>${targetItem.name}</span>
            <span style="font-size:10px; color:${hasMats ? '#34d399' : '#f87171'}; font-weight:700;">
              ${hasMats ? '🍳調理可' : '❌素材不足'}
            </span>
          </div>
          <div class="craft-mats">${ingHtml}</div>
        </div>
      `;

      card.addEventListener('click', () => {
        if (this.cookingState.isCooking) return;
        this.selectedCookingRecipeId = r.id;
        this.renderCookingModal();
      });

      listEl.appendChild(card);
    });

    if (!selectedData) {
      previewEl.innerHTML = '料理レシピが見つかりません';
      return;
    }

    const { recipe, targetItem, hasMats } = selectedData;
    const statChips = [];
    if (targetItem.hungerRestore) statChips.push(`<span class="cook-stat-chip">🍖 満腹 +${targetItem.hungerRestore}</span>`);
    if (targetItem.thirstRestore) statChips.push(`<span class="cook-stat-chip">💧 水分 +${targetItem.thirstRestore}</span>`);
    if (targetItem.healthRestore) statChips.push(`<span class="cook-stat-chip">❤️ HP +${targetItem.healthRestore}</span>`);
    if (targetItem.staminaRestore) statChips.push(`<span class="cook-stat-chip">⚡ スタミナ全快</span>`);
    if (targetItem.buffLabel) statChips.push(`<span class="cook-stat-chip" style="border-color:#38bdf8; color:#7dd3fc;">${targetItem.buffLabel} (${targetItem.buffDuration}s)</span>`);

    const matsHtml = recipe.ingredients.map(ing => {
      const item = ITEMS[ing.id];
      const has = this.countPlayerItem(ing.id);
      const ok = has >= ing.count;
      return `<span class="mat-chip ${ok ? 'ok' : 'lack'}">${item ? item.icon : ''} ${item ? item.name : ing.id}: <strong>${has}/${ing.count}</strong></span>`;
    }).join('');

    const canStart = hasMats && !this.cookingState.isCooking;
    previewEl.innerHTML = `
      <div class="preview-header">
        <span class="preview-icon">${targetItem.icon}</span>
        <div class="preview-title-col">
          <div class="preview-name">${targetItem.name}</div>
          <div class="preview-desc">${targetItem.description || ''}</div>
        </div>
      </div>
      <div class="cooking-stats-row">${statChips.join('')}</div>
      <div class="preview-mats-list">${matsHtml}</div>
      <button id="btn-start-cooking" class="btn-craft-action" ${canStart ? '' : 'disabled'}>
        ${this.cookingState.isCooking ? '🔥 調理中...' : '🔥 焚き火で料理する'}
      </button>
    `;

    const cookBtn = document.getElementById('btn-start-cooking');
    if (cookBtn && canStart) {
      cookBtn.addEventListener('click', () => this.startCooking(recipe, targetItem));
    }
  }

  startCooking(recipe, targetItem) {
    if (this.cookingState.isCooking) return;
    if (!this.player.hasIngredients(recipe.ingredients)) {
      this.showToast('食材が足りません');
      return;
    }

    this.player.consumeIngredients(recipe.ingredients);
    this.cookingState = {
      isCooking: true,
      elapsed: 0,
      duration: 1.0,
      recipe,
      targetItem
    };

    sound.cookSizzle();
    const progWrap = document.getElementById('cooking-progress-wrap');
    const progFill = document.getElementById('cooking-progress-fill');
    if (progWrap) progWrap.classList.remove('hidden');
    if (progFill) progFill.style.width = '0%';

    if (this.activeCampfire) {
      for (let i = 0; i < 8; i++) {
        this.entities.particles.push(new Particle(
          this.activeCampfire.x + (Math.random() - 0.5) * 14,
          this.activeCampfire.y,
          (Math.random() - 0.5) * 30,
          -30 - Math.random() * 40,
          '#fbbf24',
          0.7,
          3
        ));
      }
    }

    this.renderHotbarUI();
    this.renderCookingModal();
  }

  updateCooking(dt) {
    if (!this.cookingState.isCooking) return;
    this.cookingState.elapsed += dt;

    const ratio = Math.min(1, this.cookingState.elapsed / this.cookingState.duration);
    const progFill = document.getElementById('cooking-progress-fill');
    if (progFill) {
      progFill.style.width = `${ratio * 100}%`;
    }

    if (this.cookingState.elapsed >= this.cookingState.duration) {
      const { recipe, targetItem } = this.cookingState;
      this.cookingState.isCooking = false;

      const added = this.player.addItem(recipe.result, recipe.count || 1);
      if (added < (recipe.count || 1)) {
        this.entities.droppedItems.push(new DroppedItem(recipe.result, (recipe.count || 1) - added, this.player.x, this.player.y));
      }

      this.cookingStats.cookedCount++;
      sound.cookDone();
      this.showToast(`🍳 ${targetItem.name} が完成しました！`);

      const progWrap = document.getElementById('cooking-progress-wrap');
      if (progWrap) progWrap.classList.add('hidden');

      this.renderHotbarUI();
      if (this.cookingModal && !this.cookingModal.classList.contains('hidden')) {
        this.renderCookingModal();
      }
    }
  }

  // ===================================================
  // 釣りシステム
  // ===================================================
  findFishingTarget() {
    // 1. マウスで水辺を指している場合
    if (this.renderer3d.hasGroundIntersection) {
      const mx = this.input.mouseWorldX;
      const my = this.input.mouseWorldY;
      const dist = Math.hypot(mx - this.player.x, my - this.player.y);
      if (dist >= 24 && dist <= 230) {
        const mtx = Math.floor(mx / TILE_SIZE);
        const mty = Math.floor(my / TILE_SIZE);
        if (this.world.isWater(mtx, mty)) {
          return { x: mx, y: my };
        }
      }
    }

    // 2. プレイヤーの向いている方向前方を探索
    for (let d = 52; d <= 185; d += 24) {
      const sx = this.player.x + Math.cos(this.player.angle) * d;
      const sy = this.player.y + Math.sin(this.player.angle) * d;
      const tx = Math.floor(sx / TILE_SIZE);
      const ty = Math.floor(sy / TILE_SIZE);
      if (this.world.isWater(tx, ty)) {
        return { x: sx, y: sy };
      }
    }

    // 3. プレイヤー周囲3タイル以内の最も近い水タイルを検索
    const ptx = Math.floor(this.player.x / TILE_SIZE);
    const pty = Math.floor(this.player.y / TILE_SIZE);
    let best = null;
    let bestDist = Infinity;

    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const tx = ptx + dx;
        const ty = pty + dy;
        if (this.world.isWater(tx, ty)) {
          const cx = tx * TILE_SIZE + TILE_SIZE / 2;
          const cy = ty * TILE_SIZE + TILE_SIZE / 2;
          const dist = Math.hypot(cx - this.player.x, cy - this.player.y);
          if (dist <= 175 && dist < bestDist) {
            bestDist = dist;
            best = { x: cx, y: cy };
          }
        }
      }
    }
    return best;
  }

  handleFishingAction() {
    if (this.fishing.state === 'waiting') {
      this.cancelFishing('🎣 まだ魚が食いついていませんでした');
      return true;
    }

    if (this.fishing.state === 'biting') {
      this.finishFishingCatch();
      return true;
    }

    const target = this.findFishingTarget();
    if (!target) {
      this.showToast('🎣 水辺（海・浅瀬）の近くで釣り竿を使ってください');
      return false;
    }

    this.player.angle = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    this.fishing = {
      state: 'waiting',
      bobberX: target.x,
      bobberY: target.y,
      castOriginX: this.player.x,
      castOriginY: this.player.y,
      waitTimer: 2.0 + Math.random() * 3.2,
      biteWindow: 0,
      maxBiteWindow: 2.6,
      rippleTimer: 0
    };
    this.player.isFishing = true;

    sound.splash();
    for (let i = 0; i < 6; i++) {
      this.entities.particles.push(new Particle(
        target.x,
        target.y,
        (Math.random() - 0.5) * 60,
        -25 - Math.random() * 30,
        '#bae6fd',
        0.5,
        2.5
      ));
    }
    this.renderFishingHUD();
    return true;
  }

  finishFishingCatch() {
    const roll = Math.random();
    let caughtId = 'raw_fish';
    if (roll < 0.45) {
      caughtId = 'raw_fish';
    } else if (roll < 0.67) {
      caughtId = 'shrimp';
    } else if (roll < 0.85) {
      caughtId = 'seaweed';
    } else if (roll < 0.97) {
      caughtId = 'salmon';
    } else {
      caughtId = 'iron_ore';
    }

    const def = ITEMS[caughtId];
    const added = this.player.addItem(caughtId, 1);
    if (added <= 0) {
      this.entities.droppedItems.push(new DroppedItem(caughtId, 1, this.player.x, this.player.y));
    }

    this.player.reduceHeldItemDurability();
    this.fishingStats.caughtCount++;
    sound.fishCatch();

    for (let i = 0; i < 10; i++) {
      this.entities.particles.push(new Particle(
        this.fishing.bobberX,
        this.fishing.bobberY,
        (Math.random() - 0.5) * 90,
        -40 - Math.random() * 40,
        '#38bdf8',
        0.65,
        3
      ));
    }
    this.entities.popups.push(new PopupText(`🎣 ${def.icon} ${def.name}!`, this.player.x, this.player.y, '#38bdf8'));
    this.showToast(`🎣 ${def.icon} ${def.name} を釣り上げました！`);

    this.fishing.state = 'idle';
    this.player.isFishing = false;
    this.renderFishingHUD();
    this.renderHotbarUI();
  }

  cancelFishing(reason = '') {
    this.fishing.state = 'idle';
    this.player.isFishing = false;
    this.renderFishingHUD();
    if (reason) {
      this.showToast(reason);
    }
  }

  updateFishing(dt) {
    if (this.fishing.state === 'idle') {
      this.player.isFishing = false;
      return;
    }

    const held = this.player.getHeldItem();
    const heldDef = held ? ITEMS[held.id] : null;
    if (!heldDef || heldDef.toolType !== 'fishing_rod') {
      this.cancelFishing('🎣 釣り竿を外したため釣りを中断しました');
      return;
    }

    const movedDist = Math.hypot(this.player.x - this.fishing.castOriginX, this.player.y - this.fishing.castOriginY);
    if (movedDist > 42) {
      this.cancelFishing('🎣 移動したため釣りを中断しました');
      return;
    }

    this.player.isFishing = true;

    if (this.fishing.state === 'waiting') {
      const fishWeather = this.world.getEffectiveWeather ? this.world.getEffectiveWeather(this.player.x, this.player.y) : this.world.weather;
      const weatherFishMult = (fishWeather === 'rain' || fishWeather === 'storm') ? 1.35 : 1.0;
      this.fishing.waitTimer -= dt * weatherFishMult;
      this.fishing.rippleTimer += dt;
      if (this.fishing.rippleTimer >= 0.7) {
        this.fishing.rippleTimer = 0;
        this.entities.particles.push(new Particle(
          this.fishing.bobberX + (Math.random() - 0.5) * 10,
          this.fishing.bobberY + (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 18,
          -10,
          '#e0f2fe',
          0.45,
          2
        ));
      }

      if (this.fishing.waitTimer <= 0) {
        this.fishing.state = 'biting';
        this.fishing.biteWindow = this.fishing.maxBiteWindow;
        sound.fishBite();
        this.entities.popups.push(new PopupText('❗ ヒット!', this.fishing.bobberX, this.fishing.bobberY, '#facc15'));
        for (let i = 0; i < 8; i++) {
          this.entities.particles.push(new Particle(
            this.fishing.bobberX,
            this.fishing.bobberY,
            (Math.random() - 0.5) * 75,
            -35 - Math.random() * 25,
            '#bae6fd',
            0.55,
            3
          ));
        }
        this.renderFishingHUD();
      }
    } else if (this.fishing.state === 'biting') {
      this.fishing.biteWindow -= dt;
      if (this.fishingTimerFill) {
        const pct = Math.max(0, (this.fishing.biteWindow / this.fishing.maxBiteWindow) * 100);
        this.fishingTimerFill.style.width = `${pct}%`;
      }
      if (this.fishing.biteWindow <= 0) {
        this.cancelFishing('🐟 魚に逃げられてしまった…');
      }
    }
  }

  renderFishingHUD() {
    if (!this.fishingHud) return;
    if (this.fishing.state === 'idle') {
      this.fishingHud.classList.add('hidden');
      this.fishingHud.classList.remove('biting');
      if (this.fishingTimerTrack) this.fishingTimerTrack.classList.add('hidden');
      return;
    }

    this.fishingHud.classList.remove('hidden');
    if (this.fishing.state === 'waiting') {
      this.fishingHud.classList.remove('biting');
      if (this.fishingStatusText) this.fishingStatusText.textContent = '🎣 魚を待っています…（もう一度押すと中断）';
      if (this.fishingTimerTrack) this.fishingTimerTrack.classList.add('hidden');
    } else if (this.fishing.state === 'biting') {
      this.fishingHud.classList.add('biting');
      if (this.fishingStatusText) this.fishingStatusText.textContent = '🐟 ヒット！ クリック / Space / タップで釣り上げろ！';
      if (this.fishingTimerTrack) this.fishingTimerTrack.classList.remove('hidden');
      if (this.fishingTimerFill) this.fishingTimerFill.style.width = '100%';
    }
  }

  useBed(bed) {
    if (this.isSleeping) return;
    if (this.fishing.state !== 'idle') this.cancelFishing();

    this.player.spawnPoint = { x: bed.x, y: bed.y };

    const isNightOrEvening = this.world.timeOfDay >= 18.0 || this.world.timeOfDay < 6.0;
    if (!isNightOrEvening) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 15);
      this.player.stamina = this.player.maxStamina;
      sound.sleep();
      this.entities.popups.push(new PopupText('🛏️ リスポーン地点を設定!', bed.x, bed.y - 12, '#93c5fd'));
      this.showToast('🛏️ リスポーン地点を設定し、少し休息しました（夜は18:00以降に朝まで眠れます）');
      return;
    }

    const nearbyEnemy = this.entities.enemies.some(e => e.hp > 0 && Math.hypot(e.x - this.player.x, e.y - this.player.y) < 110);
    if (nearbyEnemy) {
      this.showToast('⚠️ 近くに危険な敵がいるため眠れません！');
      return;
    }

    this.isSleeping = true;
    sound.sleep();

    if (this.sleepOverlay) {
      this.sleepOverlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        this.sleepOverlay.classList.add('active');
      });
    }

    setTimeout(() => {
      if (this.world.timeOfDay >= 18.0) {
        this.world.dayCount += 1;
      }
      this.world.timeOfDay = 6.5;
      this.lastAnnouncedPhase = 'morning';
      this.lastAnnouncedKey = `${this.world.dayCount}_morning`;

      this.player.hp = this.player.maxHp;
      this.player.stamina = this.player.maxStamina;
      this.player.hunger = Math.max(15, this.player.hunger - 12);
      this.player.thirst = Math.max(15, this.player.thirst - 15);

      for (const b of this.entities.buildings) {
        if (b.type === 'farmland' && b.cropId && b.growth < 1.0) {
          const boost = (b.watered ? 2.5 : 1.0) * (15.0 / 42.0);
          b.growth = Math.min(1.0, b.growth + boost);
          b.stage = b.growth >= 1.0 ? 3 : (b.growth >= 0.66 ? 2 : (b.growth >= 0.33 ? 1 : 0));
        }
      }

      this.entities.enemies = [];
      if (this.world.setWeather && this.world.pickNextWeather) {
        this.world.setWeather(this.world.pickNextWeather(false));
      }
      this.saveGame(true);
      this.updateHUD();

      setTimeout(() => {
        if (this.sleepOverlay) {
          this.sleepOverlay.classList.remove('active');
          setTimeout(() => this.sleepOverlay.classList.add('hidden'), 450);
        }
        this.isSleeping = false;
        this.showToast(`☀️ Day ${this.world.dayCount} の朝を迎えました！（HP全快・リスポーン設定・オートセーブ）`);
      }, 350);
    }, 450);
  }

  handleFarmlandTrampled(farm, attacker, lostCrop) {
    sound.trample();
    for (let i = 0; i < 8; i++) {
      this.entities.particles.push(new Particle(
        farm.x + (Math.random() - 0.5) * 26,
        farm.y + (Math.random() - 0.5) * 26,
        (Math.random() - 0.5) * 55,
        -25 - Math.random() * 25,
        i % 2 === 0 ? '#854d0e' : '#65a30d',
        0.7,
        3
      ));
    }
    const label = attacker && attacker.type === 'zombie' ? '💥 荒らされた!' : '🌾 食われた!';
    this.entities.popups.push(new PopupText(label, farm.x, farm.y - 12, '#f87171'));

    const now = performance.now();
    if (now - this.lastTrampleAlertTime > 4000) {
      this.lastTrampleAlertTime = now;
      if (attacker && attacker.type === 'zombie') {
        this.showToast('⚠️ ゾンビが畑を踏み荒らしています！柵で囲って守りましょう');
      } else {
        const cropName = lostCrop && ITEMS[lostCrop] ? ITEMS[lostCrop].name : '作物';
        this.showToast(`⚠️ 野生動物が畑の${cropName}を食べました！柵で囲って守りましょう`);
      }
    }
  }

  hasAnySaveData() {
    try {
      return !!(localStorage.getItem(this.SAVE_KEY) || localStorage.getItem(this.AUTOSAVE_KEY));
    } catch {
      return false;
    }
  }

  readSaveMetadata(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.world || !data.player) return null;
      return data;
    } catch {
      return null;
    }
  }

  formatSaveSummary(data) {
    if (!data) return 'セーブデータはありません';
    const d = new Date(data.savedAt || Date.now());
    const dateStr = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const hours = Math.floor(data.world.timeOfDay || 0);
    const mins = Math.floor(((data.world.timeOfDay || 0) - hours) * 60);
    const timeStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    const hp = Math.ceil(data.player.hp ?? 100);
    const bCount = Array.isArray(data.buildings) ? data.buildings.length : 0;
    return `Day ${data.world.dayCount || 1} (${timeStr}) • ❤️ HP ${hp} • 🏠 建築 ${bCount}件 • 保存日時: ${dateStr}`;
  }

  openSaveModal() {
    if (this.fishing.state !== 'idle') this.cancelFishing();
    const confirmBox = document.getElementById('new-game-confirm');
    if (confirmBox) confirmBox.classList.add('hidden');
    if (this.saveModal) {
      this.saveModal.classList.remove('hidden');
      this.renderSaveModal();
    }
  }

  closeSaveModal() {
    if (this.saveModal) {
      this.saveModal.classList.add('hidden');
    }
  }

  renderSaveModal() {
    const manualData = this.readSaveMetadata(this.SAVE_KEY);
    const autoData = this.readSaveMetadata(this.AUTOSAVE_KEY);

    const manualInfo = document.getElementById('manual-save-info');
    const autoInfo = document.getElementById('auto-save-info');
    const btnLoadManual = document.getElementById('btn-load-manual');
    const btnDeleteManual = document.getElementById('btn-delete-manual');
    const btnLoadAuto = document.getElementById('btn-load-auto');

    if (manualInfo) manualInfo.textContent = this.formatSaveSummary(manualData);
    if (autoInfo) autoInfo.textContent = this.formatSaveSummary(autoData);
    if (btnLoadManual) btnLoadManual.disabled = !manualData;
    if (btnDeleteManual) btnDeleteManual.disabled = !manualData;
    if (btnLoadAuto) btnLoadAuto.disabled = !autoData;
  }

  serializeGameState() {
    return {
      version: 1,
      savedAt: Date.now(),
      world: {
        width: this.world.width,
        height: this.world.height,
        tiles: Array.from(this.world.tiles),
        resources: (this.world.resources || []).map(r => ({ ...r })),
        timeOfDay: this.world.timeOfDay,
        dayCount: this.world.dayCount,
        windTime: this.world.windTime,
        weather: this.world.weather,
        weatherTimer: this.world.weatherTimer
      },
      player: {
        x: this.player.x,
        y: this.player.y,
        spawnPoint: this.player.spawnPoint ? { ...this.player.spawnPoint } : { x: this.player.x, y: this.player.y },
        hp: this.player.hp,
        hunger: this.player.hunger,
        thirst: this.player.thirst,
        stamina: this.player.stamina,
        isDead: this.player.isDead,
        deathReason: this.player.deathReason,
        selectedSlot: this.player.selectedSlot,
        angle: this.player.angle,
        facing: this.player.facing,
        buffs: { ...this.player.buffs },
        inventory: this.player.inventory.map(s => (s ? { ...s } : null))
      },
      buildings: this.entities.buildings.map(b => ({
        type: b.type,
        x: b.x,
        y: b.y,
        rotation: b.rotation || 0,
        hp: b.hp,
        maxHp: b.maxHp,
        isOpen: !!b.isOpen,
        chestItems: b.chestItems ? b.chestItems.map(s => (s ? { ...s } : null)) : null,
        cropId: b.cropId || null,
        growth: b.growth || 0,
        stage: b.stage || 0,
        watered: !!b.watered,
        waterTimer: b.waterTimer || 0,
        trampledTimer: b.trampledTimer || 0
      })),
      animals: this.entities.animals.map(a => ({
        type: a.type,
        x: a.x,
        y: a.y,
        hp: a.hp,
        maxHp: a.maxHp,
        angle: a.angle,
        facing: a.facing
      })),
      enemies: this.entities.enemies.map(e => ({
        type: e.type,
        x: e.x,
        y: e.y,
        hp: e.hp,
        maxHp: e.maxHp,
        angle: e.angle,
        facing: e.facing
      })),
      droppedItems: this.entities.droppedItems.map(d => ({
        itemId: d.itemId,
        count: d.count,
        x: d.x,
        y: d.y
      })),
      progress: {
        currentQuestIdx: this.currentQuestIdx,
        cookingStats: { ...this.cookingStats },
        fishingStats: { ...this.fishingStats }
      }
    };
  }

  saveGame(isAuto = false) {
    try {
      const payload = JSON.stringify(this.serializeGameState());
      localStorage.setItem(isAuto ? this.AUTOSAVE_KEY : this.SAVE_KEY, payload);
      if (!isAuto) {
        sound.questComplete();
        this.showToast('💾 ゲームをセーブしました！');
      }
      if (this.saveModal && !this.saveModal.classList.contains('hidden')) {
        this.renderSaveModal();
      }
      return true;
    } catch (err) {
      if (!isAuto) {
        this.showToast('⚠️ セーブデータの保存に失敗しました');
      }
      return false;
    }
  }

  loadGame(storageKey) {
    const data = this.readSaveMetadata(storageKey);
    if (!data) {
      this.showToast('⚠️ 読み込めるセーブデータが見つかりません');
      return;
    }

    if (this.fishing.state !== 'idle') this.cancelFishing();
    this.toggleInventory(false);
    this.closeChest();
    this.closeCookingModal();
    this.closeSaveModal();
    if (this.gameoverModal) this.gameoverModal.classList.add('hidden');

    this.renderer3d.clearAllEntityMeshes();

    this.world.width = data.world.width || this.world.width;
    this.world.height = data.world.height || this.world.height;
    this.world.tiles = new Uint8Array(data.world.tiles);
    this.world.resources = (data.world.resources || []).map(r => ({ ...r }));
    this.world.timeOfDay = typeof data.world.timeOfDay === 'number' ? data.world.timeOfDay : 8.5;
    this.world.dayCount = data.world.dayCount || 1;
    this.world.windTime = data.world.windTime || 0;
    if (data.world.weather && this.world.setWeather) {
      this.world.setWeather(data.world.weather, data.world.weatherTimer);
    }
    this.lastAnnouncedWeather = this.world.getEffectiveWeather ? this.world.getEffectiveWeather(pData.x, pData.y) : this.world.weather;
    this.world.preRenderMinimap();
    this.renderer3d.rebuildIsland(this.world);

    const pData = data.player;
    this.player = new Player(pData.x, pData.y);
    this.player.spawnPoint = pData.spawnPoint ? { ...pData.spawnPoint } : { x: pData.x, y: pData.y };
    this.player.hp = pData.hp ?? 100;
    this.player.hunger = pData.hunger ?? 100;
    this.player.thirst = pData.thirst ?? 100;
    this.player.stamina = pData.stamina ?? 100;
    this.player.isDead = !!pData.isDead;
    this.player.deathReason = pData.deathReason || '';
    this.player.selectedSlot = pData.selectedSlot || 0;
    this.player.angle = pData.angle || 0;
    this.player.facing = pData.facing || 1;
    this.player.buffs = pData.buffs ? { ...this.player.buffs } : { staminaSave: 0, regen: 0, attackBoost: 0 };
    if (Array.isArray(pData.inventory)) {
      for (let i = 0; i < this.player.inventory.length; i++) {
        this.player.inventory[i] = pData.inventory[i] ? { ...pData.inventory[i] } : null;
      }
    }

    this.entities.buildings = (data.buildings || []).map(bd => {
      const b = new Building(bd.type, bd.x, bd.y, bd.rotation || 0);
      b.hp = bd.hp ?? b.hp;
      b.maxHp = bd.maxHp ?? b.maxHp;
      b.isOpen = !!bd.isOpen;
      if (bd.type === 'chest' && Array.isArray(bd.chestItems)) {
        b.chestItems = bd.chestItems.map(s => (s ? { ...s } : null));
      }
      if (bd.type === 'farmland') {
        b.cropId = bd.cropId || null;
        b.growth = bd.growth || 0;
        b.stage = bd.stage || 0;
        b.watered = !!bd.watered;
        b.waterTimer = bd.waterTimer || 0;
        b.trampledTimer = bd.trampledTimer || 0;
      }
      return b;
    });

    this.entities.animals = (data.animals || []).map(ad => {
      const a = new Animal(ad.type, ad.x, ad.y);
      a.hp = ad.hp ?? a.hp;
      a.maxHp = ad.maxHp ?? a.maxHp;
      a.angle = ad.angle ?? a.angle;
      a.facing = ad.facing ?? a.facing;
      return a;
    });

    this.entities.enemies = (data.enemies || []).map(ed => {
      const e = new Enemy(ed.type, ed.x, ed.y);
      e.hp = ed.hp ?? e.hp;
      e.maxHp = ed.maxHp ?? e.maxHp;
      e.angle = ed.angle ?? e.angle;
      e.facing = ed.facing ?? e.facing;
      return e;
    });

    this.entities.droppedItems = (data.droppedItems || []).map(dd => {
      const d = new DroppedItem(dd.itemId, dd.count, dd.x, dd.y);
      d.x = dd.x;
      d.y = dd.y;
      d.baseY = dd.y;
      return d;
    });

    this.entities.particles = [];
    this.entities.popups = [];

    if (data.progress) {
      this.currentQuestIdx = data.progress.currentQuestIdx || 0;
      this.cookingStats = data.progress.cookingStats ? { ...data.progress.cookingStats } : { cookedCount: 0 };
      this.fishingStats = data.progress.fishingStats ? { ...data.progress.fishingStats } : { caughtCount: 0 };
    }

    this.lastAnnouncedKey = null;
    this.lastAnnouncedPhase = null;
    this.autoSaveTimer = 0;

    sound.pickup();
    this.renderHotbarUI();
    this.updateHUD();
    this.showToast('📂 セーブデータをロードしました！');
  }

  deleteSave(storageKey) {
    try {
      localStorage.removeItem(storageKey);
      this.renderSaveModal();
      this.showToast('🗑️ セーブデータを削除しました');
    } catch {
      this.showToast('⚠️ 削除に失敗しました');
    }
  }

  startNewGame() {
    if (this.fishing.state !== 'idle') this.cancelFishing();
    this.toggleInventory(false);
    this.closeChest();
    this.closeCookingModal();
    this.closeSaveModal();
    if (this.gameoverModal) this.gameoverModal.classList.add('hidden');

    this.renderer3d.clearAllEntityMeshes();

    this.world = new World();
    this.world.generate();
    this.renderer3d.rebuildIsland(this.world);

    const spawn = this.findSafeSpawnPoint();
    this.player = new Player(spawn.x, spawn.y);

    this.entities.buildings = [];
    this.entities.animals = [];
    this.entities.enemies = [];
    this.entities.droppedItems = [];
    this.entities.particles = [];
    this.entities.popups = [];

    for (let i = 0; i < 34; i++) {
      this.spawnAnimal();
    }

    this.currentQuestIdx = 0;
    this.cookingStats = { cookedCount: 0 };
    this.fishingStats = { caughtCount: 0 };
    this.lastAnnouncedKey = null;
    this.lastAnnouncedPhase = null;
    this.lastAnnouncedWeather = this.world.getEffectiveWeather
      ? this.world.getEffectiveWeather(this.player.x, this.player.y)
      : (this.world.weather || 'clear');
    this.rainWaterTimer = 0;
    this.enemySpawnTimer = 0;
    this.animalSpawnTimer = 0;
    this.autoSaveTimer = 0;

    this.renderHotbarUI();
    this.updateHUD();
    this.showToast('🏝️ 新しい島でサバイバルを開始しました！');
  }

  respawn() {
    this.player.hp = 100;
    this.player.hunger = 100;
    this.player.thirst = 100;
    this.player.stamina = 100;
    this.player.isDead = false;
    if (this.player.spawnPoint && this.world.isWalkable(this.player.spawnPoint.x, this.player.spawnPoint.y)) {
      this.player.x = this.player.spawnPoint.x;
      this.player.y = this.player.spawnPoint.y;
    }
    this.gameoverModal.classList.add('hidden');
    this.showToast('新たな命で島に目覚めました！');
  }

  // 二人称（カメラ視点）相対の移動方向計算（PCキーボード & スマホジョイスティック両対応）
  calculateCameraRelativeMovement() {
    let inputFwd = 0;  // W (+1), S (-1)
    let inputRight = 0; // D (+1), A (-1)

    if (this.input.keys['KeyW'] || this.input.keys['ArrowUp']) inputFwd += 1;
    if (this.input.keys['KeyS'] || this.input.keys['ArrowDown']) inputFwd -= 1;
    if (this.input.keys['KeyD'] || this.input.keys['ArrowRight']) inputRight += 1;
    if (this.input.keys['KeyA'] || this.input.keys['ArrowLeft']) inputRight -= 1;

    // タッチジョイスティック入力の取得
    const touchMove = this.touchControls ? this.touchControls.getMovement() : { dx: 0, dy: 0, isRunning: false };
    this.input.isTouchActive = this.touchControls && this.touchControls.joystickActive;
    this.input.isSprinting = touchMove.isRunning;

    const hasKeyInput = (inputFwd !== 0 || inputRight !== 0);
    const hasTouchInput = (touchMove.dx !== 0 || touchMove.dy !== 0);

    if (!hasKeyInput && !hasTouchInput) {
      this.input.moveDx = 0;
      this.input.moveDy = 0;
      return;
    }

    // カメラのワールド方向ベクトル（XZ平面）
    const cam = this.renderer3d.camera;
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    fwd.y = 0;
    fwd.normalize();

    // 右ベクトル
    const right = new THREE.Vector3();
    right.crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();

    // 合成ベクトル (3Dワールド空間)
    const move = new THREE.Vector3();

    if (hasKeyInput) {
      move.addScaledVector(fwd, inputFwd);
      move.addScaledVector(right, inputRight);
    }
    if (hasTouchInput) {
      // ジョイスティック: 上倒し(-dy)で前進(fwd)、右倒し(+dx)で右移動(right)
      move.addScaledVector(fwd, -touchMove.dy);
      move.addScaledVector(right, touchMove.dx);
    }

    move.normalize();

    // 2Dゲーム空間 (x, y) へのマッピング: 3D X -> 2D X, 3D Z -> 2D Y
    this.input.moveDx = move.x;
    this.input.moveDy = move.z;
  }

  isNearWater() {
    const tx = Math.floor(this.player.x / 52);
    const ty = Math.floor(this.player.y / 52);
    if (this.world.isWater(tx, ty)) return true;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (this.world.isWater(tx + dx, ty + dy)) return true;
      }
    }
    return false;
  }

  // スマホ・タッチ用アクション実行
  triggerAction(type) {
    sound.init();
    if (this.player.isDead) return;

    if (type === 'attack') {
      // 照準がない場合でも、プレイヤーの前方をターゲットに設定
      if (!this.renderer3d.hasGroundIntersection) {
        const dist = 75;
        this.input.mouseWorldX = this.player.x + Math.cos(this.player.angle) * dist;
        this.input.mouseWorldY = this.player.y + Math.sin(this.player.angle) * dist;
      }
      this.handleLeftClick();
    } else if (type === 'use') {
      // アイテム使用または3D建築設置
      if (!this.renderer3d.hasGroundIntersection) {
        const dist = 85;
        this.input.mouseWorldX = this.player.x + Math.cos(this.player.angle) * dist;
        this.input.mouseWorldY = this.player.y + Math.sin(this.player.angle) * dist;
      }
      this.handleRightClickAction();
    } else if (type === 'interact') {
      if (this.fishing.state !== 'idle') {
        this.handleFishingAction();
        return;
      }

      // ドア・チェスト・焚き火の開閉または水分補給
      let interacted = false;

      // 近くのドア・チェスト・焚き火・ベッドを検索
      for (let i = 0; i < this.entities.buildings.length; i++) {
        const b = this.entities.buildings[i];
        const dist = Math.hypot(this.player.x - b.x, this.player.y - b.y);
        if (dist < 115) {
          if (b.type === 'door') {
            b.isOpen = !b.isOpen;
            sound.build();
            this.showToast(b.isOpen ? 'ドアを開けました' : 'ドアを閉めました');
            interacted = true;
            break;
          } else if (b.type === 'chest') {
            this.openChest(b);
            interacted = true;
            break;
          } else if (b.type === 'campfire') {
            this.openCookingModal(b);
            interacted = true;
            break;
          } else if (b.type === 'bed') {
            this.useBed(b);
            interacted = true;
            break;
          }
        }
      }

      if (!interacted) {
        // 水分補給を試みる
        if (this.isNearWater()) {
          const held = this.player.getHeldItem();
          const heldDef = held ? ITEMS[held.id] : null;
          if (heldDef && heldDef.toolType === 'water_canteen') {
            held.durability = heldDef.maxDurability;
            sound.drink();
            this.showToast('💧 水筒を満たしました');
          } else {
            if (this.player.thirst < this.player.maxThirst) {
              this.player.thirst = Math.min(this.player.maxThirst, this.player.thirst + 25);
              sound.drink();
              this.showToast('💧 水を飲んで喉を潤しました');
            } else {
              this.showToast('喉は渇いていません');
            }
          }
        } else {
          this.showToast('周囲に水場や操作可能な設備がありません');
        }
      }
    }
  }

  update(dt) {
    if (this.player.isDead) {
      if (this.gameoverModal.classList.contains('hidden')) {
        this.gameoverModal.classList.remove('hidden');
        document.getElementById('gameover-reason').textContent = this.player.deathReason;
        document.getElementById('survival-record').textContent = `生存日数: ${this.world.dayCount}日`;
      }
      return;
    }

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 15);
    }

    // 二人称カメラ相対の移動ベクトルを算出
    this.calculateCameraRelativeMovement();

    this.world.update(dt);

    // 天候効果（雷鳴・雨による自動水やり・水分/砂嵐影響・天気変化通知）
    const effWeather = this.world.getEffectiveWeather
      ? this.world.getEffectiveWeather(this.player.x, this.player.y)
      : (this.world.weather || 'clear');

    if (this.world._justFlashedLightning) {
      this.world._justFlashedLightning = false;
      if (effWeather === 'storm') {
        sound.thunder();
        this.triggerScreenShake(2.5);
      }
    }

    if (this.world.weather === 'rain' || this.world.weather === 'storm') {
      this.rainWaterTimer += dt;
      if (this.rainWaterTimer >= 2.0) {
        this.rainWaterTimer = 0;
        for (let i = 0; i < this.entities.buildings.length; i++) {
          const b = this.entities.buildings[i];
          if (b.type === 'farmland') {
            const bBiome = this.world.getBiomeAtWorld ? this.world.getBiomeAtWorld(b.x, b.y) : null;
            if (!bBiome || bBiome.id !== BIOMES.DESERT) {
              b.watered = true;
              b.waterTimer = Math.max(b.waterTimer || 0, 45);
            }
          }
        }
      }
    }

    if (effWeather === 'rain' || effWeather === 'storm') {
      this.player.thirst = Math.min(this.player.maxThirst, this.player.thirst + 1.0 * dt);
    } else if (effWeather === 'sandstorm') {
      this.player.thirst = Math.max(0, this.player.thirst - 0.5 * dt);
    }

    if (this.lastAnnouncedWeather !== effWeather) {
      this.lastAnnouncedWeather = effWeather;
      const wNotices = {
        clear: '☀️ 空が晴れ渡りました',
        cloudy: '☁️ 雲が広がってきました',
        rain: '🌧️ 雨が降り始めました（畑が自動で潤います）',
        storm: '⛈️ 激しい雷雨になりました！落雷にご注意ください',
        snow: '❄️ 雪が降り始めました',
        fog: '🌫️ 深い霧が立ち込めています',
        sandstorm: '🌪️ 砂漠で砂嵐が発生しました！水分消費にご注意ください'
      };
      if (wNotices[effWeather]) {
        this.showToast(wNotices[effWeather]);
      }
    }

    this.player.update(dt, this.input, this.world, this.entities.buildings);
    this.updateCooking(dt);
    this.updateFishing(dt);

    // ドロップアイテム処理
    for (let i = this.entities.droppedItems.length - 1; i >= 0; i--) {
      const item = this.entities.droppedItems[i];
      item.update(dt, this.player.x, this.player.y);

      if (Math.hypot(this.player.x - item.x, this.player.y - item.y) < 28 && item.pickupDelay <= 0) {
        const added = this.player.addItem(item.itemId, item.count);
        if (added > 0) {
          sound.pickup();
          const def = ITEMS[item.itemId];
          this.entities.popups.push(new PopupText(`+${item.count} ${def ? def.name : item.itemId}`, this.player.x, this.player.y, '#81c784'));
          this.entities.droppedItems.splice(i, 1);
          this.renderHotbarUI();
        }
      }
    }

    // 建築物の更新
    for (let i = this.entities.buildings.length - 1; i >= 0; i--) {
      const b = this.entities.buildings[i];
      b.update(dt, this.entities.particles);
      if (b.hp <= 0) {
        sound.breakResource();
        this.triggerScreenShake(5);
        this.entities.buildings.splice(i, 1);
      }
    }

    // 動物の更新（畑の荒らし・柵の衝突判定含む）
    const trampleCallbacks = {
      onFarmlandTrampled: (farm, attacker, lostCrop) => this.handleFarmlandTrampled(farm, attacker, lostCrop)
    };
    for (let i = 0; i < this.entities.animals.length; i++) {
      this.entities.animals[i].update(dt, this.player.x, this.player.y, this.world, this.entities.buildings, trampleCallbacks);
    }

    // 敵モンスターの更新（ゾンビの畑荒らし・柵の衝突判定含む）
    for (let i = this.entities.enemies.length - 1; i >= 0; i--) {
      this.entities.enemies[i].update(dt, this.player, this.entities.buildings, this.world, trampleCallbacks);
    }

    // パーティクル＆ポップアップ
    for (let i = this.entities.particles.length - 1; i >= 0; i--) {
      this.entities.particles[i].update(dt);
      if (this.entities.particles[i].life <= 0) this.entities.particles.splice(i, 1);
    }
    for (let i = this.entities.popups.length - 1; i >= 0; i--) {
      this.entities.popups[i].update(dt);
      if (this.entities.popups[i].life <= 0) this.entities.popups.splice(i, 1);
    }

    // スポナー
    this.enemySpawnTimer += dt;
    const isNightTime = this.world.isNight();
    const maxEnemies = isNightTime ? 8 : 2;
    const spawnThreshold = isNightTime ? 3.5 : 12.0;
    if (this.entities.enemies.length < maxEnemies && this.enemySpawnTimer > spawnThreshold) {
      this.spawnEnemy();
      this.enemySpawnTimer = 0;
    }

    this.animalSpawnTimer += dt;
    if (!this.world.isNight() && this.entities.animals.length < 38 && this.animalSpawnTimer > 7.0) {
      this.spawnAnimal();
      this.animalSpawnTimer = 0;
    }

    // オートセーブ（60秒ごと）
    this.autoSaveTimer += dt;
    if (this.autoSaveTimer >= 60) {
      this.autoSaveTimer = 0;
      this.saveGame(true);
    }

    // クエスト進行度チェック
    const currentQuest = this.quests[this.currentQuestIdx];
    if (currentQuest && currentQuest.check()) {
      sound.questComplete();
      this.showToast(`🎯 目標達成: ${currentQuest.text}`);
      this.currentQuestIdx++;
    }

    // HUD更新のスロットリング
    this.hudUpdateTimer += dt;
    if (this.hudUpdateTimer >= 0.1) {
      this.updateHUD();
      this.hudUpdateTimer = 0;
    }
  }

  updateHUD() {
    this.healthBar.style.width = `${(this.player.hp / this.player.maxHp) * 100}%`;
    this.healthText.textContent = `${Math.ceil(this.player.hp)}`;

    this.hungerBar.style.width = `${(this.player.hunger / this.player.maxHunger) * 100}%`;
    this.hungerText.textContent = `${Math.ceil(this.player.hunger)}`;

    this.thirstBar.style.width = `${(this.player.thirst / this.player.maxThirst) * 100}%`;
    this.thirstText.textContent = `${Math.ceil(this.player.thirst)}`;

    this.staminaBar.style.width = `${(this.player.stamina / this.player.maxStamina) * 100}%`;
    this.staminaText.textContent = `${Math.ceil(this.player.stamina)}`;

    // 料理バフ表示更新
    if (this.buffBar) {
      const buffs = [];
      if (this.player.buffs.staminaSave > 0) {
        buffs.push(`<span class="buff-pill">⚡ スタミナ節約 ${Math.ceil(this.player.buffs.staminaSave)}s</span>`);
      }
      if (this.player.buffs.regen > 0) {
        buffs.push(`<span class="buff-pill">💚 体力自然回復 ${Math.ceil(this.player.buffs.regen)}s</span>`);
      }
      if (this.player.buffs.attackBoost > 0) {
        buffs.push(`<span class="buff-pill">⚔️ 攻撃力UP ${Math.ceil(this.player.buffs.attackBoost)}s</span>`);
      }
      this.buffBar.innerHTML = buffs.join('');
    }

    this.dayCounter.textContent = `Day ${this.world.dayCount}`;
    this.clockDisplay.textContent = this.world.getTimeFormatted();

    // 時間帯の詳細情報（アイコン・時間帯名称・スタイル）
    const phaseInfo = this.world.getTimePhaseInfo ? this.world.getTimePhaseInfo() : {
      id: this.world.isNight() ? 'night' : 'noon',
      name: this.world.isNight() ? '夜' : '昼',
      icon: this.world.isNight() ? '🌙' : '☀️'
    };

    this.sunMoonIcon.textContent = phaseInfo.icon;
    if (this.timePhaseBadge) {
      this.timePhaseBadge.textContent = phaseInfo.name;
    }
    if (this.timeDisplay && this.currentTimePhaseId !== phaseInfo.id) {
      this.timeDisplay.className = `hud-pill phase-${phaseInfo.id}`;
      this.currentTimePhaseId = phaseInfo.id;
    }

    // 朝・夕暮れ・夜の移り変わり通知
    this.checkTimePhaseAnnouncements(phaseInfo);

    const q = this.quests[this.currentQuestIdx];
    this.questText.textContent = q ? q.text : '全目標クリア！自由な開拓を楽しもう！';

    if (this.biomeIcon && this.biomeName && this.world.getBiomeAtWorld) {
      const biomeInfo = this.world.getBiomeAtWorld(this.player.x, this.player.y);
      this.biomeIcon.textContent = biomeInfo.icon;
      this.biomeName.textContent = biomeInfo.name;
    }

    if (this.weatherIcon && this.weatherName && this.world.getWeatherInfo) {
      const wInfo = this.world.getWeatherInfo(this.player.x, this.player.y);
      this.weatherIcon.textContent = wInfo.icon;
      this.weatherName.textContent = wInfo.name;
      if (this.weatherDisplay && this.currentWeatherHudId !== wInfo.id) {
        this.weatherDisplay.className = `hud-pill weather-${wInfo.id}`;
        this.currentWeatherHudId = wInfo.id;
      }
    }

    // ミニマップ描画
    this.world.renderMinimap(this.minimapCanvas, this.player.x, this.player.y);
  }

  // 時間の移り変わり（朝・夕暮れ・夜）をプレイヤーに知らせる通知
  checkTimePhaseAnnouncements(phaseInfo) {
    const currentDay = this.world.dayCount;
    const currentPhase = phaseInfo.id;
    const announceKey = `${currentDay}_${currentPhase}`;
    if (this.lastAnnouncedKey === announceKey) return;

    if (currentPhase === 'dawn' || currentPhase === 'morning') {
      if (this.lastAnnouncedPhase !== 'morning' && this.lastAnnouncedPhase !== 'dawn') {
        this.lastAnnouncedKey = announceKey;
        this.lastAnnouncedPhase = 'morning';
        this.showToast(`🌅 朝が訪れました（Day ${currentDay}）`);
      }
    } else if (currentPhase === 'sunset') {
      if (this.lastAnnouncedPhase !== 'sunset') {
        this.lastAnnouncedKey = announceKey;
        this.lastAnnouncedPhase = 'sunset';
        this.showToast('🌇 日が傾いてきました。夜の準備を整えましょう');
      }
    } else if (currentPhase === 'night' || currentPhase === 'dusk') {
      if (this.lastAnnouncedPhase !== 'night' && this.lastAnnouncedPhase !== 'dusk') {
        this.lastAnnouncedKey = announceKey;
        this.lastAnnouncedPhase = 'night';
        this.showToast('🌙 夜になりました。危険な生物にご注意ください');
      }
    }
  }

  // 3D レンダリング
  render(dt) {
    // 昼夜＋天候ライティング
    this.renderer3d.updateLighting(this.world, dt, this.player);

    // 二人称カメラ更新（観察者の目線からプレイヤーを見つめる）
    this.renderer3d.updateSecondPersonCamera(this.player, this.entities.enemies, this.entities.animals, dt);

    // プレイヤー3Dモデルのアニメーション
    this.renderer3d.updatePlayer(this.player, this.world, dt);

    // 自然リソース（木・岩・茂み）の同期（プレイヤー周囲のみ距離ストリーミング）
    this.renderer3d.syncResources(this.world.resources, this.world, dt, this.player);

    // 建築物（焚き火・松明・壁・ドア・チェスト）の同期
    this.renderer3d.syncBuildings(this.entities.buildings, this.world, dt, this.player);

    // 野生動物の同期
    this.renderer3d.syncAnimals(this.entities.animals, this.world, dt);

    // 敵モンスターの同期
    this.renderer3d.syncEnemies(this.entities.enemies, this.world, dt);

    // ドロップアイテムの同期
    this.renderer3d.syncDroppedItems(this.entities.droppedItems, this.world, dt);

    // 3D パーティクル・天候パーティクル・環境光塵/ホタル・ポップアップテキストの同期
    this.renderer3d.syncParticles(this.entities.particles, this.world);
    this.renderer3d.updateWeatherParticles(this.world, this.player, dt);
    this.renderer3d.updateAmbientParticles(this.world, this.player, dt);
    this.renderer3d.syncPopups(this.entities.popups, this.world);

    // 建築物設置の3Dプレビュー
    const held = this.player.getHeldItem();
    const heldDef = held ? ITEMS[held.id] : null;
    if (heldDef && (heldDef.placeType || heldDef.buildType)) {
      const placeType = heldDef.placeType || heldDef.buildType;
      const canPlace = this.renderer3d.hasGroundIntersection &&
        this.canPlaceBuildingAt(this.input.mouseWorldX, this.input.mouseWorldY, placeType);
      const rot = this.getPlacementRotation(placeType);
      this.renderer3d.updatePlacementPreview(heldDef, canPlace, rot);
    } else {
      this.renderer3d.updatePlacementPreview(null, false, 0);
    }

    // 釣りの3D浮き・釣り糸の更新
    this.renderer3d.updateFishingVisuals(this.fishing);

    // Three.js レンダリング実行
    this.renderer3d.render();
  }

  gameLoop(time) {
    const dt = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;

    this.update(dt);
    this.render(dt);

    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

// ゲーム開始
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
