// Three.js 二人称（Second-Person）3D レンダリングエンジン（高品質プロシージャル描画）
import * as THREE from './vendor/three.module.js';
import {
  createPlayerModel,
  createHeldToolMesh,
  createTreeModel,
  createRockModel,
  createCactusModel,
  createBushModel,
  createBuildingModel,
  updateFarmlandModel,
  createAnimalModel,
  createEnemyModel,
  createDroppedItemModel,
  createFishingBobberModel,
  createWildCropModel,
  createBiomeNodeModel,
  createTerrainDetailTexture,
  createTerrainBumpTexture,
  createWaterNormalTexture
} from './models3d.js';
import { TILE_SIZE, BIOMES } from './world.js';
import { ITEMS } from './items.js';

export const WORLD_SCALE = 2.0 / TILE_SIZE; // 2Dピクセル座標から3Dユニットへの変換係数

// 24時間スムーズ昼夜サイクル キーフレーム定義（完全連続補間）
const TIME_KEYFRAMES = [
  {
    t: 0.0,
    sky: 0x0f172a,
    zenith: 0x050914,
    fog: 0x111a2e,
    fogNear: 38,
    fogFar: 88,
    sunIntensity: 0.0,
    sunColor: 0xffaa66,
    moonIntensity: 0.72,
    moonColor: 0x98b9e8,
    ambientColor: 0x324765,
    ambientIntensity: 0.44,
    hemiSky: 0x3d5478,
    hemiGround: 0x182535,
    hemiIntensity: 0.48,
    nightFactor: 1.0,
    starOpacity: 0.95,
    cloudColor: 0x26354f,
    envIntensity: 0.32
  },
  {
    t: 4.0,
    sky: 0x141e33,
    zenith: 0x080d1a,
    fog: 0x141e33,
    fogNear: 38,
    fogFar: 88,
    sunIntensity: 0.0,
    sunColor: 0xff9944,
    moonIntensity: 0.65,
    moonColor: 0x98b9e8,
    ambientColor: 0x324765,
    ambientIntensity: 0.44,
    hemiSky: 0x3d5478,
    hemiGround: 0x182535,
    hemiIntensity: 0.46,
    nightFactor: 1.0,
    starOpacity: 0.90,
    cloudColor: 0x2c3c57,
    envIntensity: 0.32
  },
  {
    t: 5.2,
    sky: 0x4b3556,
    zenith: 0x1d1c3d,
    fog: 0x453252,
    fogNear: 40,
    fogFar: 92,
    sunIntensity: 0.42,
    sunColor: 0xff8547,
    moonIntensity: 0.35,
    moonColor: 0x829fc4,
    ambientColor: 0x4e3e58,
    ambientIntensity: 0.44,
    hemiSky: 0x564468,
    hemiGround: 0x221f2e,
    hemiIntensity: 0.44,
    nightFactor: 0.68,
    starOpacity: 0.50,
    cloudColor: 0x8f6b7f,
    envIntensity: 0.40
  },
  {
    t: 6.2,
    sky: 0xf48b56,
    zenith: 0x3c629c,
    fog: 0xe68455,
    fogNear: 44,
    fogFar: 98,
    sunIntensity: 1.55,
    sunColor: 0xffa654,
    moonIntensity: 0.05,
    moonColor: 0x829fc4,
    ambientColor: 0x856050,
    ambientIntensity: 0.48,
    hemiSky: 0xb5795e,
    hemiGround: 0x3d2f27,
    hemiIntensity: 0.52,
    nightFactor: 0.08,
    starOpacity: 0.0,
    cloudColor: 0xffd2b3,
    envIntensity: 0.58
  },
  {
    t: 7.5,
    sky: 0x8bc8f5,
    zenith: 0x2f79c9,
    fog: 0x8bc8f5,
    fogNear: 48,
    fogFar: 105,
    sunIntensity: 1.75,
    sunColor: 0xffe8c2,
    moonIntensity: 0.0,
    moonColor: 0x92b2de,
    ambientColor: 0xd0e2f2,
    ambientIntensity: 0.40,
    hemiSky: 0xebf5ff,
    hemiGround: 0x485844,
    hemiIntensity: 0.48,
    nightFactor: 0.0,
    starOpacity: 0.0,
    cloudColor: 0xffffff,
    envIntensity: 0.66
  },
  {
    t: 12.0,
    sky: 0x7ec0f2,
    zenith: 0x246cc2,
    fog: 0x7ec0f2,
    fogNear: 50,
    fogFar: 108,
    sunIntensity: 2.15,
    sunColor: 0xfffcf2,
    moonIntensity: 0.0,
    moonColor: 0x92b2de,
    ambientColor: 0xddeeff,
    ambientIntensity: 0.40,
    hemiSky: 0xffffff,
    hemiGround: 0x4c5e48,
    hemiIntensity: 0.50,
    nightFactor: 0.0,
    starOpacity: 0.0,
    cloudColor: 0xffffff,
    envIntensity: 0.72
  },
  {
    t: 16.0,
    sky: 0x8ec5ea,
    zenith: 0x3174bd,
    fog: 0x8ec5ea,
    fogNear: 48,
    fogFar: 105,
    sunIntensity: 1.80,
    sunColor: 0xffd79e,
    moonIntensity: 0.0,
    moonColor: 0x92b2de,
    ambientColor: 0xd8d3c4,
    ambientIntensity: 0.42,
    hemiSky: 0xf5ebd5,
    hemiGround: 0x4c463a,
    hemiIntensity: 0.48,
    nightFactor: 0.0,
    starOpacity: 0.0,
    cloudColor: 0xfff6ea,
    envIntensity: 0.64
  },
  {
    t: 17.5,
    sky: 0xf4844a,
    zenith: 0x3b4880,
    fog: 0xec7e46,
    fogNear: 44,
    fogFar: 98,
    sunIntensity: 1.65,
    sunColor: 0xff702e,
    moonIntensity: 0.10,
    moonColor: 0x92b2de,
    ambientColor: 0x865644,
    ambientIntensity: 0.48,
    hemiSky: 0xa45e42,
    hemiGround: 0x362822,
    hemiIntensity: 0.50,
    nightFactor: 0.1,
    starOpacity: 0.0,
    cloudColor: 0xffb38a,
    envIntensity: 0.55
  },
  {
    t: 18.8,
    sky: 0x6c3866,
    zenith: 0x1d1d42,
    fog: 0x62335f,
    fogNear: 40,
    fogFar: 92,
    sunIntensity: 0.62,
    sunColor: 0xe05248,
    moonIntensity: 0.38,
    moonColor: 0x92b2de,
    ambientColor: 0x45354e,
    ambientIntensity: 0.42,
    hemiSky: 0x523e68,
    hemiGround: 0x201e2c,
    hemiIntensity: 0.44,
    nightFactor: 0.52,
    starOpacity: 0.38,
    cloudColor: 0x7b5678,
    envIntensity: 0.38
  },
  {
    t: 20.0,
    sky: 0x18233a,
    zenith: 0x090f1f,
    fog: 0x18233a,
    fogNear: 38,
    fogFar: 90,
    sunIntensity: 0.05,
    sunColor: 0x994444,
    moonIntensity: 0.68,
    moonColor: 0x98b9e8,
    ambientColor: 0x324765,
    ambientIntensity: 0.44,
    hemiSky: 0x3d5478,
    hemiGround: 0x182535,
    hemiIntensity: 0.46,
    nightFactor: 0.95,
    starOpacity: 0.85,
    cloudColor: 0x2b3954,
    envIntensity: 0.34
  },
  {
    t: 24.0,
    sky: 0x0f172a,
    zenith: 0x050914,
    fog: 0x111a2e,
    fogNear: 38,
    fogFar: 88,
    sunIntensity: 0.0,
    sunColor: 0xffaa66,
    moonIntensity: 0.72,
    moonColor: 0x98b9e8,
    ambientColor: 0x324765,
    ambientIntensity: 0.44,
    hemiSky: 0x3d5478,
    hemiGround: 0x182535,
    hemiIntensity: 0.48,
    nightFactor: 1.0,
    starOpacity: 0.95,
    cloudColor: 0x26354f,
    envIntensity: 0.32
  }
];

const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();
const _tmpVec3 = new THREE.Vector3();
const _tmpVec3B = new THREE.Vector3();
const _tmpVec3C = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _tmpMat4 = new THREE.Matrix4();
const _tmpInstColor = new THREE.Color();
const _tmpEuler = new THREE.Euler();
const _weatherColorTarget = new THREE.Color();

const _cfgOut = {
  skyColor: new THREE.Color(),
  zenithColor: new THREE.Color(),
  fogColor: new THREE.Color(),
  fogNear: 70,
  fogFar: 260,
  sunIntensity: 1,
  sunColor: new THREE.Color(),
  moonIntensity: 0,
  moonColor: new THREE.Color(),
  ambientColor: new THREE.Color(),
  ambientIntensity: 0.5,
  hemiSkyColor: new THREE.Color(),
  hemiGroundColor: new THREE.Color(),
  hemiIntensity: 0.5,
  nightFactor: 0,
  starOpacity: 0,
  cloudColor: new THREE.Color(),
  envIntensity: 0.65
};

function interpolateDayNightConfig(timeOfDay) {
  let t = timeOfDay % 24.0;
  if (t < 0) t += 24.0;

  let kf1 = TIME_KEYFRAMES[0];
  let kf2 = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1];

  for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
    if (t >= TIME_KEYFRAMES[i].t && t <= TIME_KEYFRAMES[i + 1].t) {
      kf1 = TIME_KEYFRAMES[i];
      kf2 = TIME_KEYFRAMES[i + 1];
      break;
    }
  }

  const range = kf2.t - kf1.t;
  const alpha = range === 0 ? 0 : (t - kf1.t) / range;
  const smoothAlpha = alpha * alpha * (3 - 2 * alpha);

  const lerpInto = (hex1, hex2, target) => {
    _tmpColorA.setHex(hex1);
    _tmpColorB.setHex(hex2);
    target.copy(_tmpColorA).lerp(_tmpColorB, smoothAlpha);
  };
  const lerpNum = (v1, v2) => v1 + (v2 - v1) * smoothAlpha;

  lerpInto(kf1.sky, kf2.sky, _cfgOut.skyColor);
  lerpInto(kf1.zenith, kf2.zenith, _cfgOut.zenithColor);
  lerpInto(kf1.fog, kf2.fog, _cfgOut.fogColor);
  _cfgOut.fogNear = lerpNum(kf1.fogNear, kf2.fogNear);
  _cfgOut.fogFar = lerpNum(kf1.fogFar, kf2.fogFar);
  _cfgOut.sunIntensity = lerpNum(kf1.sunIntensity, kf2.sunIntensity);
  lerpInto(kf1.sunColor, kf2.sunColor, _cfgOut.sunColor);
  _cfgOut.moonIntensity = lerpNum(kf1.moonIntensity, kf2.moonIntensity);
  lerpInto(kf1.moonColor, kf2.moonColor, _cfgOut.moonColor);
  lerpInto(kf1.ambientColor, kf2.ambientColor, _cfgOut.ambientColor);
  _cfgOut.ambientIntensity = lerpNum(kf1.ambientIntensity, kf2.ambientIntensity);
  lerpInto(kf1.hemiSky, kf2.hemiSky, _cfgOut.hemiSkyColor);
  lerpInto(kf1.hemiGround, kf2.hemiGround, _cfgOut.hemiGroundColor);
  _cfgOut.hemiIntensity = lerpNum(kf1.hemiIntensity, kf2.hemiIntensity);
  _cfgOut.nightFactor = lerpNum(kf1.nightFactor, kf2.nightFactor);
  _cfgOut.starOpacity = lerpNum(kf1.starOpacity, kf2.starOpacity);
  lerpInto(kf1.cloudColor, kf2.cloudColor, _cfgOut.cloudColor);
  _cfgOut.envIntensity = lerpNum(kf1.envIntensity, kf2.envIntensity);

  return _cfgOut;
}

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getBiomeBaseElevation(biome, gx, gy) {
  switch (biome) {
    case BIOMES.DEEP_WATER:
      return -2.75;
    case BIOMES.WATER:
      return -0.55;
    case BIOMES.SAND:
      return 0.34 + Math.sin(gx * 0.32 + gy * 0.41) * 0.06;
    case BIOMES.GRASS:
      return 0.86 + Math.sin(gx * 0.22 + gy * 0.29) * 0.14;
    case BIOMES.FOREST:
      return 1.24 + Math.cos(gx * 0.25 + gy * 0.21) * 0.18;
    case BIOMES.MOUNTAIN:
      return 2.75 + Math.sin(gx * 0.42) * Math.cos(gy * 0.42) * 1.25;
    case BIOMES.DESERT:
      return 0.64 + Math.sin(gx * 0.16 + gy * 0.11) * 0.24;
    case BIOMES.SAVANNA:
      return 0.82 + Math.sin(gx * 0.18 + gy * 0.22) * 0.12;
    case BIOMES.SWAMP:
      return 0.26 + Math.sin(gx * 0.35 + gy * 0.38) * 0.08;
    case BIOMES.AUTUMN_FOREST:
      return 1.28 + Math.cos(gx * 0.24 + gy * 0.20) * 0.19;
    case BIOMES.SNOW:
      return 1.45 + Math.sin(gx * 0.20 + gy * 0.26) * 0.25;
    case BIOMES.VOLCANIC:
      return 2.25 + Math.abs(Math.sin(gx * 0.38) * Math.cos(gy * 0.34)) * 1.15;
    default:
      return 0.4;
  }
}

function getBiomeBaseColorHex(biome) {
  switch (biome) {
    case BIOMES.DEEP_WATER: return 0x092138;
    case BIOMES.WATER: return 0x14578a;
    case BIOMES.SAND: return 0xe4c78d;
    case BIOMES.GRASS: return 0x4ca346;
    case BIOMES.FOREST: return 0x2d6829;
    case BIOMES.MOUNTAIN: return 0x737e8a;
    case BIOMES.DESERT: return 0xdb9d54;
    case BIOMES.SAVANNA: return 0xa29d3a;
    case BIOMES.SWAMP: return 0x34543a;
    case BIOMES.AUTUMN_FOREST: return 0x7d5a2b;
    case BIOMES.SNOW: return 0xeaf4fc;
    case BIOMES.VOLCANIC: return 0x2d2630;
    default: return 0x3b8a3f;
  }
}

function detectSoftwareRenderer() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(rendererStr);
  } catch {
    return false;
  }
}

export class Renderer3D {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.isSoftwareGl = detectSoftwareRenderer();
    this.currentWorld = null;

    // シーン
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8bc8f5);
    this.scene.fog = new THREE.Fog(0x8bc8f5, 48, 105);

    // レンダラー
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.container.appendChild(this.renderer.domElement);

    // カメラ（二人称視点カメラ）
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.2, 520);
    this.scene.add(this.camera);

    // 二人称カメラからの夜間視界サポートライト
    this.cameraLight = new THREE.PointLight(0xdceaff, 0, 70, 1.0);
    this.camera.add(this.cameraLight);

    // 二人称カメラ設定
    this.cameraMode = 'spirit'; // 'spirit' | 'creature'
    this.cameraTargetEntity = null;
    this.cameraTargetName = '守護精霊 ナビ (Guardian Spirit)';

    // 観察者（守護精霊）のパラメータ
    this.spiritAngle = Math.PI * 0.25;
    this.spiritPitch = 0.55;
    this.spiritDistance = 14.0;
    this.targetDistance = 14.0;
    this.spiritHeightOffset = 4.5;

    this.spiritPos = new THREE.Vector3();
    this.spiritModel = new THREE.Group();

    // プロシージャル IBL 環境マップ
    this.envRenderTarget = null;
    this.initEnvironmentMap();

    // ライティング & 天球
    this.initLighting();

    // 地形・海・自然装飾
    this.terrainMesh = null;
    this.oceanMesh = null;
    this.oceanUniforms = null;
    this.grassUniforms = null;
    this.natureMeshes = [];
    this.islandDisposables = [];
    this.heightGrid = null;
    this.terrainSegsX = 0;
    this.terrainSegsZ = 0;
    this.terrainWidth = 0;
    this.terrainHeight = 0;

    // エンティティメッシュ追跡マップ
    this.resourceMeshes = new Map();
    this.buildingMeshes = new Map();
    this.animalMeshes = new Map();
    this.enemyMeshes = new Map();
    this.droppedItemMeshes = new Map();
    this._syncEpoch = 0;
    this.maxCachedResources = 750;
    this._raycastCandidates = [];

    this._weatherVisual = {
      sunMult: 1.0,
      fogNearMult: 1.0,
      fogFarMult: 1.0,
      cloudOpacity: 0.85,
      darkSkyMix: 0,
      fogTintMix: 0,
      snowSkyMix: 0,
      sandMix: 0,
      precipRain: 0,
      precipSnow: 0,
      precipSand: 0
    };

    // 3D パーティクル・環境粒子・ポップアップ
    this.initParticleAndPopupSystems();

    // プレイヤー 3D
    this.player3D = createPlayerModel();
    this.playerNightLight = new THREE.PointLight(0xa5c2f0, 0.75, 24, 1.0);
    this.playerNightLight.position.set(0, 2.0, 0);
    this.player3D.root.add(this.playerNightLight);
    this.scene.add(this.player3D.root);

    // 3D ターゲットレティクル & レイキャスター
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.groundIntersection = new THREE.Vector3();
    this.hasGroundIntersection = false;
    this.hoveredObject = null;

    this.initReticle();
    this.initPlacementPreview();
    this.initFishingVisuals();

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initEnvironmentMap() {
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();

      // 天頂〜水平〜地面のプロシージャル環境ドーム
      const envDomeGeom = new THREE.SphereGeometry(20, 24, 16);
      const envDomeMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vDir;
          void main() {
            float y = vDir.y;
            vec3 sky = mix(vec3(0.55, 0.78, 0.96), vec3(0.22, 0.52, 0.88), clamp(y, 0.0, 1.0));
            vec3 ground = mix(vec3(0.24, 0.32, 0.22), vec3(0.08, 0.16, 0.24), clamp(-y, 0.0, 1.0));
            vec3 col = y >= 0.0 ? sky : ground;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      envScene.add(new THREE.Mesh(envDomeGeom, envDomeMat));

      const sunBlobGeom = new THREE.SphereGeometry(2.5, 12, 12);
      const sunBlobMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.7) });
      const sunBlob = new THREE.Mesh(sunBlobGeom, sunBlobMat);
      sunBlob.position.set(10, 12, 6);
      envScene.add(sunBlob);

      this.envRenderTarget = pmrem.fromScene(envScene, 0.04);
      this.scene.environment = this.envRenderTarget.texture;
      this.scene.environmentIntensity = 0.68;

      envDomeGeom.dispose();
      envDomeMat.dispose();
      sunBlobGeom.dispose();
      sunBlobMat.dispose();
      pmrem.dispose();
    } catch {
      // Fallback safely if PMREM is unavailable
    }
  }

  initLighting() {
    this.ambientLight = new THREE.AmbientLight(0xddeeff, 0.48);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x445544, 0.45);
    this.scene.add(this.hemiLight);

    // 主太陽光 (DirectionalLight + ソフトシャドウ)
    this.sunLight = new THREE.DirectionalLight(0xfffaed, 1.4);
    this.sunLight.castShadow = !this.isSoftwareGl;
    const shadowSize = 1024;
    this.sunLight.shadow.mapSize.width = shadowSize;
    this.sunLight.shadow.mapSize.height = shadowSize;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 145;
    const d = 32;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.sunLight.shadow.radius = 2;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 逆光側のクール・リム／フィルライト（立体感の強調）
    this.fillLight = new THREE.DirectionalLight(0x8bb8ff, 0.28);
    this.fillLight.castShadow = false;
    this.scene.add(this.fillLight);
    this.scene.add(this.fillLight.target);

    // 月光 (DirectionalLight)
    this.moonLight = new THREE.DirectionalLight(0x98b9e8, 0.68);
    this.moonLight.castShadow = false;
    this.scene.add(this.moonLight);
    this.scene.add(this.moonLight.target);

    this.initCelestialSky();
  }

  initCelestialSky() {
    this.skyDomeGroup = new THREE.Group();
    this.scene.add(this.skyDomeGroup);

    // 0. グラデーション大気スカイドーム
    this.skyUniforms = {
      uZenithColor: { value: new THREE.Color(0x246cc2) },
      uHorizonColor: { value: new THREE.Color(0x7ec0f2) },
      uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.2) },
      uSunColor: { value: new THREE.Color(0xfff0c8) },
      uSunGlow: { value: 1.0 }
    };
    const skyDomeGeom = new THREE.SphereGeometry(295, 32, 20);
    const skyDomeMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uSunGlow;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          float horizonMix = pow(1.0 - h, 2.15);
          vec3 col = mix(uZenithColor, uHorizonColor, horizonMix);
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunColor * pow(sunDot, 8.0) * 0.38 * uSunGlow;
          col += uSunColor * pow(sunDot, 48.0) * 0.72 * uSunGlow;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyDomeMesh = new THREE.Mesh(skyDomeGeom, skyDomeMat);
    this.skyDomeGroup.add(this.skyDomeMesh);

    // 1. 太陽メッシュ（輝く球体＋コロナ光輪）
    this.sunGroup = new THREE.Group();
    const sunGeom = new THREE.SphereGeometry(6.8, 20, 20);
    this.sunMat = new THREE.MeshBasicMaterial({ color: 0xfff6dd, depthWrite: false, fog: false });
    this.sunGroup.add(new THREE.Mesh(sunGeom, this.sunMat));

    const sunHaloGeom = new THREE.RingGeometry(6.8, 16.5, 32);
    this.sunHaloMat = new THREE.MeshBasicMaterial({
      color: 0xffaa44,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    this.sunGroup.add(new THREE.Mesh(sunHaloGeom, this.sunHaloMat));
    this.skyDomeGroup.add(this.sunGroup);

    // 2. 月メッシュ
    this.moonGroup = new THREE.Group();
    const moonGeom = new THREE.SphereGeometry(5.2, 20, 20);
    this.moonMat = new THREE.MeshBasicMaterial({ color: 0xdff0ff, depthWrite: false, fog: false });
    this.moonGroup.add(new THREE.Mesh(moonGeom, this.moonMat));

    const moonHaloGeom = new THREE.RingGeometry(5.2, 11.2, 32);
    this.moonHaloMat = new THREE.MeshBasicMaterial({
      color: 0x90c0ff,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    this.moonGroup.add(new THREE.Mesh(moonHaloGeom, this.moonHaloMat));
    this.skyDomeGroup.add(this.moonGroup);

    // 3. 流れる 3D 雲クラスタ
    this.cloudGroup = new THREE.Group();
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      fog: false
    });
    this.clouds = [];
    const puffGeom = new THREE.SphereGeometry(1, 10, 8);
    const cloudCount = 18;
    for (let i = 0; i < cloudCount; i++) {
      const cluster = new THREE.Group();
      const angle = (i / cloudCount) * Math.PI * 2 + hash2D(i, 3) * 0.4;
      const dist = 85 + hash2D(i, 7) * 95;
      const cx = Math.cos(angle) * dist;
      const cz = Math.sin(angle) * dist;
      const cy = 44 + hash2D(i, 11) * 18;
      cluster.position.set(cx, cy, cz);

      const puffCount = 3 + Math.floor(hash2D(i, 17) * 3);
      for (let p = 0; p < puffCount; p++) {
        const puff = new THREE.Mesh(puffGeom, this.cloudMat);
        const s = 3.6 + hash2D(i * 7 + p, 19) * 3.8;
        puff.scale.set(s * 1.45, s * 0.62, s * 1.05);
        puff.position.set(
          (p - (puffCount - 1) * 0.5) * 4.2,
          hash2D(i * 5 + p, 23) * 1.4,
          (hash2D(i * 3 + p, 29) - 0.5) * 2.5
        );
        cluster.add(puff);
      }
      cluster.rotation.y = hash2D(i, 31) * Math.PI;
      cluster.userData.speed = 1.4 + hash2D(i, 37) * 1.6;
      this.cloudGroup.add(cluster);
      this.clouds.push(cluster);
    }
    this.skyDomeGroup.add(this.cloudGroup);

    // 4. カラー星空パーティクル
    const starCount = 850;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xdbeafe),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0xe0e7ff)
    ];
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.88 + 0.05);
      const r = 195 + Math.random() * 35;

      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const col = palette[i % palette.length];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }

    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    this.starMat = new THREE.PointsMaterial({
      vertexColors: true,
      size: 2.3,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    this.starPoints = new THREE.Points(starGeom, this.starMat);
    this.skyDomeGroup.add(this.starPoints);
  }

  initParticleAndPopupSystems() {
    // 1. 3D ゲームプレイパーティクル（薪火の火の粉、水しぶき、伐採・採掘片など）
    this.maxParticles = 256;
    const partGeom = new THREE.DodecahedronGeometry(0.14, 0);
    const partMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleInstancedMesh = new THREE.InstancedMesh(partGeom, partMat, this.maxParticles);
    this.particleInstancedMesh.count = 0;
    this.particleInstancedMesh.frustumCulled = false;
    this.particleInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.particleInstancedMesh);

    // 2. 環境パーティクル（昼：陽光の花粉・光塵 / 夜：ホタル）
    this.maxAmbient = 64;
    const ambGeom = new THREE.SphereGeometry(0.085, 6, 6);
    const ambMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    this.ambientInstancedMesh = new THREE.InstancedMesh(ambGeom, ambMat, this.maxAmbient);
    this.ambientInstancedMesh.count = this.maxAmbient;
    this.ambientInstancedMesh.frustumCulled = false;
    this.ambientInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.ambientInstancedMesh);

    this.ambientSeeds = [];
    for (let i = 0; i < this.maxAmbient; i++) {
      this.ambientSeeds.push({
        angle: Math.random() * Math.PI * 2,
        dist: 3 + Math.random() * 22,
        height: 0.6 + Math.random() * 3.8,
        speed: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        scale: 0.65 + Math.random() * 0.85
      });
    }

    // 3. 3D ポップアップテキスト スプライトプール
    this.popupPool = [];
    this.popupTextureCache = new Map();
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.SpriteMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 1010;
      this.scene.add(sprite);
      this.popupPool.push(sprite);
    }

    // 4. 3D 天候パーティクル（雨・雷雨・雪・砂嵐：単一 InstancedMesh ゼロGC）
    this.maxWeatherParticles = 320;
    const weatherGeom = new THREE.BoxGeometry(0.055, 0.72, 0.055);
    const weatherMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    this.weatherInstancedMesh = new THREE.InstancedMesh(weatherGeom, weatherMat, this.maxWeatherParticles);
    this.weatherInstancedMesh.count = 0;
    this.weatherInstancedMesh.visible = false;
    this.weatherInstancedMesh.frustumCulled = false;
    this.weatherInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.weatherInstancedMesh);

    this.weatherSeeds = [];
    for (let i = 0; i < this.maxWeatherParticles; i++) {
      this.weatherSeeds.push({
        ox: (Math.random() - 0.5) * 38,
        oy: Math.random() * 20,
        oz: (Math.random() - 0.5) * 38,
        speed: 0.8 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        size: 0.75 + Math.random() * 0.55
      });
    }
  }

  getPopupTexture(text, color) {
    const key = `${text}__${color}`;
    if (this.popupTextureCache.has(key)) {
      return this.popupTextureCache.get(key);
    }
    if (this.popupTextureCache.size >= 64) {
      const oldestKey = this.popupTextureCache.keys().next().value;
      const oldTex = this.popupTextureCache.get(oldestKey);
      if (oldTex) oldTex.dispose();
      this.popupTextureCache.delete(oldestKey);
    }

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '900 24px "Segoe UI", "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(10, 15, 25, 0.88)';
    ctx.strokeText(text, 128, 32);
    ctx.fillStyle = color || '#ffffff';
    ctx.fillText(text, 128, 32);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.popupTextureCache.set(key, tex);
    return tex;
  }

  initReticle() {
    const geom = new THREE.RingGeometry(0.55, 0.72, 32);
    geom.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      depthWrite: false
    });
    this.reticleMesh = new THREE.Mesh(geom, mat);
    this.reticleMesh.visible = false;
    this.scene.add(this.reticleMesh);
  }

  initPlacementPreview() {
    this.previewGroup = new THREE.Group();
    this.previewGroup.visible = false;
    this.scene.add(this.previewGroup);
    this.currentPreviewType = null;
  }

  // 島の 3D 地形・高品質海面・自然プロップ（草花・小石）の構築
  buildIsland(world) {
    this.currentWorld = world;
    const w = world.width;
    const h = world.height;
    const segsX = Math.min(160, w);
    const segsZ = Math.min(160, h);
    this.terrainSegsX = segsX;
    this.terrainSegsZ = segsZ;
    this.terrainWidth = w;
    this.terrainHeight = h;

    const geom = new THREE.PlaneGeometry(w * 2.0, h * 2.0, segsX, segsZ);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const vertCount = pos.count;
    const colors = new Float32Array(vertCount * 3);
    this.heightGrid = new Float32Array(vertCount);

    const c00 = new THREE.Color();
    const c10 = new THREE.Color();
    const c01 = new THREE.Color();
    const c11 = new THREE.Color();
    const cTop = new THREE.Color();
    const cBot = new THREE.Color();
    const cFinal = new THREE.Color();

    const cols = segsX + 1;
    const rows = segsZ + 1;

    for (let iy = 0; iy < rows; iy++) {
      const gy = (iy / segsZ) * (h - 1);
      const y0 = Math.floor(gy);
      const y1 = Math.min(h - 1, y0 + 1);
      const fy = gy - y0;
      const sy = fy * fy * (3 - 2 * fy);

      for (let ix = 0; ix < cols; ix++) {
        const gx = (ix / segsX) * (w - 1);
        const x0 = Math.floor(gx);
        const x1 = Math.min(w - 1, x0 + 1);
        const fx = gx - x0;
        const sx = fx * fx * (3 - 2 * fx);

        const b00 = world.tiles[y0 * w + x0];
        const b10 = world.tiles[y0 * w + x1];
        const b01 = world.tiles[y1 * w + x0];
        const b11 = world.tiles[y1 * w + x1];

        const e00 = getBiomeBaseElevation(b00, x0, y0);
        const e10 = getBiomeBaseElevation(b10, x1, y0);
        const e01 = getBiomeBaseElevation(b01, x0, y1);
        const e11 = getBiomeBaseElevation(b11, x1, y1);

        let elev = (e00 * (1 - sx) + e10 * sx) * (1 - sy) + (e01 * (1 - sx) + e11 * sx) * sy;

        // 微細な多層地形起伏ノイズ（水中以外）
        if (elev > 0.1) {
          const micro = Math.sin(gx * 1.45 + gy * 0.9) * Math.cos(gx * 0.7 - gy * 1.35) * 0.07;
          elev += micro;
        }

        const vIdx = iy * cols + ix;
        pos.setY(vIdx, elev);
        this.heightGrid[vIdx] = elev;

        c00.setHex(getBiomeBaseColorHex(b00));
        c10.setHex(getBiomeBaseColorHex(b10));
        c01.setHex(getBiomeBaseColorHex(b01));
        c11.setHex(getBiomeBaseColorHex(b11));

        cTop.copy(c00).lerp(c10, sx);
        cBot.copy(c01).lerp(c11, sx);
        cFinal.copy(cTop).lerp(cBot, sy);

        // 自然な色彩バリエーションと濡れた砂浜グラデーション
        const tintNoise = (hash2D(Math.floor(gx * 2), Math.floor(gy * 2)) - 0.5) * 0.08;
        cFinal.offsetHSL(tintNoise * 0.15, tintNoise * 0.25, tintNoise * 0.35);
        if (elev > -0.15 && elev < 0.24) {
          cFinal.multiplyScalar(0.84);
        }

        colors[vIdx * 3] = cFinal.r;
        colors[vIdx * 3 + 1] = cFinal.g;
        colors[vIdx * 3 + 2] = cFinal.b;
      }
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy() || 1);
    const terrainDetailTex = createTerrainDetailTexture();
    terrainDetailTex.anisotropy = maxAniso;
    const terrainBumpTex = createTerrainBumpTexture();
    terrainBumpTex.anisotropy = maxAniso;

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: terrainDetailTex,
      bumpMap: terrainBumpTex,
      bumpScale: 0.14,
      roughness: 0.88,
      metalness: 0.04,
      flatShading: false
    });

    this.terrainMesh = new THREE.Mesh(geom, mat);
    this.terrainMesh.position.set((w * 2.0) / 2, 0, (h * 2.0) / 2);
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);
    this.islandDisposables.push(terrainDetailTex, terrainBumpTex);

    // 沿岸距離マップ（DataTexture）を生成して海面シェーダーの浅瀬＆白波に利用
    const landMask = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const b = world.tiles[i];
      landMask[i] = (b !== BIOMES.DEEP_WATER && b !== BIOMES.WATER) ? 1.0 : 0.0;
    }
    // 4パス拡散ブラーで滑らかな海岸距離場を生成
    let curr = landMask;
    let next = new Float32Array(w * h);
    for (let pass = 0; pass < 4; pass++) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = y * w + x;
          if (landMask[idx] >= 1.0) {
            next[idx] = 1.0;
            continue;
          }
          let sum = curr[idx] * 2.0;
          let weight = 2.0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                sum += curr[ny * w + nx];
                weight += 1.0;
              }
            }
          }
          next[idx] = sum / weight;
        }
      }
      const tmp = curr;
      curr = next;
      next = tmp;
    }

    const mapData = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const val = Math.round(Math.min(1, Math.max(0, curr[i])) * 255);
      mapData[i * 4] = val;
      mapData[i * 4 + 1] = val;
      mapData[i * 4 + 2] = val;
      mapData[i * 4 + 3] = 255;
    }
    const islandMapTex = new THREE.DataTexture(mapData, w, h, THREE.RGBAFormat);
    islandMapTex.minFilter = THREE.LinearFilter;
    islandMapTex.magFilter = THREE.LinearFilter;
    islandMapTex.needsUpdate = true;

    const waterNormalTex = createWaterNormalTexture();
    waterNormalTex.anisotropy = maxAniso;
    this.waterNormalTex = waterNormalTex;

    this.oceanUniforms = {
      uTime: { value: 0 },
      uIslandMap: { value: islandMapTex },
      uWorldSize: { value: new THREE.Vector2(w * 2.0, h * 2.0) }
    };

    // シェーダー強化済み立体海面（波うねり＋浅瀬ターコイズ＋沿岸白波）
    const oceanSegs = this.isSoftwareGl ? 32 : 56;
    const oceanGeom = new THREE.PlaneGeometry(w * 3.5, h * 3.5, oceanSegs, oceanSegs);
    oceanGeom.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: waterNormalTex,
      normalScale: new THREE.Vector2(0.45, 0.45),
      transparent: true,
      opacity: 0.88,
      roughness: 0.16,
      metalness: 0.18,
      envMapIntensity: 1.25
    });

    oceanMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.oceanUniforms.uTime;
      shader.uniforms.uIslandMap = this.oceanUniforms.uIslandMap;
      shader.uniforms.uWorldSize = this.oceanUniforms.uWorldSize;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          varying vec2 vOceanWorldXZ;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec4 oceanWp = modelMatrix * vec4(transformed, 1.0);
          float w1 = sin(oceanWp.x * 0.42 + uTime * 1.45) * cos(oceanWp.z * 0.36 + uTime * 1.15) * 0.085;
          float w2 = sin((oceanWp.x + oceanWp.z) * 0.78 - uTime * 2.1) * 0.04;
          transformed.y += w1 + w2;
          vOceanWorldXZ = oceanWp.xz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          uniform sampler2D uIslandMap;
          uniform vec2 uWorldSize;
          varying vec2 vOceanWorldXZ;`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec2 islandUv = vOceanWorldXZ / uWorldSize;
          float landProx = 0.0;
          if (islandUv.x >= 0.0 && islandUv.x <= 1.0 && islandUv.y >= 0.0 && islandUv.y <= 1.0) {
            landProx = texture2D(uIslandMap, islandUv).r;
          }
          vec3 deepCol = vec3(0.025, 0.24, 0.48);
          vec3 shallowCol = vec3(0.08, 0.65, 0.70);
          diffuseColor.rgb = mix(deepCol, shallowCol, smoothstep(0.14, 0.78, landProx));
          float foamWave = sin(landProx * 26.0 - uTime * 3.4 + sin(vOceanWorldXZ.x * 0.65) * 1.3);
          float foamBand = smoothstep(0.54, 0.92, landProx) * smoothstep(0.24, 0.78, foamWave);
          float shoreEdge = smoothstep(0.84, 0.97, landProx) * 0.72;
          float foam = clamp(foamBand * 0.65 + shoreEdge, 0.0, 0.92);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.97, 1.0), foam);`
        );
    };

    this.oceanMesh = new THREE.Mesh(oceanGeom, oceanMat);
    this.oceanMesh.position.set((w * 2.0) / 2, 0.06, (h * 2.0) / 2);
    this.oceanMesh.receiveShadow = true;
    this.scene.add(this.oceanMesh);
    this.islandDisposables.push(islandMapTex, waterNormalTex);

    // インスタンス化された草叢・野花・小石を追加
    this.buildNatureInstancedProps(world);
  }

  buildNatureInstancedProps(world) {
    const w = world.width;
    const h = world.height;

    const grassMatrices = [];
    const grassColors = [];
    const flowerMatrices = [];
    const flowerColors = [];
    const pebbleMatrices = [];
    const pebbleColors = [];

    const flowerPalette = [0xfef08a, 0xfda4af, 0x93c5fd, 0xfde047, 0xf5f3ff];
    const autumnFlowerPalette = [0xfbbf24, 0xf97316, 0xef4444, 0xfef08a];
    const maxGrass = this.isSoftwareGl ? 1000 : 2400;
    const maxFlowers = this.isSoftwareGl ? 200 : 480;
    const maxPebbles = this.isSoftwareGl ? 240 : 600;
    const isLargeMap = (w * h) > 12000;
    const grassThreshold = isLargeMap ? 0.72 : 0.42;
    const flowerThreshold = isLargeMap ? 0.93 : 0.78;
    const pebbleThreshold = isLargeMap ? 0.88 : 0.60;

    for (let ty = 1; ty < h - 1; ty++) {
      for (let tx = 1; tx < w - 1; tx++) {
        const biome = world.tiles[ty * w + tx];
        const isGrassyBiome = (
          biome === BIOMES.GRASS ||
          biome === BIOMES.FOREST ||
          biome === BIOMES.SAVANNA ||
          biome === BIOMES.AUTUMN_FOREST ||
          biome === BIOMES.SWAMP ||
          biome === BIOMES.DESERT
        );

        if (isGrassyBiome) {
          const tuftsHere = biome === BIOMES.DESERT ? 1 : (biome === BIOMES.FOREST || biome === BIOMES.AUTUMN_FOREST ? 2 : 3);
          const localThreshold = biome === BIOMES.DESERT ? 0.93 : grassThreshold;
          for (let k = 0; k < tuftsHere; k++) {
            if (grassMatrices.length >= maxGrass) break;
            const r1 = hash2D(tx * 13 + k, ty * 17);
            if (r1 < localThreshold) continue;
            const wx2 = (tx + 0.15 + hash2D(tx + k * 3, ty * 7) * 0.7) * TILE_SIZE;
            const wy2 = (ty + 0.15 + hash2D(tx * 5, ty + k * 11) * 0.7) * TILE_SIZE;
            const x3 = wx2 * WORLD_SCALE;
            const z3 = wy2 * WORLD_SCALE;
            const y3 = this.getTerrainHeight(wx2, wy2, world);
            if (y3 < 0.18) continue;

            _tmpVec3.set(x3, y3 - 0.02, z3);
            _tmpQuat.setFromAxisAngle(_tmpVec3C.set(0, 1, 0), hash2D(tx + k, ty * 19) * Math.PI * 2);
            const s = 0.75 + hash2D(tx * 23, ty + k) * 0.65;
            _tmpScale.set(s, s * (0.85 + hash2D(tx, ty + k * 5) * 0.5), s);
            const mat = new THREE.Matrix4().compose(_tmpVec3, _tmpQuat, _tmpScale);
            grassMatrices.push(mat);

            let grassHex = 0x52b043;
            if (biome === BIOMES.FOREST) grassHex = 0x2f7d32;
            else if (biome === BIOMES.SAVANNA) grassHex = 0xb7a63e;
            else if (biome === BIOMES.AUTUMN_FOREST) grassHex = 0xb86624;
            else if (biome === BIOMES.SWAMP) grassHex = 0x36643a;
            else if (biome === BIOMES.DESERT) grassHex = 0x9c8b44;

            const col = new THREE.Color(grassHex);
            col.offsetHSL((r1 - 0.5) * 0.05, 0, (hash2D(tx * 7, ty + k) - 0.5) * 0.14);
            grassColors.push(col);
          }

          // 野花
          if (
            (biome === BIOMES.GRASS || biome === BIOMES.FOREST || biome === BIOMES.AUTUMN_FOREST || biome === BIOMES.SAVANNA) &&
            flowerMatrices.length < maxFlowers &&
            hash2D(tx * 31, ty * 41) > flowerThreshold
          ) {
            const wx2 = (tx + 0.2 + hash2D(tx * 2, ty * 9) * 0.6) * TILE_SIZE;
            const wy2 = (ty + 0.2 + hash2D(tx * 9, ty * 2) * 0.6) * TILE_SIZE;
            const y3 = this.getTerrainHeight(wx2, wy2, world);
            if (y3 >= 0.42) {
              _tmpVec3.set(wx2 * WORLD_SCALE, y3 - 0.01, wy2 * WORLD_SCALE);
              _tmpQuat.setFromAxisAngle(_tmpVec3C.set(0, 1, 0), hash2D(tx, ty) * Math.PI * 2);
              const s = 0.8 + hash2D(tx * 3, ty * 5) * 0.45;
              _tmpScale.set(s, s, s);
              flowerMatrices.push(new THREE.Matrix4().compose(_tmpVec3, _tmpQuat, _tmpScale));
              const pal = biome === BIOMES.AUTUMN_FOREST ? autumnFlowerPalette : flowerPalette;
              const fHex = pal[Math.floor(hash2D(tx * 11, ty * 13) * pal.length)];
              flowerColors.push(new THREE.Color(fHex));
            }
          }
        }

        const isPebbleBiome = (
          biome === BIOMES.SAND ||
          biome === BIOMES.MOUNTAIN ||
          biome === BIOMES.DESERT ||
          biome === BIOMES.SNOW ||
          biome === BIOMES.VOLCANIC
        );
        if (isPebbleBiome && pebbleMatrices.length < maxPebbles) {
          if (hash2D(tx * 29, ty * 37) > pebbleThreshold) {
            const wx2 = (tx + 0.2 + hash2D(tx * 4, ty * 11) * 0.6) * TILE_SIZE;
            const wy2 = (ty + 0.2 + hash2D(tx * 11, ty * 4) * 0.6) * TILE_SIZE;
            const y3 = this.getTerrainHeight(wx2, wy2, world);
            if (y3 > 0.12) {
              _tmpVec3.set(wx2 * WORLD_SCALE, y3 + 0.02, wy2 * WORLD_SCALE);
              _tmpQuat.setFromAxisAngle(_tmpVec3C.set(0, 1, 0), hash2D(tx * 7, ty * 3) * Math.PI * 2);
              const s = 0.65 + hash2D(tx * 17, ty * 19) * 0.9;
              _tmpScale.set(s, s * 0.55, s * 0.85);
              pebbleMatrices.push(new THREE.Matrix4().compose(_tmpVec3, _tmpQuat, _tmpScale));

              let pebbleHex = 0x64748b;
              if (biome === BIOMES.SAND) pebbleHex = 0xa8a29e;
              else if (biome === BIOMES.DESERT) pebbleHex = 0xc29a68;
              else if (biome === BIOMES.SNOW) pebbleHex = 0xcbd5e1;
              else if (biome === BIOMES.VOLCANIC) pebbleHex = 0x3f3640;

              const col = new THREE.Color(pebbleHex);
              col.offsetHSL(0, 0, (hash2D(tx, ty) - 0.5) * 0.16);
              pebbleColors.push(col);
            }
          }
        }
      }
    }

    // 1. 風に揺れる 3D 草叢 (InstancedMesh)
    if (grassMatrices.length > 0) {
      const bladeGeom = this.createGrassTuftGeometry();
      this.grassUniforms = { uWindTime: { value: 0 } };
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.75,
        metalness: 0.0,
        side: THREE.DoubleSide
      });
      bladeMat.onBeforeCompile = (shader) => {
        shader.uniforms.uWindTime = this.grassUniforms.uWindTime;
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uWindTime;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            #ifdef USE_INSTANCING
              vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
              float bladeWeight = smoothstep(0.04, 0.52, position.y);
              float sway = sin(uWindTime * 2.5 + instPos.x * 0.55 + instPos.z * 0.45) * 0.14
                         + cos(uWindTime * 3.8 + instPos.x * 1.1) * 0.04;
              transformed.x += sway * bladeWeight;
              transformed.z += sway * 0.65 * bladeWeight;
            #endif`
          );
      };

      const grassInst = new THREE.InstancedMesh(bladeGeom, bladeMat, grassMatrices.length);
      for (let i = 0; i < grassMatrices.length; i++) {
        grassInst.setMatrixAt(i, grassMatrices[i]);
        grassInst.setColorAt(i, grassColors[i]);
      }
      grassInst.instanceMatrix.needsUpdate = true;
      if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
      grassInst.computeBoundingSphere();
      grassInst.frustumCulled = false;
      grassInst.receiveShadow = false;
      this.scene.add(grassInst);
      this.natureMeshes.push(grassInst);
    }

    // 2. 野花 (InstancedMesh: 茎＋花冠)
    if (flowerMatrices.length > 0) {
      const stemGeom = new THREE.CylinderGeometry(0.025, 0.03, 0.28, 4);
      stemGeom.translate(0, 0.14, 0);
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f8f29, roughness: 0.8 });
      const stemInst = new THREE.InstancedMesh(stemGeom, stemMat, flowerMatrices.length);

      const petalGeom = new THREE.DodecahedronGeometry(0.11, 0);
      petalGeom.scale(1.15, 0.55, 1.15);
      petalGeom.translate(0, 0.30, 0);
      const petalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
      const petalInst = new THREE.InstancedMesh(petalGeom, petalMat, flowerMatrices.length);

      for (let i = 0; i < flowerMatrices.length; i++) {
        stemInst.setMatrixAt(i, flowerMatrices[i]);
        petalInst.setMatrixAt(i, flowerMatrices[i]);
        petalInst.setColorAt(i, flowerColors[i]);
      }
      stemInst.instanceMatrix.needsUpdate = true;
      petalInst.instanceMatrix.needsUpdate = true;
      if (petalInst.instanceColor) petalInst.instanceColor.needsUpdate = true;
      stemInst.computeBoundingSphere();
      petalInst.computeBoundingSphere();
      stemInst.frustumCulled = false;
      petalInst.frustumCulled = false;

      this.scene.add(stemInst, petalInst);
      this.natureMeshes.push(stemInst, petalInst);
    }

    // 3. 小石 (InstancedMesh)
    if (pebbleMatrices.length > 0) {
      const pebGeom = new THREE.DodecahedronGeometry(0.18, 0);
      const pebMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
      const pebInst = new THREE.InstancedMesh(pebGeom, pebMat, pebbleMatrices.length);
      for (let i = 0; i < pebbleMatrices.length; i++) {
        pebInst.setMatrixAt(i, pebbleMatrices[i]);
        pebInst.setColorAt(i, pebbleColors[i]);
      }
      pebInst.instanceMatrix.needsUpdate = true;
      if (pebInst.instanceColor) pebInst.instanceColor.needsUpdate = true;
      pebInst.computeBoundingSphere();
      pebInst.frustumCulled = false;
      pebInst.receiveShadow = false;
      this.scene.add(pebInst);
      this.natureMeshes.push(pebInst);
    }
  }

  createGrassTuftGeometry() {
    // 3枚交差の立体草ブレード（頂点数最小・両面描画）
    const positions = [];
    const normals = [];
    const blades = [
      { angle: 0, tilt: 0.14, h: 0.46, w: 0.085 },
      { angle: 2.1, tilt: 0.18, h: 0.38, w: 0.075 },
      { angle: 4.2, tilt: 0.16, h: 0.42, w: 0.08 }
    ];
    for (const b of blades) {
      const cos = Math.cos(b.angle);
      const sin = Math.sin(b.angle);
      const hw = b.w * 0.5;
      const x0 = -cos * hw;
      const z0 = -sin * hw;
      const x1 = cos * hw;
      const z1 = sin * hw;
      const xt = -sin * b.tilt;
      const zt = cos * b.tilt;
      positions.push(x0, 0, z0, x1, 0, z1, xt, b.h, zt);
      const nx = -sin;
      const nz = cos;
      normals.push(nx, 0.25, nz, nx, 0.25, nz, nx, 0.45, nz);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return geom;
  }

  // セーブデータのロード時などに3D地形・海面・自然プロップを安全に再構築
  rebuildIsland(world) {
    if (this.terrainMesh) {
      this.scene.remove(this.terrainMesh);
      if (this.terrainMesh.geometry) this.terrainMesh.geometry.dispose();
      if (this.terrainMesh.material) this.terrainMesh.material.dispose();
      this.terrainMesh = null;
    }
    if (this.oceanMesh) {
      this.scene.remove(this.oceanMesh);
      if (this.oceanMesh.geometry) this.oceanMesh.geometry.dispose();
      if (this.oceanMesh.material) this.oceanMesh.material.dispose();
      this.oceanMesh = null;
    }
    for (const m of this.natureMeshes) {
      this.scene.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (m.material) m.material.dispose();
    }
    this.natureMeshes = [];
    for (const d of this.islandDisposables) {
      if (d && typeof d.dispose === 'function') d.dispose();
    }
    this.islandDisposables = [];
    this.waterNormalTex = null;
    this.oceanUniforms = null;
    this.grassUniforms = null;

    this.buildIsland(world);
  }

  // エンティティメッシュを一括クリア（ロード／ニューゲーム用）
  clearAllEntityMeshes() {
    const maps = [
      this.resourceMeshes,
      this.buildingMeshes,
      this.animalMeshes,
      this.enemyMeshes,
      this.droppedItemMeshes
    ];
    for (const map of maps) {
      for (const mesh of map.values()) {
        this.scene.remove(mesh);
      }
      map.clear();
    }
    if (this.particleInstancedMesh) {
      this.particleInstancedMesh.count = 0;
    }
    if (this.weatherInstancedMesh) {
      this.weatherInstancedMesh.count = 0;
      this.weatherInstancedMesh.visible = false;
    }
    if (this.popupPool) {
      for (const sp of this.popupPool) sp.visible = false;
    }
    this.hoveredObject = null;
    this.setCameraMode('spirit');
  }

  // 2D座標から3D地形の高さを滑らかにサンプリング（サブディバイド地形と完全一致）
  getTerrainHeight(worldX2D, worldY2D, world) {
    if (this.heightGrid && this.terrainSegsX > 0 && world && world.tiles) {
      const gx = (worldX2D / (this.terrainWidth * TILE_SIZE)) * this.terrainSegsX;
      const gz = (worldY2D / (this.terrainHeight * TILE_SIZE)) * this.terrainSegsZ;
      const ix0 = Math.max(0, Math.min(this.terrainSegsX - 1, Math.floor(gx)));
      const iz0 = Math.max(0, Math.min(this.terrainSegsZ - 1, Math.floor(gz)));
      const ix1 = ix0 + 1;
      const iz1 = iz0 + 1;
      const fx = Math.max(0, Math.min(1, gx - ix0));
      const fz = Math.max(0, Math.min(1, gz - iz0));
      const cols = this.terrainSegsX + 1;
      const h00 = this.heightGrid[iz0 * cols + ix0];
      const h10 = this.heightGrid[iz0 * cols + ix1];
      const h01 = this.heightGrid[iz1 * cols + ix0];
      const h11 = this.heightGrid[iz1 * cols + ix1];
      return (h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz;
    }

    if (!world || !world.isValidTile) return 0.5;
    const tx = Math.floor(worldX2D / TILE_SIZE);
    const ty = Math.floor(worldY2D / TILE_SIZE);
    if (!world.isValidTile(tx, ty)) return 0;

    const biome = world.getTile(tx, ty);
    switch (biome) {
      case BIOMES.DEEP_WATER: return -2.5;
      case BIOMES.WATER: return -0.4;
      case BIOMES.SAND: return 0.35;
      case BIOMES.GRASS: return 0.85;
      case BIOMES.FOREST: return 1.25;
      case BIOMES.MOUNTAIN: return 2.8;
      case BIOMES.DESERT: return 0.65;
      case BIOMES.SAVANNA: return 0.82;
      case BIOMES.SWAMP: return 0.26;
      case BIOMES.AUTUMN_FOREST: return 1.28;
      case BIOMES.SNOW: return 1.45;
      case BIOMES.VOLCANIC: return 2.3;
      default: return 0.5;
    }
  }

  // 昼夜サイクルと天候ライティング・大気・シェーダー更新
  updateLighting(world, dt, player = null) {
    this.currentWorld = world;
    const time = world.timeOfDay;
    const pX = this.player3D.root.position.x;
    const pZ = this.player3D.root.position.z;

    const cfg = interpolateDayNightConfig(time);

    // プレイヤー現在地の有効天候に応じて環境パラメータを滑らかに補間
    const effWeather = (world && world.getEffectiveWeather)
      ? world.getEffectiveWeather(player ? player.x : undefined, player ? player.y : undefined)
      : ((world && world.weather) || 'clear');

    const wTargets = {
      clear:     { sunMult: 1.00, fogNearMult: 1.00, fogFarMult: 1.00, cloudOpacity: 0.85, darkSkyMix: 0.00, fogTintMix: 0.00, snowSkyMix: 0.00, sandMix: 0.00, precipRain: 0.00, precipSnow: 0.00, precipSand: 0.00 },
      cloudy:    { sunMult: 0.68, fogNearMult: 0.86, fogFarMult: 0.84, cloudOpacity: 0.96, darkSkyMix: 0.35, fogTintMix: 0.15, snowSkyMix: 0.00, sandMix: 0.00, precipRain: 0.00, precipSnow: 0.00, precipSand: 0.00 },
      fog:       { sunMult: 0.72, fogNearMult: 0.30, fogFarMult: 0.42, cloudOpacity: 0.92, darkSkyMix: 0.15, fogTintMix: 0.72, snowSkyMix: 0.00, sandMix: 0.00, precipRain: 0.00, precipSnow: 0.00, precipSand: 0.00 },
      rain:      { sunMult: 0.44, fogNearMult: 0.66, fogFarMult: 0.66, cloudOpacity: 1.00, darkSkyMix: 0.72, fogTintMix: 0.25, snowSkyMix: 0.00, sandMix: 0.00, precipRain: 0.85, precipSnow: 0.00, precipSand: 0.00 },
      storm:     { sunMult: 0.26, fogNearMult: 0.48, fogFarMult: 0.52, cloudOpacity: 1.00, darkSkyMix: 0.92, fogTintMix: 0.18, snowSkyMix: 0.00, sandMix: 0.00, precipRain: 1.00, precipSnow: 0.00, precipSand: 0.00 },
      snow:      { sunMult: 0.74, fogNearMult: 0.54, fogFarMult: 0.60, cloudOpacity: 0.95, darkSkyMix: 0.18, fogTintMix: 0.20, snowSkyMix: 0.65, sandMix: 0.00, precipRain: 0.00, precipSnow: 1.00, precipSand: 0.00 },
      sandstorm: { sunMult: 0.56, fogNearMult: 0.32, fogFarMult: 0.44, cloudOpacity: 0.72, darkSkyMix: 0.10, fogTintMix: 0.00, snowSkyMix: 0.00, sandMix: 0.85, precipRain: 0.00, precipSnow: 0.00, precipSand: 1.00 }
    }[effWeather] || { sunMult: 1.00, fogNearMult: 1.00, fogFarMult: 1.00, cloudOpacity: 0.85, darkSkyMix: 0, fogTintMix: 0, snowSkyMix: 0, sandMix: 0, precipRain: 0, precipSnow: 0, precipSand: 0 };

    const wv = this._weatherVisual;
    const damp = 1 - Math.exp(-1.6 * Math.min(dt || 0.016, 0.2));
    for (const k in wTargets) {
      wv[k] += (wTargets[k] - wv[k]) * damp;
    }

    // 時間帯ベースの空・霧・太陽色を天候で変調
    if (wv.darkSkyMix > 0.005) {
      _weatherColorTarget.setHex(0x3a4a62).lerp(_tmpColorA.setHex(0x111827), cfg.nightFactor);
      cfg.skyColor.lerp(_weatherColorTarget, wv.darkSkyMix * 0.78);
      cfg.fogColor.lerp(_weatherColorTarget, wv.darkSkyMix * 0.78);
      _weatherColorTarget.setHex(0x243146).lerp(_tmpColorA.setHex(0x090d16), cfg.nightFactor);
      cfg.zenithColor.lerp(_weatherColorTarget, wv.darkSkyMix * 0.82);
      cfg.cloudColor.lerp(_tmpColorA.setHex(0x475569), wv.darkSkyMix * 0.75);
    }
    if (wv.fogTintMix > 0.005) {
      _weatherColorTarget.setHex(0xcbd5e1).lerp(_tmpColorA.setHex(0x334155), cfg.nightFactor);
      cfg.skyColor.lerp(_weatherColorTarget, wv.fogTintMix * 0.72);
      cfg.fogColor.lerp(_weatherColorTarget, wv.fogTintMix * 0.86);
      cfg.zenithColor.lerp(_weatherColorTarget, wv.fogTintMix * 0.55);
    }
    if (wv.snowSkyMix > 0.005) {
      _weatherColorTarget.setHex(0xdbeafe).lerp(_tmpColorA.setHex(0x273549), cfg.nightFactor);
      cfg.skyColor.lerp(_weatherColorTarget, wv.snowSkyMix * 0.65);
      cfg.fogColor.lerp(_weatherColorTarget, wv.snowSkyMix * 0.72);
      cfg.zenithColor.lerp(_weatherColorTarget, wv.snowSkyMix * 0.5);
    }
    if (wv.sandMix > 0.005) {
      _weatherColorTarget.setHex(0xd4a36a).lerp(_tmpColorA.setHex(0x4a3520), cfg.nightFactor);
      cfg.skyColor.lerp(_weatherColorTarget, wv.sandMix * 0.78);
      cfg.fogColor.lerp(_weatherColorTarget, wv.sandMix * 0.88);
      cfg.zenithColor.lerp(_weatherColorTarget, wv.sandMix * 0.62);
    }

    const lightningBoost = (effWeather === 'storm' && world.lightningFlash > 0) ? world.lightningFlash : 0;
    if (lightningBoost > 0.01) {
      _weatherColorTarget.setHex(0xdbeafe);
      cfg.skyColor.lerp(_weatherColorTarget, lightningBoost * 0.55);
      cfg.fogColor.lerp(_weatherColorTarget, lightningBoost * 0.42);
    }

    cfg.fogNear *= wv.fogNearMult;
    cfg.fogFar *= wv.fogFarMult;
    const overcastCover = Math.min(1, wv.darkSkyMix + wv.fogTintMix * 0.85 + wv.snowSkyMix * 0.7 + wv.sandMix * 0.85);
    cfg.starOpacity *= Math.max(0, 1 - overcastCover * 0.95);

    if (this.skyDomeGroup) {
      this.skyDomeGroup.position.set(pX, 0, pZ);
    }

    // 太陽と月の天球軌道
    const sunAngle = ((time - 6.0) / 24.0) * Math.PI * 2;
    const orbitRadius = 165;
    const orbitDepth = 48;

    const sunX = Math.cos(sunAngle) * orbitRadius;
    const sunY = Math.sin(sunAngle) * orbitRadius;
    const sunZ = Math.cos(sunAngle * 0.5) * orbitDepth;

    const moonAngle = sunAngle + Math.PI;
    const moonX = Math.cos(moonAngle) * orbitRadius;
    const moonY = Math.sin(moonAngle) * orbitRadius;
    const moonZ = Math.cos(moonAngle * 0.5) * orbitDepth;

    if (this.skyUniforms) {
      this.skyUniforms.uZenithColor.value.copy(cfg.zenithColor);
      this.skyUniforms.uHorizonColor.value.copy(cfg.skyColor);
      this.skyUniforms.uSunDir.value.set(sunX, sunY, sunZ).normalize();
      this.skyUniforms.uSunColor.value.copy(cfg.sunColor);
      this.skyUniforms.uSunGlow.value = Math.max(0.0, Math.min(1.0, (sunY + 15) / 45)) * wv.sunMult;
    }

    if (this.sunGroup) {
      this.sunGroup.position.set(sunX, sunY, sunZ);
      this.sunGroup.lookAt(pX, 0, pZ);
      this.sunMat.color.copy(cfg.sunColor);
      this.sunHaloMat.color.copy(cfg.sunColor);
      this.sunGroup.visible = (sunY > -14) && (overcastCover < 0.65);
    }

    if (this.moonGroup) {
      this.moonGroup.position.set(moonX, moonY, moonZ);
      this.moonGroup.lookAt(pX, 0, pZ);
      this.moonGroup.visible = (moonY > -14) && (overcastCover < 0.72);
    }

    // 3D 雲のドリフト & 時間帯・天候色調
    if (this.clouds && this.cloudMat) {
      this.cloudMat.color.copy(cfg.cloudColor);
      this.cloudMat.opacity = Math.min(0.96, wv.cloudOpacity - cfg.nightFactor * 0.22);
      const windSpeed = world.windStrength || 1.0;
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        c.position.x += c.userData.speed * windSpeed * dt;
        if (c.position.x > 180) c.position.x = -180;
      }
    }

    if (this.starMat) {
      const twinkle = Math.sin(performance.now() * 0.003) * 0.06;
      this.starMat.opacity = Math.max(0.0, Math.min(1.0, cfg.starOpacity + twinkle));
      this.starPoints.visible = (this.starMat.opacity > 0.01);
    }

    // 主太陽光
    this.sunLight.position.set(pX + sunX * 0.6, Math.max(8.0, sunY * 0.6), pZ + sunZ * 0.6);
    this.sunLight.target.position.set(pX, 0, pZ);
    this.sunLight.target.updateMatrixWorld();
    this.sunLight.color.copy(cfg.sunColor);
    this.sunLight.intensity = cfg.sunIntensity * wv.sunMult + lightningBoost * 1.8;
    this.sunLight.castShadow = (!this.isSoftwareGl && sunY > -2.0 && this.sunLight.intensity > 0.22);

    // 逆光側のクール・リム／フィルライト
    if (this.fillLight) {
      this.fillLight.position.set(pX - sunX * 0.45, 22, pZ - sunZ * 0.45);
      this.fillLight.target.position.set(pX, 0, pZ);
      this.fillLight.target.updateMatrixWorld();
      this.fillLight.intensity = 0.18 * (1 - cfg.nightFactor * 0.45) * Math.max(0.5, wv.sunMult);
    }

    // 月光
    this.moonLight.position.set(pX + moonX * 0.5, Math.max(22.0, moonY * 0.5), pZ + moonZ * 0.5);
    this.moonLight.target.position.set(pX, 0, pZ);
    this.moonLight.target.updateMatrixWorld();
    this.moonLight.color.copy(cfg.moonColor);
    this.moonLight.intensity = cfg.moonIntensity * (1 - overcastCover * 0.45);

    // 環境光・半球光・IBL強度
    this.ambientLight.color.copy(cfg.ambientColor);
    this.ambientLight.intensity = cfg.ambientIntensity + lightningBoost * 0.95;
    this.hemiLight.color.copy(cfg.hemiSkyColor);
    this.hemiLight.groundColor.copy(cfg.hemiGroundColor);
    this.hemiLight.intensity = cfg.hemiIntensity * (0.72 + 0.28 * wv.sunMult) + lightningBoost * 0.65;
    this.scene.environmentIntensity = cfg.envIntensity * (0.65 + 0.35 * wv.sunMult);

    this.scene.background.copy(cfg.skyColor);
    this.scene.fog.color.copy(cfg.fogColor);
    this.scene.fog.near = cfg.fogNear;
    this.scene.fog.far = cfg.fogFar;

    if (this.playerNightLight) {
      this.playerNightLight.intensity = Math.max(cfg.nightFactor * 0.85, overcastCover * 0.35);
      this.playerNightLight.color.setHex(0xa8ccf5);
      this.playerNightLight.distance = 24;
    }
    if (this.cameraLight) {
      this.cameraLight.intensity = cfg.nightFactor * 0.45;
      this.cameraLight.color.setHex(0x9ec0ea);
      this.cameraLight.distance = 45;
    }

    // 海面波と法線スクロール & 草の風シェーダー更新
    if (this.oceanMesh) {
      const waveAmp = 0.05 * (world.windStrength || 1.0);
      this.oceanMesh.position.y = 0.06 + Math.sin(performance.now() * 0.0015 * (world.windStrength || 1.0)) * waveAmp;
    }
    if (this.oceanUniforms) {
      this.oceanUniforms.uTime.value += dt * (0.85 + 0.35 * (world.windStrength || 1.0));
    }
    if (this.waterNormalTex) {
      const ws = world.windStrength || 1.0;
      this.waterNormalTex.offset.x = (this.waterNormalTex.offset.x + dt * 0.028 * ws) % 1;
      this.waterNormalTex.offset.y = (this.waterNormalTex.offset.y + dt * 0.018 * ws) % 1;
    }
    if (this.grassUniforms) {
      this.grassUniforms.uWindTime.value = world.windTime || performance.now() * 0.0015;
    }
  }

  // 二人称（Second-Person）カメラの更新（ゼロアロケーション・指数ダンピング）
  updateSecondPersonCamera(player, allEnemies, allAnimals, dt) {
    const px = player.x * WORLD_SCALE;
    const pz = player.y * WORLD_SCALE;
    const py = this.player3D.root.position.y;
    _tmpVec3.set(px, py + 1.2, pz);

    if (this.cameraMode === 'creature' && this.cameraTargetEntity) {
      const ent = this.cameraTargetEntity;
      if (ent.hp <= 0) {
        this.setCameraMode('spirit');
        return;
      }

      const ex = ent.x * WORLD_SCALE;
      const ez = ent.y * WORLD_SCALE;
      const ey = this.getTerrainHeight(ent.x, ent.y, this.currentWorld) + 1.2;

      this.camera.position.set(ex, ey, ez);
      this.camera.lookAt(_tmpVec3);
      this.spiritModel.visible = false;
      return;
    }

    this.spiritModel.visible = false;

    const smoothZoom = 1 - Math.exp(-8.0 * dt);
    this.spiritDistance += (this.targetDistance - this.spiritDistance) * smoothZoom;

    const hDist = this.spiritDistance * Math.cos(this.spiritPitch);
    const vDist = this.spiritDistance * Math.sin(this.spiritPitch) + this.spiritHeightOffset;
    const bob = Math.sin(performance.now() * 0.003) * 0.35;

    _tmpVec3B.set(
      px + Math.sin(this.spiritAngle) * hDist,
      py + vDist + bob,
      pz + Math.cos(this.spiritAngle) * hDist
    );

    const smoothCam = 1 - Math.exp(-9.0 * dt);
    this.camera.position.lerp(_tmpVec3B, smoothCam);
    this.camera.lookAt(_tmpVec3);
  }

  // 二人称カメラモード切替（[V]キー押下時など）
  toggleCameraMode(allEnemies, allAnimals, player) {
    if (this.cameraMode === 'spirit') {
      const candidates = [...allEnemies, ...allAnimals].filter(e => e.hp > 0);
      if (candidates.length > 0) {
        candidates.sort((a, b) => {
          const da = Math.hypot(a.x - player.x, a.y - player.y);
          const db = Math.hypot(b.x - player.x, b.y - player.y);
          return da - db;
        });

        this.cameraTargetEntity = candidates[0];
        this.cameraMode = 'creature';

        const nameMap = {
          wolf: '🐺 オオカミ (Wolf)',
          zombie: '🧟 ゾンビ (Zombie)',
          deer: '🦌 シカ (Deer)',
          rabbit: '🐇 ウサギ (Rabbit)'
        };
        this.cameraTargetName = nameMap[this.cameraTargetEntity.type] || '野性生物 (Creature)';
        return { mode: 'creature', name: this.cameraTargetName };
      }
    }

    this.cameraMode = 'spirit';
    this.cameraTargetEntity = null;
    this.cameraTargetName = '守護精霊 ナビ (Guardian Spirit)';
    return { mode: 'spirit', name: this.cameraTargetName };
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
    if (mode === 'spirit') {
      this.cameraTargetEntity = null;
      this.cameraTargetName = '守護精霊 ナビ (Guardian Spirit)';
    }
  }

  // プレイヤー 3D のアニメーションと同期
  updatePlayer(player, world, dt) {
    const root = this.player3D.root;

    const px = player.x * WORLD_SCALE;
    const pz = player.y * WORLD_SCALE;
    const py = this.getTerrainHeight(player.x, player.y, world);
    root.position.set(px, py, pz);
    root.rotation.y = -player.angle + Math.PI / 2;

    const held = player.getHeldItem();
    const heldId = held ? held.id : null;

    if (this.player3D.currentHeldId !== heldId) {
      this.player3D.currentHeldId = heldId;
      while (this.player3D.toolSlot.children.length > 0) {
        this.player3D.toolSlot.remove(this.player3D.toolSlot.children[0]);
      }
      if (heldId) {
        const mesh = createHeldToolMesh(heldId);
        this.player3D.toolSlot.add(mesh);
      }
    }

    if (heldId === 'torch') {
      this.player3D.torchLight.intensity = 2.0 + Math.sin(performance.now() * 0.009) * 0.3;
    } else {
      this.player3D.torchLight.intensity = 0;
    }

    const breath = Math.sin(performance.now() * 0.003) * 0.02;
    this.player3D.bodyGroup.position.y = breath;

    if (player.isMoving) {
      player.walkAnimTime += dt * 10;
      const swing = Math.sin(player.walkAnimTime) * 0.6;
      this.player3D.leftLeg.rotation.x = swing;
      this.player3D.rightLeg.rotation.x = -swing;
      this.player3D.leftArm.rotation.x = -swing * 0.8;
      if (!player.isAttacking) {
        this.player3D.rightArm.rotation.x = swing * 0.8;
      }
      this.player3D.bodyGroup.position.y = Math.abs(Math.sin(player.walkAnimTime)) * 0.06;
      if (this.player3D.headGroup) {
        this.player3D.headGroup.rotation.y = Math.sin(player.walkAnimTime * 0.5) * 0.08;
      }
    } else {
      this.player3D.leftLeg.rotation.x *= 0.8;
      this.player3D.rightLeg.rotation.x *= 0.8;
      this.player3D.leftArm.rotation.x *= 0.8;
      if (!player.isAttacking) {
        this.player3D.rightArm.rotation.x *= 0.8;
      }
      if (this.player3D.headGroup) {
        this.player3D.headGroup.rotation.y *= 0.8;
      }
    }

    if (player.isAttacking) {
      const progress = player.swingProgress;
      const armAngle = -Math.sin(progress * Math.PI) * 1.6;
      this.player3D.rightArm.rotation.x = armAngle;
    } else if (player.isFishing) {
      this.player3D.rightArm.rotation.x = -0.85 + Math.sin(performance.now() * 0.004) * 0.04;
    }
  }

  // 自然リソースの 3D メッシュ同期（プレイヤー周囲のみ距離ストリーミング＋近距離風揺れ）
  syncResources(resources, world, dt, player = null) {
    this.currentWorld = world;
    const epoch = ++this._syncEpoch;

    const centerX = player ? player.x : (this.player3D.root.position.x / WORLD_SCALE);
    const centerY = player ? player.y : (this.player3D.root.position.z / WORLD_SCALE);

    const ENTER_DIST_SQ = 1600 * 1600; // 約61.5 3Dユニット（フォグ境界に一致）
    const SWAY_DIST_SQ = 950 * 950;   // 約36.5 3Dユニット
    const DESTROY_CHECK_DIST_SQ = 1520 * 1520;

    const useSpatial = Boolean(world && world.getNearbyResources && resources === world.resources);
    const list = useSpatial ? world.getNearbyResources(centerX, centerY, 1750) : resources;

    const now = performance.now();
    const wind = (world && world.windTime) || now * 0.0015;

    for (let i = 0; i < list.length; i++) {
      const res = list[i];
      if (!res || res.hp <= 0) continue;

      const dx = res.x - centerX;
      const dy = res.y - centerY;
      const distSq = dx * dx + dy * dy;
      if (distSq > ENTER_DIST_SQ) continue;

      let mesh = this.resourceMeshes.get(res.id);
      if (!mesh) {
        if (res.type === 'tree') {
          mesh = createTreeModel(res.seed, res.variant || 'normal');
        } else if (res.type === 'rock' || res.type === 'iron_rock') {
          mesh = createRockModel(res.type, res.seed, res.variant || 'normal');
        } else if (res.type === 'cactus') {
          mesh = createCactusModel(res.seed);
        } else if (res.type === 'berry_bush') {
          mesh = createBushModel(res.hasBerries);
        } else if (res.type && res.type.startsWith('wild_')) {
          mesh = createWildCropModel(res.type, res.seed);
        } else {
          mesh = createBiomeNodeModel(res.type, res.seed || 0);
        }
        if (!mesh) continue;

        const rx = res.x * WORLD_SCALE;
        const rz = res.y * WORLD_SCALE;
        const ry = this.getTerrainHeight(res.x, res.y, world);
        mesh.position.set(rx, ry, rz);
        Object.assign(mesh.userData, { id: res.id, type: res.type, entity: res, _inScene: false });
        this.resourceMeshes.set(res.id, mesh);
      }

      mesh.userData._syncEpoch = epoch;
      if (!mesh.userData._inScene) {
        this.scene.add(mesh);
        mesh.userData._inScene = true;
      }

      if (res.shake > 0) {
        mesh.rotation.z = Math.sin(now * 0.05) * 0.15;
      } else if (mesh.rotation.z !== 0) {
        mesh.rotation.z = 0;
      }

      // 木の葉冠の自然な風揺れ（近距離のみ計算）
      if (distSq < SWAY_DIST_SQ && res.type === 'tree' && mesh.userData.canopyGroup) {
        const swayPhase = wind * 1.4 + (res.swayOffset || res.seed || res.x * 0.05);
        mesh.userData.canopyGroup.rotation.z = Math.sin(swayPhase) * 0.045;
        mesh.userData.canopyGroup.rotation.x = Math.cos(swayPhase * 0.75) * 0.03;
      }

      if (res.type === 'berry_bush' && mesh.berriesGroup) {
        mesh.berriesGroup.visible = res.hasBerries;
      }
    }

    // 範囲外メッシュをシーンから切り離し（破壊済み・超過キャッシュは破棄）
    for (const [id, mesh] of this.resourceMeshes.entries()) {
      if (mesh.userData._syncEpoch === epoch) continue;
      if (mesh.userData._inScene) {
        this.scene.remove(mesh);
        mesh.userData._inScene = false;
      }
      const ent = mesh.userData.entity;
      if (!ent || ent.hp <= 0) {
        this.resourceMeshes.delete(id);
        continue;
      }
      const dx = ent.x - centerX;
      const dy = ent.y - centerY;
      if (dx * dx + dy * dy < DESTROY_CHECK_DIST_SQ) {
        // 近傍クエリ範囲内なのに見つからない場合はワールドから削除されたリソース
        this.resourceMeshes.delete(id);
      }
    }

    if (this.resourceMeshes.size > this.maxCachedResources) {
      let excess = this.resourceMeshes.size - this.maxCachedResources;
      for (const [id, mesh] of this.resourceMeshes.entries()) {
        if (excess <= 0) break;
        if (!mesh.userData._inScene) {
          this.resourceMeshes.delete(id);
          excess--;
        }
      }
    }
  }

  // 建築物の 3D メッシュ同期（ゼロアロケーション＋遠方光源カリング）
  syncBuildings(buildings, world, dt, player = null) {
    const epoch = ++this._syncEpoch;
    const now = performance.now();
    const centerX = player ? player.x : (this.player3D.root.position.x / WORLD_SCALE);
    const centerY = player ? player.y : (this.player3D.root.position.z / WORLD_SCALE);
    const LIGHT_DIST_SQ = 950 * 950; // 約36.5 3Dユニット

    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      b._uniqueId = b._uniqueId || `b_${b.type}_${b.x}_${b.y}`;
      let mesh = this.buildingMeshes.get(b._uniqueId);
      if (!mesh) {
        mesh = createBuildingModel(b.type);
        const bx = b.x * WORLD_SCALE;
        const bz = b.y * WORLD_SCALE;
        const by = this.getTerrainHeight(b.x, b.y, world);
        mesh.position.set(bx, by, bz);
        mesh.rotation.y = b.rotation || 0;
        Object.assign(mesh.userData, { type: b.type, entity: b });

        this.scene.add(mesh);
        this.buildingMeshes.set(b._uniqueId, mesh);
      } else {
        mesh.rotation.y = b.rotation || 0;
      }
      mesh.userData._syncEpoch = epoch;

      if (mesh.fireMesh) {
        const pulse = Math.sin(now * 0.012 + b.x);
        mesh.fireMesh.scale.y = 0.85 + pulse * 0.25;
        mesh.fireMesh.scale.x = 0.94 + Math.cos(now * 0.014 + b.y) * 0.1;
        mesh.fireMesh.scale.z = mesh.fireMesh.scale.x;
      }
      if (mesh.light) {
        const dx = b.x - centerX;
        const dy = b.y - centerY;
        const nearLight = (dx * dx + dy * dy) < LIGHT_DIST_SQ;
        mesh.light.visible = nearLight;
        if (nearLight) {
          const baseInt = b.type === 'campfire' ? 2.6 : (b.type === 'glow_lantern' ? 2.3 : 1.9);
          const amp = b.type === 'glow_lantern' ? 0.25 : 0.45;
          mesh.light.intensity = baseInt + Math.sin(now * 0.01 + b.y) * amp;
        }
      }

      if (b.type === 'door' && mesh.doorPivot) {
        const targetRot = b.isOpen ? Math.PI / 2 : 0;
        mesh.doorPivot.rotation.y += (targetRot - mesh.doorPivot.rotation.y) * Math.min(1, dt * 10);
      }

      if (b.type === 'chest' && mesh.lidPivot) {
        const isOpen = b._isOpenedModal;
        const targetRot = isOpen ? -Math.PI / 2.2 : 0;
        mesh.lidPivot.rotation.x += (targetRot - mesh.lidPivot.rotation.x) * Math.min(1, dt * 10);
      }

      if (b.type === 'farmland') {
        updateFarmlandModel(mesh, b);
      }
    }

    for (const [key, mesh] of this.buildingMeshes.entries()) {
      if (mesh.userData._syncEpoch !== epoch) {
        this.scene.remove(mesh);
        this.buildingMeshes.delete(key);
      }
    }
  }

  // 動物の 3D メッシュ同期（シカの4足歩行＋ウサギの跳躍アニメーション）
  syncAnimals(animals, world, dt) {
    const epoch = ++this._syncEpoch;
    const now = performance.now();

    for (let i = 0; i < animals.length; i++) {
      const a = animals[i];
      a._uniqueId = a._uniqueId || `a_${a.type}_${i}_${a.spawnTime || now}`;
      let mesh = this.animalMeshes.get(a._uniqueId);
      if (!mesh) {
        mesh = createAnimalModel(a.type);
        Object.assign(mesh.userData, { type: a.type, entity: a, walkPhase: Math.random() * 6 });
        this.scene.add(mesh);
        this.animalMeshes.set(a._uniqueId, mesh);
      }
      mesh.userData._syncEpoch = epoch;

      const ax = a.x * WORLD_SCALE;
      const az = a.y * WORLD_SCALE;
      const ay = this.getTerrainHeight(a.x, a.y, world);
      mesh.position.set(ax, ay, az);
      const aAngle = (typeof a.angle === 'number' && !isNaN(a.angle)) ? a.angle : (a.facing < 0 ? Math.PI : 0);
      mesh.rotation.y = -aAngle + Math.PI / 2;

      if (a.type === 'rabbit') {
        if (a.isMoving) {
          mesh.userData.walkPhase += dt * 12;
          const hop = Math.abs(Math.sin(mesh.userData.walkPhase));
          mesh.position.y += hop * 0.36;
          mesh.rotation.x = Math.cos(mesh.userData.walkPhase) * 0.16;
        } else {
          mesh.rotation.x *= 0.85;
        }
      } else if (a.type === 'deer' && mesh.userData.legs && mesh.userData.legs.length >= 4) {
        const legs = mesh.userData.legs;
        if (a.isMoving) {
          mesh.userData.walkPhase += dt * 10;
          const swing = Math.sin(mesh.userData.walkPhase) * 0.52;
          legs[0].rotation.x = swing;
          legs[1].rotation.x = -swing;
          legs[2].rotation.x = -swing;
          legs[3].rotation.x = swing;
        } else {
          for (let l = 0; l < legs.length; l++) legs[l].rotation.x *= 0.85;
        }
      }
    }

    for (const [key, mesh] of this.animalMeshes.entries()) {
      if (mesh.userData._syncEpoch !== epoch) {
        this.scene.remove(mesh);
        this.animalMeshes.delete(key);
      }
    }
  }

  // 敵モンスターの 3D メッシュ同期（四肢歩行・ゾンビ腕揺れ）
  syncEnemies(enemies, world, dt) {
    const epoch = ++this._syncEpoch;
    const now = performance.now();

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      e._uniqueId = e._uniqueId || `e_${e.type}_${i}_${e.spawnTime || now}`;
      let mesh = this.enemyMeshes.get(e._uniqueId);
      if (!mesh) {
        mesh = createEnemyModel(e.type);
        Object.assign(mesh.userData, {
          type: e.type,
          entity: e,
          prevX: e.x,
          prevY: e.y,
          walkPhase: Math.random() * 6
        });
        this.scene.add(mesh);
        this.enemyMeshes.set(e._uniqueId, mesh);
      }
      mesh.userData._syncEpoch = epoch;

      const ex = e.x * WORLD_SCALE;
      const ez = e.y * WORLD_SCALE;
      const ey = this.getTerrainHeight(e.x, e.y, world);
      mesh.position.set(ex, ey, ez);

      const movedDist = Math.hypot(e.x - (mesh.userData.prevX ?? e.x), e.y - (mesh.userData.prevY ?? e.y));
      mesh.userData.prevX = e.x;
      mesh.userData.prevY = e.y;
      const isMoving = movedDist > 0.08;

      const eAngle = (typeof e.angle === 'number' && !isNaN(e.angle)) ? e.angle : (e.facing < 0 ? Math.PI : 0);
      mesh.rotation.y = -eAngle + Math.PI / 2;

      if (mesh.userData.legs && mesh.userData.legs.length >= 2) {
        const legs = mesh.userData.legs;
        if (isMoving) {
          mesh.userData.walkPhase += dt * (e.type === 'wolf' ? 14 : 7.5);
          const swing = Math.sin(mesh.userData.walkPhase) * (e.type === 'wolf' ? 0.58 : 0.45);
          if (e.type === 'wolf' && legs.length >= 4) {
            legs[0].rotation.x = swing;
            legs[1].rotation.x = -swing;
            legs[2].rotation.x = -swing;
            legs[3].rotation.x = swing;
          } else {
            legs[0].rotation.x = swing;
            legs[1].rotation.x = -swing;
          }
        } else {
          for (let l = 0; l < legs.length; l++) legs[l].rotation.x *= 0.85;
        }
      }

      if (e.type === 'zombie' && mesh.userData.arms && mesh.userData.arms.length >= 2) {
        const sway = Math.sin((mesh.userData.walkPhase || 0) * 0.8 + now * 0.002) * 0.14;
        mesh.userData.arms[0].rotation.x = sway;
        mesh.userData.arms[1].rotation.x = -sway;
      }

      if (mesh.userData.hpBarGroup) {
        mesh.userData.hpBarGroup.quaternion.copy(this.camera.quaternion);
      }
      if (mesh.userData.hpBarFill) {
        const hpRatio = Math.max(0.001, Math.min(1.0, e.hp / (e.maxHp || 40)));
        mesh.userData.hpBarFill.scale.x = hpRatio;
        mesh.userData.hpBarFill.position.x = -(1.14 * (1.0 - hpRatio)) / 2;
      }

      if (e.hitShake > 0) {
        mesh.position.y = ey + 0.12;
        mesh.position.x = ex + (Math.random() - 0.5) * 0.2;
      }
    }

    for (const [key, mesh] of this.enemyMeshes.entries()) {
      if (mesh.userData._syncEpoch !== epoch) {
        this.scene.remove(mesh);
        this.enemyMeshes.delete(key);
      }
    }
  }

  // ドロップアイテムの 3D メッシュ同期
  syncDroppedItems(droppedItems, world, dt) {
    const epoch = ++this._syncEpoch;

    for (let i = 0; i < droppedItems.length; i++) {
      const d = droppedItems[i];
      d._uniqueId = d._uniqueId || `drop_${d.itemId}_${i}_${d.x}`;
      let mesh = this.droppedItemMeshes.get(d._uniqueId);
      if (!mesh) {
        mesh = createDroppedItemModel(d.itemId);
        Object.assign(mesh.userData, { itemId: d.itemId, entity: d });
        this.scene.add(mesh);
        this.droppedItemMeshes.set(d._uniqueId, mesh);
      }
      mesh.userData._syncEpoch = epoch;

      const dx = d.x * WORLD_SCALE;
      const dz = d.y * WORLD_SCALE;
      const dy = this.getTerrainHeight(d.x, d.y, world) + 0.45 + Math.sin(d.floatTimer) * 0.12;
      mesh.position.set(dx, dy, dz);
      mesh.rotation.y += dt * 2.5;
    }

    for (const [key, mesh] of this.droppedItemMeshes.entries()) {
      if (mesh.userData._syncEpoch !== epoch) {
        this.scene.remove(mesh);
        this.droppedItemMeshes.delete(key);
      }
    }
  }

  // 3D パーティクル（焚き火火の粉、水滴、土煙、収穫スパークル）の同期
  syncParticles(particles, world) {
    if (!this.particleInstancedMesh) return;
    const count = Math.min(particles.length, this.maxParticles);
    this.particleInstancedMesh.count = count;
    if (count === 0) return;

    _tmpQuat.identity();
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const lifeRatio = Math.max(0.05, Math.min(1, p.life / (p.maxLife || 1)));
      const px = p.x * WORLD_SCALE;
      const pz = p.y * WORLD_SCALE;
      const groundH = this.getTerrainHeight(p.x, p.y, world);
      const lift = 0.42 + (1 - lifeRatio) * 1.15;
      const s = ((p.size || 2.5) / 2.5) * lifeRatio;

      _tmpVec3.set(px, groundH + lift, pz);
      _tmpScale.set(s, s, s);
      _tmpMat4.compose(_tmpVec3, _tmpQuat, _tmpScale);
      this.particleInstancedMesh.setMatrixAt(i, _tmpMat4);

      _tmpInstColor.set(p.color || '#ffffff');
      this.particleInstancedMesh.setColorAt(i, _tmpInstColor);
    }
    this.particleInstancedMesh.instanceMatrix.needsUpdate = true;
    if (this.particleInstancedMesh.instanceColor) {
      this.particleInstancedMesh.instanceColor.needsUpdate = true;
    }
  }

  // 環境パーティクル（昼：光塵・花粉 / 夜：きらめくホタル）
  updateAmbientParticles(world, player, dt) {
    if (!this.ambientInstancedMesh || !player) return;
    const isNight = world && world.isNight ? world.isNight() : false;
    const now = performance.now() * 0.001;
    const px = player.x * WORLD_SCALE;
    const pz = player.y * WORLD_SCALE;
    const baseY = this.getTerrainHeight(player.x, player.y, world);

    _tmpQuat.identity();
    for (let i = 0; i < this.maxAmbient; i++) {
      const seed = this.ambientSeeds[i];
      seed.angle += dt * 0.14 * seed.speed;
      const x = px + Math.cos(seed.angle) * seed.dist;
      const z = pz + Math.sin(seed.angle) * seed.dist;
      const y = baseY + seed.height + Math.sin(now * 1.4 * seed.speed + seed.phase) * 0.55;
      const pulse = 0.55 + 0.45 * Math.sin(now * (isNight ? 3.4 : 1.6) + seed.phase);
      const s = seed.scale * pulse * (isNight ? 1.1 : 0.72);

      _tmpVec3.set(x, y, z);
      _tmpScale.set(s, s, s);
      _tmpMat4.compose(_tmpVec3, _tmpQuat, _tmpScale);
      this.ambientInstancedMesh.setMatrixAt(i, _tmpMat4);

      if (isNight) {
        _tmpInstColor.setHex(i % 3 === 0 ? 0xa3e635 : 0xfde047);
      } else {
        _tmpInstColor.setHex(i % 2 === 0 ? 0xfffbeb : 0xd9f99d);
      }
      this.ambientInstancedMesh.setColorAt(i, _tmpInstColor);
    }
    this.ambientInstancedMesh.instanceMatrix.needsUpdate = true;
    if (this.ambientInstancedMesh.instanceColor) {
      this.ambientInstancedMesh.instanceColor.needsUpdate = true;
    }
  }

  // 天候パーティクル（雨・雷雨・雪・砂嵐）のゼロGC更新
  updateWeatherParticles(world, player, dt) {
    if (!this.weatherInstancedMesh || !player) return;

    const wv = this._weatherVisual;
    const maxIntensity = Math.max(wv.precipRain, wv.precipSnow, wv.precipSand);
    if (maxIntensity < 0.03) {
      this.weatherInstancedMesh.visible = false;
      this.weatherInstancedMesh.count = 0;
      return;
    }

    const activeCount = Math.min(this.maxWeatherParticles, Math.max(1, Math.floor(this.maxWeatherParticles * maxIntensity)));
    this.weatherInstancedMesh.visible = true;
    this.weatherInstancedMesh.count = activeCount;

    const px = player.x * WORLD_SCALE;
    const pz = player.y * WORLD_SCALE;
    const baseY = this.getTerrainHeight(player.x, player.y, world);
    const now = performance.now() * 0.001;
    const stepDt = Math.min(dt || 0.016, 0.1);

    const mode = wv.precipSand >= wv.precipRain && wv.precipSand >= wv.precipSnow
      ? 'sand'
      : (wv.precipSnow >= wv.precipRain ? 'snow' : 'rain');

    if (mode === 'rain') {
      const windTilt = (world && world.windStrength > 1.8) ? 0.24 : 0.09;
      _tmpEuler.set(0, 0, windTilt);
      _tmpQuat.setFromEuler(_tmpEuler);
      this.weatherInstancedMesh.material.opacity = 0.62;
    } else if (mode === 'snow') {
      _tmpQuat.identity();
      this.weatherInstancedMesh.material.opacity = 0.82;
    } else {
      _tmpEuler.set(0, 0, Math.PI * 0.42);
      _tmpQuat.setFromEuler(_tmpEuler);
      this.weatherInstancedMesh.material.opacity = 0.58;
    }

    for (let i = 0; i < activeCount; i++) {
      const s = this.weatherSeeds[i];

      if (mode === 'rain') {
        const fallSpeed = 24 * s.speed;
        const windDrift = (world && world.windStrength > 1.8) ? 7.5 : 2.2;
        s.oy -= fallSpeed * stepDt;
        s.ox += windDrift * stepDt;
        if (s.oy < -1) s.oy += 21;
        if (s.ox > 19) s.ox -= 38;
        _tmpVec3.set(px + s.ox, baseY + s.oy, pz + s.oz);
        _tmpScale.set(0.7, 1.15 * s.size, 0.7);
        _tmpInstColor.setHex(i % 2 === 0 ? 0xbae6fd : 0x93c5fd);
      } else if (mode === 'snow') {
        s.oy -= 3.8 * s.speed * stepDt;
        s.ox += Math.sin(now * 1.5 + s.phase) * 1.4 * stepDt;
        s.oz += Math.cos(now * 1.2 + s.phase) * 1.1 * stepDt;
        if (s.oy < -1) s.oy += 21;
        if (s.ox > 19) s.ox -= 38;
        if (s.ox < -19) s.ox += 38;
        _tmpVec3.set(px + s.ox, baseY + s.oy, pz + s.oz);
        _tmpScale.set(2.3 * s.size, 0.16 * s.size, 2.3 * s.size);
        _tmpInstColor.setHex(i % 3 === 0 ? 0xe0f2fe : 0xf8fafc);
      } else {
        // 砂嵐（高速の横風＋砂塵）
        s.ox += 21 * s.speed * stepDt;
        s.oy -= 1.8 * s.speed * stepDt;
        s.oz += Math.sin(now * 3.0 + s.phase) * 2.5 * stepDt;
        if (s.ox > 19) s.ox -= 38;
        if (s.oy < 0) s.oy += 14;
        _tmpVec3.set(px + s.ox, baseY + s.oy, pz + s.oz);
        _tmpScale.set(1.6 * s.size, 0.35 * s.size, 1.6 * s.size);
        _tmpInstColor.setHex(i % 2 === 0 ? 0xe6b87d : 0xd99b52);
      }

      _tmpMat4.compose(_tmpVec3, _tmpQuat, _tmpScale);
      this.weatherInstancedMesh.setMatrixAt(i, _tmpMat4);
      this.weatherInstancedMesh.setColorAt(i, _tmpInstColor);
    }

    this.weatherInstancedMesh.instanceMatrix.needsUpdate = true;
    if (this.weatherInstancedMesh.instanceColor) {
      this.weatherInstancedMesh.instanceColor.needsUpdate = true;
    }
  }

  // 3D ポップアップテキスト（ダメージ・獲得アイテム・水やり表示）
  syncPopups(popups, world) {
    if (!this.popupPool) return;
    const count = Math.min(popups.length, this.popupPool.length);

    for (let i = 0; i < this.popupPool.length; i++) {
      const sprite = this.popupPool[i];
      if (i >= count) {
        sprite.visible = false;
        continue;
      }
      const p = popups[i];
      const lifeRatio = Math.max(0, Math.min(1, p.life / (p.maxLife || 0.85)));
      const tex = this.getPopupTexture(p.text, p.color);
      if (sprite.material.map !== tex) {
        sprite.material.map = tex;
        sprite.material.needsUpdate = true;
      }
      sprite.material.opacity = Math.min(1, lifeRatio * 1.6);

      const x3 = p.x * WORLD_SCALE;
      const z3 = p.y * WORLD_SCALE;
      const groundH = this.getTerrainHeight(p.x, p.y, world);
      sprite.position.set(x3, groundH + 2.0 + (1 - lifeRatio) * 1.25, z3);
      sprite.scale.set(3.2, 0.8, 1);
      sprite.visible = true;
    }
  }

  // 3D レイキャスターによる地面・オブジェクトの交点判定（近傍ターゲット絞り込み）
  updateRaycast(mouseX, mouseY) {
    this.mouse.x = (mouseX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(mouseY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    if (this.terrainMesh) {
      const intersects = this.raycaster.intersectObject(this.terrainMesh);
      if (intersects.length > 0) {
        this.groundIntersection.copy(intersects[0].point);
        this.hasGroundIntersection = true;

        this.reticleMesh.position.copy(this.groundIntersection);
        this.reticleMesh.position.y += 0.08;
        this.reticleMesh.visible = true;
      } else {
        this.hasGroundIntersection = false;
        this.reticleMesh.visible = false;
      }
    }

    const candidates = this._raycastCandidates;
    candidates.length = 0;

    const focusX = this.hasGroundIntersection ? this.groundIntersection.x : this.player3D.root.position.x;
    const focusZ = this.hasGroundIntersection ? this.groundIntersection.z : this.player3D.root.position.z;
    const maxDistSq = this.hasGroundIntersection ? 400 : 1225; // カーソル周辺20u / 非地面時は35u

    const collectNearby = (map) => {
      for (const mesh of map.values()) {
        if (!mesh.visible || mesh.parent !== this.scene) continue;
        const dx = mesh.position.x - focusX;
        const dz = mesh.position.z - focusZ;
        if (dx * dx + dz * dz <= maxDistSq) {
          candidates.push(mesh);
        }
      }
    };

    collectNearby(this.resourceMeshes);
    collectNearby(this.buildingMeshes);
    collectNearby(this.enemyMeshes);
    collectNearby(this.animalMeshes);

    const objIntersects = candidates.length > 0 ? this.raycaster.intersectObjects(candidates, true) : [];
    if (objIntersects.length > 0) {
      let topObj = objIntersects[0].object;
      while (topObj.parent && !topObj.userData.entity && topObj.parent !== this.scene) {
        topObj = topObj.parent;
      }
      this.hoveredObject = topObj.userData.entity ? topObj : null;
    } else {
      this.hoveredObject = null;
    }
  }

  // 建築設置プレビューの更新
  updatePlacementPreview(selectedItem, canPlace, rotation = 0) {
    const placeType = selectedItem ? (selectedItem.placeType || selectedItem.buildType) : null;
    if (!selectedItem || !placeType || !this.hasGroundIntersection) {
      this.previewGroup.visible = false;
      return;
    }

    this.previewGroup.visible = true;
    this.previewGroup.position.copy(this.groundIntersection);
    this.previewGroup.rotation.y = rotation;

    if (this.currentPreviewType !== placeType) {
      this.currentPreviewType = placeType;
      while (this.previewGroup.children.length > 0) {
        this.previewGroup.remove(this.previewGroup.children[0]);
      }
      const model = createBuildingModel(placeType);
      model.traverse(child => {
        if (child.isMesh) {
          child.material = child.material.clone();
          child.material.transparent = true;
          child.material.opacity = 0.55;
        }
      });
      this.previewGroup.add(model);
    }

    this.previewGroup.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.opacity = canPlace ? 0.58 : 0.35;
        if (child.material.emissive) {
          child.material.emissive.setHex(canPlace ? 0x0ea5e9 : 0xef4444);
          child.material.emissiveIntensity = canPlace ? 0.18 : 0.45;
        }
      }
    });
  }

  // 釣りの3D浮き＆釣り糸の初期化
  initFishingVisuals() {
    this.fishingBobber = createFishingBobberModel();
    this.fishingBobber.visible = false;
    this.scene.add(this.fishingBobber);

    const lineGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3()
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.85 });
    this.fishingLine = new THREE.Line(lineGeom, lineMat);
    this.fishingLine.visible = false;
    this.fishingLine.frustumCulled = false;
    this.scene.add(this.fishingLine);
  }

  // 釣りの3Dビジュアル更新（ゼロアロケーション）
  updateFishingVisuals(fishingState) {
    if (!this.fishingBobber || !this.fishingLine) return;

    if (!fishingState || fishingState.state === 'idle') {
      this.fishingBobber.visible = false;
      this.fishingLine.visible = false;
      return;
    }

    const bx = fishingState.bobberX * WORLD_SCALE;
    const bz = fishingState.bobberY * WORLD_SCALE;
    const now = performance.now();
    const isBiting = fishingState.state === 'biting';

    const waveY = 0.06 + Math.sin(now * 0.0015) * 0.05;
    const bobOffset = isBiting
      ? -0.22 + Math.sin(now * 0.035) * 0.14
      : Math.sin(now * 0.005) * 0.05;

    this.fishingBobber.visible = true;
    this.fishingBobber.position.set(bx, waveY + bobOffset, bz);

    if (this.fishingBobber.userData.ripple) {
      const pulse = isBiting
        ? 1.0 + ((now * 0.004) % 1.4)
        : 0.8 + Math.sin(now * 0.004) * 0.25;
      this.fishingBobber.userData.ripple.scale.set(pulse, pulse, 1);
    }
    if (this.fishingBobber.userData.alertMarker) {
      this.fishingBobber.userData.alertMarker.visible = isBiting;
      this.fishingBobber.userData.alertMarker.rotation.y = now * 0.008;
      this.fishingBobber.userData.alertMarker.position.y = 0.78 + Math.sin(now * 0.02) * 0.12;
    }

    const toolMesh = this.player3D.toolSlot.children[0];
    if (toolMesh && toolMesh.userData && toolMesh.userData.rodTip) {
      toolMesh.userData.rodTip.getWorldPosition(_tmpVec3);
    } else {
      this.player3D.toolSlot.getWorldPosition(_tmpVec3);
    }

    _tmpVec3B.set(bx, waveY + bobOffset + 0.16, bz);
    _tmpVec3C.set(
      (_tmpVec3.x + _tmpVec3B.x) * 0.5,
      Math.min(_tmpVec3.y, _tmpVec3B.y) + (isBiting ? 0.05 : 0.35),
      (_tmpVec3.z + _tmpVec3B.z) * 0.5
    );

    const posAttr = this.fishingLine.geometry.getAttribute('position');
    posAttr.setXYZ(0, _tmpVec3.x, _tmpVec3.y, _tmpVec3.z);
    posAttr.setXYZ(1, _tmpVec3C.x, _tmpVec3C.y, _tmpVec3C.z);
    posAttr.setXYZ(2, _tmpVec3B.x, _tmpVec3B.y, _tmpVec3B.z);
    posAttr.needsUpdate = true;
    this.fishingLine.visible = true;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
