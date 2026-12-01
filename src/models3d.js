// Three.js スタイライズド・ローポリゴン 3D モデルファクトリー
import * as THREE from './vendor/three.module.js';

// Procedural Texture Generators (Zero External Assets)
function createCanvasTex(size, drawFn, { srgb = true, repeat = 1 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat !== 1) tex.repeat.set(repeat, repeat);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createTerrainDetailTexture() {
  return createCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#ebebeb';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 1 + Math.random() * 2.5;
      const v = 218 + Math.floor(Math.random() * 37);
      ctx.fillStyle = `rgba(${v},${v},${v},0.42)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(205, 215, 200, 0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 450; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 3 - Math.random() * 4);
      ctx.stroke();
    }
  }, { srgb: true, repeat: 38 });
}

export function createTerrainBumpTexture() {
  return createCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 3600; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = 80 + Math.floor(Math.random() * 110);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
  }, { srgb: false, repeat: 38 });
}

export function createWaterNormalTexture() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const hAt = (u, v) => {
    const a = u * Math.PI * 2;
    const b = v * Math.PI * 2;
    return (
      Math.sin(a * 3 + b * 2) * 0.35 +
      Math.cos(a * 5 - b * 4) * 0.25 +
      Math.sin(a * 9 + b * 7) * 0.14 +
      Math.cos(a * 13 - b * 11) * 0.08
    );
  };
  const eps = 1 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const dx = (hAt(u + eps, v) - hAt(u - eps, v)) * 2.2;
      const dy = (hAt(u, v + eps) - hAt(u, v - eps)) * 2.2;
      const nz = 1.0;
      const len = Math.hypot(dx, dy, nz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.needsUpdate = true;
  return tex;
}

const woodGrainTexture = createCanvasTex(128, (ctx, s) => {
  ctx.fillStyle = '#ececec';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 3) {
    const shade = 205 + Math.floor(Math.sin(y * 0.28) * 18 + Math.random() * 18);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, s, 2 + Math.random() * 2);
  }
  ctx.fillStyle = 'rgba(130, 110, 90, 0.2)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(Math.random() * s, Math.random() * s, 18 + Math.random() * 40, 1.5);
  }
}, { srgb: true, repeat: 1 });

const stoneGrainTexture = createCanvasTex(128, (ctx, s) => {
  ctx.fillStyle = '#e4e4e4';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 1600; i++) {
    const v = 165 + Math.floor(Math.random() * 85);
    ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
}, { srgb: true, repeat: 2 });

const leafDappleTexture = createCanvasTex(128, (ctx, s) => {
  ctx.fillStyle = '#ececec';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 500; i++) {
    const v = 195 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.beginPath();
    ctx.arc(Math.random() * s, Math.random() * s, 3 + Math.random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
}, { srgb: true, repeat: 1 });

const contactShadowTexture = createCanvasTex(128, (ctx, s) => {
  const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.48);
  grad.addColorStop(0, 'rgba(6, 12, 22, 0.52)');
  grad.addColorStop(0.55, 'rgba(6, 12, 22, 0.24)');
  grad.addColorStop(1, 'rgba(6, 12, 22, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
}, { srgb: true });

const contactShadowMaterial = new THREE.MeshBasicMaterial({
  map: contactShadowTexture,
  transparent: true,
  depthWrite: false,
  opacity: 0.72,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2
});

export function createContactShadow(radius = 1.0, opacity = 0.7) {
  const geom = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geom.rotateX(-Math.PI / 2);
  const mat = opacity === 0.7 ? contactShadowMaterial : contactShadowMaterial.clone();
  if (opacity !== 0.7) mat.opacity = opacity;
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.y = 0.03;
  mesh.renderOrder = 1;
  return mesh;
}

// マテリアルパレット（PBR質感＋プロシージャルテクスチャ）
export const materials = {
  // プレイヤー用マテリアル
  skin: new THREE.MeshStandardMaterial({ color: 0xffd5b8, roughness: 0.62 }),
  shirt: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.72 }),
  shirtTrim: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 }),
  pants: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 }),
  belt: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 }),
  buckle: new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2, envMapIntensity: 1.4 }),
  backpack: new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 }),
  backpackPocket: new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 }),
  hair: new THREE.MeshStandardMaterial({ color: 0x29180c, roughness: 0.85 }),
  shoes: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 }),
  eyeWhite: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  eyePupil: new THREE.MeshBasicMaterial({ color: 0x0f172a }),

  // 自然環境用マテリアル
  trunk: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0x5c422f, roughness: 0.92, flatShading: true }),
  trunkDark: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0x3e2c1e, roughness: 0.94, flatShading: true }),
  trunkPalm: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0x8b6b43, roughness: 0.88, flatShading: true }),
  trunkDead: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0x2b2524, roughness: 0.96, flatShading: true }),
  leaves1: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x2e7d32, roughness: 0.65, flatShading: true }),
  leaves2: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x43a047, roughness: 0.62, flatShading: true }),
  leaves3: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x1b5e20, roughness: 0.68, flatShading: true }),
  leavesYellow: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x7cb342, roughness: 0.62, flatShading: true }),
  leavesAutumn1: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0xd9381e, roughness: 0.64, flatShading: true }),
  leavesAutumn2: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0xf59e0b, roughness: 0.6, flatShading: true }),
  leavesAutumn3: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0xea580c, roughness: 0.64, flatShading: true }),
  leavesSnow: new THREE.MeshStandardMaterial({ color: 0xeef6fc, roughness: 0.55, flatShading: true }),
  leavesSnowPine: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x1e4d3b, roughness: 0.72, flatShading: true }),
  leavesAcacia: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x65a30d, roughness: 0.68, flatShading: true }),
  leavesSwamp: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x3f6212, roughness: 0.76, flatShading: true }),
  leavesPalm: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x4d9e2a, roughness: 0.58, flatShading: true }),
  cactusGreen: new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.78, flatShading: true }),
  cactusFlower: new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 }),

  rock: new THREE.MeshStandardMaterial({ map: stoneGrainTexture, color: 0x6b7c8e, roughness: 0.86, metalness: 0.05, flatShading: true }),
  rockDark: new THREE.MeshStandardMaterial({ map: stoneGrainTexture, color: 0x475569, roughness: 0.9, metalness: 0.06, flatShading: true }),
  rockSandstone: new THREE.MeshStandardMaterial({ map: stoneGrainTexture, color: 0xc9965b, roughness: 0.92, metalness: 0.02, flatShading: true }),
  rockIce: new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, roughness: 0.16, metalness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 1.4, flatShading: true }),
  rockVolcanic: new THREE.MeshStandardMaterial({ map: stoneGrainTexture, color: 0x2a242d, roughness: 0.9, metalness: 0.12, flatShading: true }),
  ironRock: new THREE.MeshStandardMaterial({ map: stoneGrainTexture, color: 0x38465a, metalness: 0.45, roughness: 0.55, envMapIntensity: 1.2, flatShading: true }),
  ironVein: new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.92, roughness: 0.16, emissive: 0x92400e, emissiveIntensity: 0.45, envMapIntensity: 1.5 }),
  magmaVein: new THREE.MeshStandardMaterial({ color: 0xff6b00, metalness: 0.3, roughness: 0.3, emissive: 0xff3b00, emissiveIntensity: 2.2 }),

  bushLeaves: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x388e3c, roughness: 0.68, flatShading: true }),
  bushLeavesDark: new THREE.MeshStandardMaterial({ map: leafDappleTexture, color: 0x2e7d32, roughness: 0.72, flatShading: true }),
  berry: new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.15 }),

  // 建築・道具マテリアル
  wood: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0x7c3b13, roughness: 0.82, flatShading: true }),
  woodPlank: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0xa1421a, roughness: 0.72, flatShading: true }),
  woodLight: new THREE.MeshStandardMaterial({ map: woodGrainTexture, color: 0xc26312, roughness: 0.7, flatShading: true }),
  iron: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2, envMapIntensity: 1.5 }),
  ironDark: new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.86, roughness: 0.28, envMapIntensity: 1.3 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.94, roughness: 0.18, envMapIntensity: 1.6 }),
  rope: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 }),

  // 農業・作物マテリアル
  soilDry: new THREE.MeshStandardMaterial({ map: stoneGrainTexture, color: 0x7c502b, roughness: 0.95, flatShading: true }),
  soilWet: new THREE.MeshPhysicalMaterial({ map: stoneGrainTexture, color: 0x241207, roughness: 0.15, metalness: 0.12, clearcoat: 0.85, clearcoatRoughness: 0.12, flatShading: true }),
  waterFurrow: new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.56, roughness: 0.06, metalness: 0.25, clearcoat: 1.0, envMapIntensity: 1.4 }),
  waterDroplet: new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.4, transparent: true, opacity: 0.9, roughness: 0.04, clearcoat: 1.0 }),
  seedMound: new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.92, flatShading: true }),
  seedGrain: new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.45 }),
  sproutGreen: new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.55, flatShading: true }),
  wheatGold: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5, flatShading: true }),
  carrotOrange: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48, flatShading: true }),
  tomatoRed: new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.25, clearcoat: 0.65 }),
  potatoFlower: new THREE.MeshStandardMaterial({ color: 0xfaf5ff, roughness: 0.5 }),
  potatoSoilTint: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 }),
  wateringCanBlue: new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.45, envMapIntensity: 1.2 }),
  bedMattress: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }),
  bedBlanket: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.78 }),
  bedBlanketTrim: new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }),

  // 炎・発光マテリアル
  fire: new THREE.MeshBasicMaterial({ color: 0xf97316 }),
  fireCore: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  charcoal: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.95, flatShading: true }),

  // 生物マテリアル
  rabbitBody: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 }),
  rabbitEarInner: new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.8 }),
  rabbitNose: new THREE.MeshBasicMaterial({ color: 0xf43f5e }),

  deerBody: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78, flatShading: true }),
  deerBelly: new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }),
  deerHorn: new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.75, flatShading: true }),
  deerHoof: new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 }),

  wolfFur: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75, flatShading: true }),
  wolfBelly: new THREE.MeshStandardMaterial({ color: 0x78889e, roughness: 0.75, flatShading: true }),
  wolfMuzzle: new THREE.MeshStandardMaterial({ color: 0x243247, roughness: 0.8 }),
  wolfEye: new THREE.MeshStandardMaterial({ color: 0xff3333, emissive: 0xff0000, emissiveIntensity: 2.8 }),
  wolfFang: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),

  zombieSkin: new THREE.MeshStandardMaterial({ color: 0x6bb814, roughness: 0.72, flatShading: true }),
  zombieShirt: new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.82, flatShading: true }),
  zombiePants: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, flatShading: true }),
  zombieEye: new THREE.MeshStandardMaterial({ color: 0x86efac, emissive: 0x22c55e, emissiveIntensity: 2.8 }),

  // バイオーム特産品・宝石・結晶マテリアル
  seashellPearl: new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.25, metalness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
  seashellPink: new THREE.MeshPhysicalMaterial({ color: 0xfbcfe8, roughness: 0.3, clearcoat: 0.75 }),
  herbLeaf: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.58, flatShading: true }),
  herbFlower: new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.25, roughness: 0.4 }),
  mushroomCap: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65, flatShading: true }),
  mushroomStem: new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }),
  glowMushroomCap: new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5, roughness: 0.25, clearcoat: 0.8 }),
  glowMushroomStem: new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x0891b2, emissiveIntensity: 0.45, roughness: 0.6 }),
  quartzCrystal: new THREE.MeshPhysicalMaterial({ color: 0xe9d5ff, emissive: 0x7e22ce, emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.08, flatShading: true }),
  desertAmber: new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.4, roughness: 0.14, metalness: 0.08, clearcoat: 1.0, flatShading: true }),
  spicePod: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.52, flatShading: true }),
  chestnutShell: new THREE.MeshStandardMaterial({ color: 0x5b2810, roughness: 0.48, flatShading: true }),
  chestnutBur: new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.9, flatShading: true }),
  crystalBlade: new THREE.MeshPhysicalMaterial({ color: 0xc4b5fd, emissive: 0x6d28d9, emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.14, clearcoat: 1.0, envMapIntensity: 1.6 }),
  frostBlade: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.4, metalness: 0.3, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 1.6 }),
  magmaBlade: new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xff3b00, emissiveIntensity: 1.35, metalness: 0.45, roughness: 0.28 }),
  lanternGlass: new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.9, roughness: 0.12, transparent: true, opacity: 0.85, clearcoat: 1.0 }),

  // 守護精霊（完全非表示・無効化）
  spiritCore: new THREE.MeshBasicMaterial({ visible: false }),
  spiritRing: new THREE.MeshBasicMaterial({ visible: false }),
  spiritWing: new THREE.MeshBasicMaterial({ visible: false })
};

// プレイヤー 3D モデル
export function createPlayerModel() {
  const root = new THREE.Group();
  root.add(createContactShadow(0.75, 0.75));

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0;
  root.add(bodyGroup);

  // 胴体 (シャツ)
  const torsoGeom = new THREE.BoxGeometry(0.72, 0.85, 0.42);
  const torso = new THREE.Mesh(torsoGeom, materials.shirt);
  torso.position.y = 1.15;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // 首元の襟・インナー
  const collarGeom = new THREE.BoxGeometry(0.32, 0.12, 0.1);
  const collar = new THREE.Mesh(collarGeom, materials.shirtTrim);
  collar.position.set(0, 1.52, 0.18);
  bodyGroup.add(collar);

  // ベルト
  const beltGeom = new THREE.BoxGeometry(0.74, 0.14, 0.44);
  const belt = new THREE.Mesh(beltGeom, materials.belt);
  belt.position.y = 0.78;
  bodyGroup.add(belt);

  // ベルトのバックル
  const buckleGeom = new THREE.BoxGeometry(0.18, 0.16, 0.06);
  const buckle = new THREE.Mesh(buckleGeom, materials.buckle);
  buckle.position.set(0, 0.78, 0.22);
  bodyGroup.add(buckle);

  // リュックサック（メインパック＋外側ポケット＋フラップ）
  const packGroup = new THREE.Group();
  packGroup.position.set(0, 1.18, -0.3);
  bodyGroup.add(packGroup);

  const packGeom = new THREE.BoxGeometry(0.52, 0.65, 0.26);
  const pack = new THREE.Mesh(packGeom, materials.backpack);
  pack.castShadow = true;
  packGroup.add(pack);

  const packPocketGeom = new THREE.BoxGeometry(0.38, 0.32, 0.12);
  const packPocket = new THREE.Mesh(packPocketGeom, materials.backpackPocket);
  packPocket.position.set(0, -0.1, -0.16);
  packPocket.castShadow = true;
  packGroup.add(packPocket);

  const packFlapGeom = new THREE.BoxGeometry(0.48, 0.1, 0.28);
  const packFlap = new THREE.Mesh(packFlapGeom, materials.belt);
  packFlap.position.set(0, 0.32, 0);
  packGroup.add(packFlap);

  // 頭部グループ
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.62;
  bodyGroup.add(headGroup);

  // 首
  const neckGeom = new THREE.CylinderGeometry(0.14, 0.16, 0.2, 8);
  const neck = new THREE.Mesh(neckGeom, materials.skin);
  neck.position.y = 0.05;
  headGroup.add(neck);

  // 顔・頭部
  const headGeom = new THREE.BoxGeometry(0.52, 0.52, 0.5);
  const head = new THREE.Mesh(headGeom, materials.skin);
  head.position.y = 0.32;
  head.castShadow = true;
  headGroup.add(head);

  // 髪型（トップ、サイド、前髪の立体構成）
  const hairTopGeom = new THREE.BoxGeometry(0.56, 0.2, 0.54);
  const hairTop = new THREE.Mesh(hairTopGeom, materials.hair);
  hairTop.position.set(0, 0.52, -0.02);
  headGroup.add(hairTop);

  const hairBackGeom = new THREE.BoxGeometry(0.56, 0.38, 0.2);
  const hairBack = new THREE.Mesh(hairBackGeom, materials.hair);
  hairBack.position.set(0, 0.34, -0.2);
  headGroup.add(hairBack);

  const bangsGeom = new THREE.BoxGeometry(0.48, 0.14, 0.12);
  const bangs = new THREE.Mesh(bangsGeom, materials.hair);
  bangs.position.set(0, 0.48, 0.24);
  headGroup.add(bangs);

  // 目（白目＋瞳で表情豊かに）
  const eyeWhiteGeom = new THREE.BoxGeometry(0.12, 0.09, 0.04);
  const eyePupilGeom = new THREE.BoxGeometry(0.06, 0.07, 0.05);

  const leftEyeW = new THREE.Mesh(eyeWhiteGeom, materials.eyeWhite);
  leftEyeW.position.set(-0.14, 0.33, 0.25);
  const leftEyeP = new THREE.Mesh(eyePupilGeom, materials.eyePupil);
  leftEyeP.position.set(-0.13, 0.33, 0.26);

  const rightEyeW = new THREE.Mesh(eyeWhiteGeom, materials.eyeWhite);
  rightEyeW.position.set(0.14, 0.33, 0.25);
  const rightEyeP = new THREE.Mesh(eyePupilGeom, materials.eyePupil);
  rightEyeP.position.set(0.13, 0.33, 0.26);

  headGroup.add(leftEyeW, leftEyeP, rightEyeW, rightEyeP);

  // 左腕（肩・袖・前腕・手）
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.5, 1.5, 0);
  bodyGroup.add(leftArm);

  const sleeveGeom = new THREE.BoxGeometry(0.24, 0.45, 0.24);
  sleeveGeom.translate(0, -0.2, 0);
  const leftSleeve = new THREE.Mesh(sleeveGeom, materials.shirt);
  leftSleeve.castShadow = true;
  leftArm.add(leftSleeve);

  const forearmGeom = new THREE.BoxGeometry(0.2, 0.42, 0.2);
  forearmGeom.translate(0, -0.58, 0);
  const leftForearm = new THREE.Mesh(forearmGeom, materials.skin);
  leftForearm.castShadow = true;
  leftArm.add(leftForearm);

  // 右腕（武器所持アーム）
  const rightArm = new THREE.Group();
  rightArm.position.set(0.5, 1.5, 0);
  bodyGroup.add(rightArm);

  const rightSleeve = new THREE.Mesh(sleeveGeom, materials.shirt);
  rightSleeve.castShadow = true;
  rightArm.add(rightSleeve);

  const rightForearm = new THREE.Mesh(forearmGeom, materials.skin);
  rightForearm.castShadow = true;
  rightArm.add(rightForearm);

  // 右手アイテムスロット（手首・拳の位置）
  const toolSlot = new THREE.Group();
  toolSlot.position.set(0, -0.72, 0.12);
  toolSlot.rotation.x = Math.PI / 4;
  rightArm.add(toolSlot);

  // 脚部ヘルパー
  const createLeg = (x) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(x, 0.72, 0);

    const legGeom = new THREE.BoxGeometry(0.26, 0.55, 0.26);
    legGeom.translate(0, -0.25, 0);
    const leg = new THREE.Mesh(legGeom, materials.pants);
    leg.castShadow = true;
    legGroup.add(leg);

    // ブーツ / 靴
    const bootGeom = new THREE.BoxGeometry(0.28, 0.24, 0.36);
    bootGeom.translate(0, -0.6, 0.04);
    const boot = new THREE.Mesh(bootGeom, materials.shoes);
    boot.castShadow = true;
    legGroup.add(boot);

    return legGroup;
  };

  const leftLeg = createLeg(-0.19);
  const rightLeg = createLeg(0.19);
  bodyGroup.add(leftLeg, rightLeg);

  // 松明用ダイナミックライト
  const torchLight = new THREE.PointLight(0xff9800, 0, 16, 1.4);
  torchLight.position.set(0, 1.5, 0.6);
  torchLight.castShadow = false;
  bodyGroup.add(torchLight);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    toolSlot,
    torchLight,
    currentToolMesh: null
  };
}

// 手持ちツールメッシュ作成（アップグレード版）
export function createHeldToolMesh(itemId) {
  const group = new THREE.Group();

  if (itemId === 'wooden_axe' || itemId === 'stone_axe' || itemId === 'magma_axe') {
    // 斧
    const handleMat = itemId === 'magma_axe' ? materials.ironDark : materials.wood;
    const handleGeom = new THREE.CylinderGeometry(0.035, 0.045, 0.95, 6);
    const handle = new THREE.Mesh(handleGeom, handleMat);
    handle.position.y = 0.25;
    group.add(handle);

    // 柄の革巻きバンド
    const gripGeom = new THREE.CylinderGeometry(0.046, 0.046, 0.22, 6);
    const grip = new THREE.Mesh(gripGeom, materials.rope);
    grip.position.y = 0.05;
    group.add(grip);

    // 斧頭部
    const mat = itemId === 'wooden_axe'
      ? materials.woodPlank
      : (itemId === 'magma_axe' ? materials.magmaBlade : materials.rock);
    const bladeGeom = new THREE.BoxGeometry(0.28, 0.32, 0.08);
    const blade = new THREE.Mesh(bladeGeom, mat);
    blade.position.set(0.14, 0.62, 0);
    blade.castShadow = true;
    group.add(blade);

    // 刃先（テーパー）
    const edgeGeom = new THREE.ConeGeometry(0.18, 0.32, 4);
    edgeGeom.rotateZ(-Math.PI / 2);
    edgeGeom.scale(0.25, 1, 0.1);
    const edge = new THREE.Mesh(edgeGeom, mat);
    edge.position.set(0.28, 0.62, 0);
    group.add(edge);

  } else if (itemId === 'wooden_pickaxe' || itemId === 'stone_pickaxe' || itemId === 'crystal_pickaxe' || itemId === 'magma_pickaxe') {
    // ツルハシ
    const handleMat = (itemId === 'crystal_pickaxe' || itemId === 'magma_pickaxe') ? materials.ironDark : materials.wood;
    const handleGeom = new THREE.CylinderGeometry(0.035, 0.045, 1.0, 6);
    const handle = new THREE.Mesh(handleGeom, handleMat);
    handle.position.y = 0.25;
    group.add(handle);

    const gripGeom = new THREE.CylinderGeometry(0.046, 0.046, 0.22, 6);
    const grip = new THREE.Mesh(gripGeom, materials.rope);
    grip.position.y = 0.05;
    group.add(grip);

    const mat = itemId === 'wooden_pickaxe'
      ? materials.woodPlank
      : (itemId === 'crystal_pickaxe'
        ? materials.crystalBlade
        : (itemId === 'magma_pickaxe' ? materials.magmaBlade : materials.rock));
    // アーチ状のツルハシ頭
    const pickCenterGeom = new THREE.BoxGeometry(0.16, 0.14, 0.12);
    const center = new THREE.Mesh(pickCenterGeom, materials.ironDark);
    center.position.set(0, 0.68, 0);
    group.add(center);

    const pickLeftGeom = new THREE.ConeGeometry(0.08, 0.45, 5);
    pickLeftGeom.rotateZ(Math.PI / 2.3);
    const pickLeft = new THREE.Mesh(pickLeftGeom, mat);
    pickLeft.position.set(-0.25, 0.66, 0);
    const pickRightGeom = new THREE.ConeGeometry(0.08, 0.45, 5);
    pickRightGeom.rotateZ(-Math.PI / 2.3);
    const pickRight = new THREE.Mesh(pickRightGeom, mat);
    pickRight.position.set(0.25, 0.66, 0);
    group.add(pickLeft, pickRight);

  } else if (
    itemId === 'wooden_sword' ||
    itemId === 'iron_sword' ||
    itemId === 'crystal_sword' ||
    itemId === 'frost_sword' ||
    itemId === 'magma_sword'
  ) {
    // 剣
    const isIron = itemId === 'iron_sword';
    const isCrystal = itemId === 'crystal_sword';
    const isFrost = itemId === 'frost_sword';
    const isMagma = itemId === 'magma_sword';

    const bladeMat = isCrystal
      ? materials.crystalBlade
      : (isFrost ? materials.frostBlade : (isMagma ? materials.magmaBlade : (isIron ? materials.iron : materials.woodPlank)));
    const guardMat = isCrystal
      ? materials.gold
      : ((isIron || isFrost || isMagma) ? materials.ironDark : materials.woodLight);
    const pommelMat = isMagma
      ? materials.fire
      : (isFrost ? materials.frostBlade : ((isIron || isCrystal) ? materials.gold : materials.woodLight));

    const handleGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.32, 6);
    const handle = new THREE.Mesh(handleGeom, (isMagma || isCrystal || isFrost) ? materials.ironDark : materials.wood);
    handle.position.y = 0.02;
    group.add(handle);

    // 柄頭 (ポンメル)
    const pommelGeom = new THREE.DodecahedronGeometry(0.06, 0);
    const pommel = new THREE.Mesh(pommelGeom, pommelMat);
    pommel.position.y = -0.14;
    group.add(pommel);

    // 鍔 (クロスガード)
    const guardGeom = new THREE.BoxGeometry(0.42, 0.07, 0.12);
    const guard = new THREE.Mesh(guardGeom, guardMat);
    guard.position.y = 0.19;
    guard.castShadow = true;
    group.add(guard);

    // 刀身 (ブレード)
    const bladeGeom = new THREE.BoxGeometry(0.12, 1.05, 0.03);
    bladeGeom.translate(0, 0.52, 0);
    const blade = new THREE.Mesh(bladeGeom, bladeMat);
    blade.position.y = 0.22;
    blade.castShadow = true;
    group.add(blade);

    // 切っ先
    const tipGeom = new THREE.ConeGeometry(0.085, 0.2, 4);
    tipGeom.scale(1, 1, 0.3);
    const tip = new THREE.Mesh(tipGeom, bladeMat);
    tip.position.y = 1.34;
    group.add(tip);

  } else if (itemId === 'torch') {
    // 松明
    const handleGeom = new THREE.CylinderGeometry(0.045, 0.05, 0.85, 6);
    const handle = new THREE.Mesh(handleGeom, materials.wood);
    handle.position.y = 0.25;
    group.add(handle);

    // 金属バンド
    const bandGeom = new THREE.CylinderGeometry(0.055, 0.055, 0.06, 6);
    const band = new THREE.Mesh(bandGeom, materials.ironDark);
    band.position.y = 0.55;
    group.add(band);

    const headGeom = new THREE.BoxGeometry(0.16, 0.22, 0.16);
    const head = new THREE.Mesh(headGeom, materials.charcoal);
    head.position.y = 0.68;
    group.add(head);

    // 炎（外側オレンジ＋内側コア黄色）
    const flameGeom = new THREE.ConeGeometry(0.14, 0.38, 6);
    const flame = new THREE.Mesh(flameGeom, materials.fire);
    flame.position.y = 0.9;
    group.add(flame);

    const flameCoreGeom = new THREE.ConeGeometry(0.08, 0.24, 6);
    const flameCore = new THREE.Mesh(flameCoreGeom, materials.fireCore);
    flameCore.position.y = 0.88;
    group.add(flameCore);

  } else if (itemId === 'stick') {
    // 木の棒
    const stickGeom = new THREE.CylinderGeometry(0.035, 0.04, 0.8, 6);
    const stick = new THREE.Mesh(stickGeom, materials.wood);
    stick.position.y = 0.2;
    group.add(stick);
  } else if (itemId === 'fishing_rod') {
    // 釣り竿
    const gripGeom = new THREE.CylinderGeometry(0.045, 0.05, 0.35, 7);
    const grip = new THREE.Mesh(gripGeom, materials.rope);
    grip.position.y = 0.08;
    group.add(grip);

    // リール
    const reelGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10);
    reelGeom.rotateZ(Math.PI / 2);
    const reel = new THREE.Mesh(reelGeom, materials.ironDark);
    reel.position.set(0.06, 0.22, 0.04);
    group.add(reel);

    // 竿本体（細長くしなる）
    const rodGeom = new THREE.CylinderGeometry(0.014, 0.036, 1.55, 6);
    const rod = new THREE.Mesh(rodGeom, materials.woodLight);
    rod.position.y = 0.96;
    rod.castShadow = true;
    group.add(rod);

    // 竿先のガイドリング
    const tipGeom = new THREE.SphereGeometry(0.035, 6, 6);
    const tip = new THREE.Mesh(tipGeom, materials.gold);
    tip.position.y = 1.74;
    group.add(tip);
    group.userData.rodTip = tip;
  } else if (itemId === 'wooden_hoe' || itemId === 'stone_hoe') {
    // クワ
    const handleGeom = new THREE.CylinderGeometry(0.032, 0.042, 1.05, 6);
    const handle = new THREE.Mesh(handleGeom, materials.wood);
    handle.position.y = 0.28;
    group.add(handle);

    const headMat = itemId === 'stone_hoe' ? materials.rock : materials.woodPlank;
    const bladeGeom = new THREE.BoxGeometry(0.32, 0.09, 0.16);
    const blade = new THREE.Mesh(bladeGeom, headMat);
    blade.position.set(0.14, 0.76, 0);
    blade.rotation.z = -0.35;
    blade.castShadow = true;
    group.add(blade);
  } else if (itemId === 'water_canteen') {
    // 携帯用水筒
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.34, 8), materials.wateringCanBlue);
    body.position.y = 0.18;
    body.castShadow = true;
    group.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 8), materials.trunkDark);
    neck.position.y = 0.38;
    group.add(neck);
  } else if (itemId === 'watering_can') {
    // じょうろ
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 10), materials.wateringCanBlue);
    body.position.y = 0.15;
    body.castShadow = true;
    group.add(body);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.32, 8), materials.wateringCanBlue);
    spout.position.set(0.18, 0.24, 0);
    spout.rotation.z = -Math.PI / 3;
    group.add(spout);

    const rose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.06, 8), materials.gold);
    rose.position.set(0.32, 0.32, 0);
    rose.rotation.z = Math.PI / 6;
    group.add(rose);
  }

  return group;
}

// 木の 3D モデル（バイオーム別バリエーション対応）
export function createTreeModel(seed = 0, variant = 'normal') {
  const group = new THREE.Group();
  group.add(createContactShadow(variant === 'acacia' ? 2.1 : 1.65, 0.65));

  const height = 3.6 + (seed % 0.3) * 3.2;
  const canopyGroup = new THREE.Group();
  group.add(canopyGroup);
  group.userData.canopyGroup = canopyGroup;

  if (variant === 'palm') {
    // ヤシの木（湾曲した段々幹＋放射状の葉＋ココナッツ）
    const segs = 5;
    let curX = 0;
    let curY = 0;
    const leanDir = seed * Math.PI * 2;
    const segH = (height * 1.15) / segs;
    for (let s = 0; s < segs; s++) {
      const rBot = 0.28 - s * 0.03;
      const rTop = 0.24 - s * 0.03;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 7), materials.trunkPalm);
      const offset = (s + 0.5) * 0.16;
      curX = Math.cos(leanDir) * offset * s * 0.45;
      const curZ = Math.sin(leanDir) * offset * s * 0.45;
      seg.position.set(curX, curY + segH * 0.5, curZ);
      seg.rotation.z = -Math.cos(leanDir) * 0.09 * s;
      seg.rotation.x = Math.sin(leanDir) * 0.09 * s;
      seg.castShadow = true;
      group.add(seg);
      curY += segH;
    }

    const crownX = Math.cos(leanDir) * 0.16 * 4 * 0.45;
    const crownZ = Math.sin(leanDir) * 0.16 * 4 * 0.45;
    canopyGroup.position.set(crownX, curY, crownZ);

    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2 + seed;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 1.95), materials.leavesPalm);
      frond.position.set(Math.sin(ang) * 0.85, 0.15, Math.cos(ang) * 0.85);
      frond.rotation.y = ang;
      frond.rotation.x = 0.35;
      if (f % 2 === 0) frond.castShadow = true;
      canopyGroup.add(frond);
    }
    for (let c = 0; c < 3; c++) {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), materials.trunkDark);
      const ang = (c / 3) * Math.PI * 2;
      nut.position.set(Math.cos(ang) * 0.24, -0.15, Math.sin(ang) * 0.24);
      canopyGroup.add(nut);
    }
    return group;
  }

  if (variant === 'dead') {
    // 火山荒野の炭化した枯れ木
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, height * 0.9, 7), materials.trunkDead);
    trunk.position.y = height * 0.45;
    trunk.rotation.z = (seed - 0.5) * 0.15;
    trunk.castShadow = true;
    group.add(trunk);

    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + seed;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.35, 5), materials.trunkDead);
      branch.position.set(Math.cos(ang) * 0.45, height * (0.55 + (b % 2) * 0.15), Math.sin(ang) * 0.45);
      branch.rotation.z = -Math.cos(ang) * 0.75;
      branch.rotation.x = Math.sin(ang) * 0.75;
      canopyGroup.add(branch);
    }
    return group;
  }

  // 共通の幹と根元
  const trunkMat = variant === 'palm' ? materials.trunkPalm : materials.trunk;
  const trunkGeom = new THREE.CylinderGeometry(0.24, 0.48, height, 7);
  const trunk = new THREE.Mesh(trunkGeom, trunkMat);
  trunk.position.y = height / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  for (let r = 0; r < 4; r++) {
    const rootAngle = (r / 4) * Math.PI * 2 + seed;
    const rootGeom = new THREE.BoxGeometry(0.22, 0.25, 0.5);
    const rootMesh = new THREE.Mesh(rootGeom, materials.trunkDark);
    rootMesh.position.set(Math.cos(rootAngle) * 0.42, 0.12, Math.sin(rootAngle) * 0.42);
    rootMesh.rotation.y = -rootAngle;
    group.add(rootMesh);
  }

  if (variant === 'acacia') {
    // サバンナの傘型アカシア
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.4, 6), materials.trunk);
    branch.position.set(0.42, height * 0.88, 0.15);
    branch.rotation.z = -0.55;
    group.add(branch);

    const disc1 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 1.55, 0.55, 8), materials.leavesAcacia);
    disc1.position.set(0.2, height + 0.2, 0.05);
    disc1.castShadow = true;
    disc1.receiveShadow = true;
    canopyGroup.add(disc1);

    const disc2 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.0, 0.45, 7), materials.leavesYellow);
    disc2.position.set(-0.6, height - 0.15, -0.3);
    canopyGroup.add(disc2);
  } else if (variant === 'snow') {
    // 雪原の雪化粧した針葉樹
    const tiers = 4;
    for (let i = 0; i < tiers; i++) {
      const radius = 1.95 - i * 0.38;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, 1.55, 7), materials.leavesSnowPine);
      cone.position.y = height * 0.5 + i * 1.08;
      cone.castShadow = true;
      cone.receiveShadow = true;
      canopyGroup.add(cone);

      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.88, 0.72, 7), materials.leavesSnow);
      snowCap.position.y = height * 0.5 + i * 1.08 + 0.48;
      canopyGroup.add(snowCap);
    }
  } else if (variant === 'swamp') {
    // 湿地帯の苔むした垂れ葉の木
    for (let i = 0; i < 3; i++) {
      const radius = 1.65 - i * 0.28;
      const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), materials.leavesSwamp);
      leaves.position.set(Math.sin(i * 2 + seed) * 0.3, height * 0.65 + i * 0.9, Math.cos(i * 2 + seed) * 0.3);
      leaves.scale.set(1.25, 0.78, 1.25);
      leaves.castShadow = true;
      canopyGroup.add(leaves);
    }
    for (let v = 0; v < 5; v++) {
      const ang = (v / 5) * Math.PI * 2 + seed;
      const vine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), materials.leavesSwamp);
      vine.position.set(Math.cos(ang) * 1.25, height * 0.52, Math.sin(ang) * 1.25);
      canopyGroup.add(vine);
    }
  } else if (variant === 'autumn') {
    // 紅葉の森（真紅・黄金・橙の鮮やかな広葉樹）
    const autumnMats = [materials.leavesAutumn1, materials.leavesAutumn2, materials.leavesAutumn3];
    const mainMat = autumnMats[Math.floor(seed * 3) % 3];
    const subMat = autumnMats[(Math.floor(seed * 3) + 1) % 3];
    for (let i = 0; i < 3; i++) {
      const radius = 1.72 - i * 0.3;
      const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), i === 2 ? subMat : mainMat);
      leaves.position.set(Math.sin(i * 2 + seed) * 0.25, height * 0.65 + i * 1.02, Math.cos(i * 2 + seed) * 0.25);
      leaves.scale.set(1.18, 0.85, 1.18);
      leaves.castShadow = true;
      leaves.receiveShadow = true;
      canopyGroup.add(leaves);
    }
    for (let s = 0; s < 3; s++) {
      const subLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 0), subMat);
      const a = (s / 3) * Math.PI * 2;
      subLeaf.position.set(Math.cos(a) * 1.2, height * 0.75, Math.sin(a) * 1.2);
      canopyGroup.add(subLeaf);
    }
  } else {
    // 通常の森林・草原の木
    const isPine = (seed * 10) % 2 > 1.0;
    const leafMat = (seed > 0.6) ? materials.leaves1 : (seed > 0.3 ? materials.leaves2 : materials.leaves3);

    if (isPine) {
      const tiers = 4;
      for (let i = 0; i < tiers; i++) {
        const radius = 1.9 - i * 0.38;
        const coneGeom = new THREE.ConeGeometry(radius, 1.6, 7);
        const cone = new THREE.Mesh(coneGeom, leafMat);
        cone.position.y = height * 0.5 + i * 1.1;
        cone.castShadow = true;
        cone.receiveShadow = true;
        canopyGroup.add(cone);
      }
    } else {
      const tiers = 3;
      for (let i = 0; i < tiers; i++) {
        const radius = 1.7 - i * 0.32;
        const leafGeom = new THREE.DodecahedronGeometry(radius, 0);
        const leaves = new THREE.Mesh(leafGeom, leafMat);
        leaves.position.set(
          Math.sin(i * 2 + seed) * 0.25,
          height * 0.65 + i * 1.05,
          Math.cos(i * 2 + seed) * 0.25
        );
        leaves.scale.set(1.15, 0.85, 1.15);
        leaves.castShadow = true;
        leaves.receiveShadow = true;
        canopyGroup.add(leaves);
      }

      for (let s = 0; s < 3; s++) {
        const subRadius = 0.85;
        const subGeom = new THREE.DodecahedronGeometry(subRadius, 0);
        const subLeaf = new THREE.Mesh(subGeom, materials.leavesYellow);
        const a = (s / 3) * Math.PI * 2;
        subLeaf.position.set(Math.cos(a) * 1.2, height * 0.75, Math.sin(a) * 1.2);
        canopyGroup.add(subLeaf);
      }
    }
  }

  return group;
}

// 砂漠のサボテン 3D モデル
export function createCactusModel(seed = 0) {
  const group = new THREE.Group();
  group.add(createContactShadow(0.95, 0.55));

  const h = 2.0 + (seed % 0.4) * 1.6;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, h, 8), materials.cactusGreen);
  trunk.position.y = h / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), materials.cactusGreen);
  topCap.position.y = h;
  group.add(topCap);

  // 左右のサボテン腕
  const addArm = (side, yFrac) => {
    const horiz = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 7), materials.cactusGreen);
    horiz.rotation.z = Math.PI / 2;
    horiz.position.set(side * 0.36, h * yFrac, 0);
    horiz.castShadow = true;
    group.add(horiz);

    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.72, 7), materials.cactusGreen);
    vert.position.set(side * 0.58, h * yFrac + 0.32, 0);
    vert.castShadow = true;
    group.add(vert);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), materials.cactusGreen);
    tip.position.set(side * 0.58, h * yFrac + 0.68, 0);
    group.add(tip);
  };
  addArm(-1, 0.48);
  if (seed > 0.25) addArm(1, 0.62);

  // 頂上の赤い花
  const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), materials.cactusFlower);
  flower.position.y = h + 0.24;
  group.add(flower);

  group.rotation.y = seed * Math.PI * 2;
  return group;
}

// 岩・鉱石の 3D モデル（砂岩・氷晶・火山玄武岩バリエーション対応）
export function createRockModel(type = 'rock', seed = 0, variant = 'normal') {
  const group = new THREE.Group();
  group.add(createContactShadow(1.45, 0.65));

  const isIron = type === 'iron_rock';
  const size = 1.25 + (seed % 0.4);
  const rockGeom = new THREE.DodecahedronGeometry(size, 0);

  const pos = rockGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const noise = Math.sin(px * 3.0 + seed) * Math.cos(pz * 3.0) * 0.22;
    pos.setXYZ(
      i,
      px * (0.9 + noise),
      py * 0.68 + Math.abs(noise) * 0.2,
      pz * (0.9 - noise)
    );
  }
  rockGeom.computeVertexNormals();

  let mainMat = isIron ? materials.ironRock : materials.rock;
  let subMat = materials.rockDark;
  if (variant === 'sandstone') {
    mainMat = materials.rockSandstone;
    subMat = materials.rockSandstone;
  } else if (variant === 'ice') {
    mainMat = materials.rockIce;
    subMat = materials.rockIce;
  } else if (variant === 'volcanic') {
    mainMat = materials.rockVolcanic;
    subMat = materials.rockVolcanic;
  }

  const rockMesh = new THREE.Mesh(rockGeom, mainMat);
  rockMesh.position.y = size * 0.45;
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;
  group.add(rockMesh);

  const smallRockGeom = new THREE.DodecahedronGeometry(size * 0.32, 0);
  const subRock1 = new THREE.Mesh(smallRockGeom, subMat);
  subRock1.position.set(size * 0.85, size * 0.15, size * 0.4);
  group.add(subRock1);

  if (isIron) {
    const veinMat = variant === 'volcanic' ? materials.magmaVein : materials.ironVein;
    const vGeom = new THREE.BoxGeometry(0.32, 0.25, 0.32);
    for (let i = 0; i < 6; i++) {
      const vein = new THREE.Mesh(vGeom, veinMat);
      const ang = (i / 6) * Math.PI * 2 + seed;
      vein.position.set(
        Math.cos(ang) * (size * 0.65),
        size * 0.42 + (i % 3) * 0.18,
        Math.sin(ang) * (size * 0.65)
      );
      vein.rotation.set(ang, i * 0.8, seed);
      group.add(vein);
    }
  }

  return group;
}

const _sharedBushMainGeom = new THREE.DodecahedronGeometry(0.95, 0);
const _sharedBushSubGeom = new THREE.DodecahedronGeometry(0.55, 0);
const _sharedBerryGeom = new THREE.SphereGeometry(0.12, 5, 5);

// ベリーの茂み 3D モデル
export function createBushModel(hasBerries = true) {
  const group = new THREE.Group();
  group.add(createContactShadow(1.15, 0.55));

  // 中心低木
  const bush = new THREE.Mesh(_sharedBushMainGeom, materials.bushLeaves);
  bush.scale.set(1.25, 0.8, 1.25);
  bush.position.y = 0.62;
  bush.castShadow = true;
  bush.receiveShadow = true;
  group.add(bush);

  // サイドの丸みクラスタ
  for (let i = 0; i < 3; i++) {
    const subMesh = new THREE.Mesh(_sharedBushSubGeom, materials.bushLeavesDark);
    const ang = (i / 3) * Math.PI * 2;
    subMesh.position.set(Math.cos(ang) * 0.65, 0.45, Math.sin(ang) * 0.65);
    group.add(subMesh);
  }

  // ベリーの実
  const berriesGroup = new THREE.Group();
  group.add(berriesGroup);
  group.berriesGroup = berriesGroup;

  if (hasBerries) {
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(_sharedBerryGeom, materials.berry);
      const phi = Math.random() * Math.PI * 0.55;
      const theta = Math.random() * Math.PI * 2;
      b.position.set(
        Math.sin(phi) * Math.cos(theta) * 1.05,
        0.5 + Math.cos(phi) * 0.55,
        Math.sin(phi) * Math.sin(theta) * 1.05
      );
      berriesGroup.add(b);
    }
  }

  return group;
}

// バイオーム固有の採取・鉱脈オブジェクト 3D モデル
export function createBiomeNodeModel(type, seed = 0) {
  const group = new THREE.Group();

  if (type === 'seashell') {
    for (let i = 0; i < 2; i++) {
      const shell = new THREE.Mesh(
        new THREE.ConeGeometry(0.32 - i * 0.06, 0.22, 6),
        i === 0 ? materials.seashellPearl : materials.seashellPink
      );
      shell.scale.set(1.2, 0.5, 0.9);
      shell.position.set(i === 0 ? -0.12 : 0.24, 0.09, i === 0 ? 0.05 : -0.16);
      shell.rotation.set(0.25, seed * 3 + i * 1.6, 0.1);
      shell.castShadow = true;
      group.add(shell);
    }
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), materials.seashellPearl);
    pearl.position.set(0.06, 0.12, 0.12);
    group.add(pearl);
  } else if (type === 'herb_patch') {
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + seed;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.06), materials.herbLeaf);
      leaf.position.set(Math.cos(ang) * 0.2, 0.2, Math.sin(ang) * 0.2);
      leaf.rotation.y = -ang;
      leaf.rotation.z = 0.42;
      leaf.castShadow = true;
      group.add(leaf);
    }
    for (let f = 0; f < 3; f++) {
      const ang = (f / 3) * Math.PI * 2 + seed;
      const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), materials.herbFlower);
      flower.position.set(Math.cos(ang) * 0.16, 0.44, Math.sin(ang) * 0.16);
      group.add(flower);
    }
  } else if (type === 'mushroom_patch' || type === 'glow_mushroom_patch') {
    const isGlow = type === 'glow_mushroom_patch';
    const capMat = isGlow ? materials.glowMushroomCap : materials.mushroomCap;
    const stemMat = isGlow ? materials.glowMushroomStem : materials.mushroomStem;
    const specs = [
      { x: 0, z: 0, h: 0.46, r: 0.28 },
      { x: -0.3, z: 0.18, h: 0.34, r: 0.21 },
      { x: 0.28, z: -0.16, h: 0.28, r: 0.18 }
    ];
    for (const sp of specs) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.26, sp.r * 0.32, sp.h, 6), stemMat);
      stem.position.set(sp.x, sp.h * 0.5, sp.z);
      stem.castShadow = true;
      group.add(stem);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(sp.r, sp.r * 0.85, 7), capMat);
      cap.position.set(sp.x, sp.h + sp.r * 0.25, sp.z);
      cap.castShadow = true;
      group.add(cap);
    }
  } else if (type === 'spice_plant') {
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + seed;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.62, 5), materials.leavesYellow);
      stalk.position.set(Math.cos(ang) * 0.16, 0.3, Math.sin(ang) * 0.16);
      stalk.rotation.z = Math.cos(ang) * 0.25;
      stalk.rotation.x = Math.sin(ang) * 0.25;
      stalk.castShadow = true;
      group.add(stalk);

      const pod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), materials.spicePod);
      pod.position.set(Math.cos(ang) * 0.26, 0.6, Math.sin(ang) * 0.26);
      group.add(pod);
    }
  } else if (type === 'chestnut_pile') {
    const leafBed = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.06, 7), materials.leavesAutumn2);
    leafBed.position.y = 0.03;
    group.add(leafBed);
    const offsets = [[-0.16, 0.1], [0.18, 0.12], [0.02, -0.18]];
    for (const [ox, oz] of offsets) {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), materials.chestnutShell);
      nut.scale.set(1.1, 0.9, 1.0);
      nut.position.set(ox, 0.14, oz);
      nut.castShadow = true;
      group.add(nut);
    }
    const bur = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), materials.chestnutBur);
    bur.position.set(-0.22, 0.16, -0.14);
    group.add(bur);
  } else {
    // 鉱脈系ノード（crystal_node / amber_node / ice_crystal_node / magma_node）
    group.add(createContactShadow(1.3, 0.6));
    const baseMat = type === 'amber_node'
      ? materials.rockSandstone
      : (type === 'ice_crystal_node'
        ? materials.rockIce
        : (type === 'magma_node' ? materials.rockVolcanic : materials.rockDark));
    const spireMat = type === 'amber_node'
      ? materials.desertAmber
      : (type === 'ice_crystal_node'
        ? materials.frostBlade
        : (type === 'magma_node' ? materials.magmaVein : materials.quartzCrystal));

    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), baseMat);
    base.scale.set(1.2, 0.55, 1.2);
    base.position.y = 0.32;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + seed;
      const h = i === 0 ? 1.18 : 0.72 + (i % 2) * 0.22;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.24 - i * 0.02, h, 5), spireMat);
      const dist = i === 0 ? 0.05 : 0.42;
      spire.position.set(Math.cos(ang) * dist, 0.42 + h * 0.42, Math.sin(ang) * dist);
      spire.rotation.z = i === 0 ? 0.08 : -Math.cos(ang) * 0.36;
      spire.rotation.x = i === 0 ? -0.05 : Math.sin(ang) * 0.36;
      spire.castShadow = true;
      group.add(spire);
    }
  }

  group.rotation.y = seed * Math.PI * 2;
  return group;
}

// 建築物 3D モデル
export function createBuildingModel(type) {
  const group = new THREE.Group();
  if (type !== 'farmland') {
    group.add(createContactShadow(type === 'bed' ? 1.25 : 1.05, 0.55));
  }

  if (type === 'campfire') {
    // 焚き火
    // 灰のベース
    const ashGeom = new THREE.CylinderGeometry(0.95, 1.05, 0.1, 12);
    const ash = new THREE.Mesh(ashGeom, materials.charcoal);
    ash.position.y = 0.05;
    ash.receiveShadow = true;
    group.add(ash);

    // 外周の石囲い
    const stoneGeom = new THREE.DodecahedronGeometry(0.24, 0);
    for (let i = 0; i < 8; i++) {
      const stone = new THREE.Mesh(stoneGeom, materials.rock);
      const angle = (i / 8) * Math.PI * 2;
      stone.position.set(Math.cos(angle) * 0.88, 0.16, Math.sin(angle) * 0.88);
      stone.castShadow = true;
      group.add(stone);
    }

    // 組み木・薪
    const logGeom = new THREE.CylinderGeometry(0.1, 0.1, 0.95, 6);
    for (let i = 0; i < 5; i++) {
      const log = new THREE.Mesh(logGeom, materials.wood);
      log.rotation.x = Math.PI / 2.7;
      log.rotation.z = (i / 5) * Math.PI * 2;
      log.position.set(0, 0.28, 0);
      log.castShadow = true;
      group.add(log);
    }

    // 炎メッシュ（立体多面体）
    const fireGroup = new THREE.Group();
    fireGroup.position.set(0, 0.55, 0);
    group.add(fireGroup);

    const fireGeom = new THREE.ConeGeometry(0.42, 0.95, 7);
    const fire = new THREE.Mesh(fireGeom, materials.fire);
    fireGroup.add(fire);

    const fireCoreGeom = new THREE.ConeGeometry(0.24, 0.65, 7);
    const fireCore = new THREE.Mesh(fireCoreGeom, materials.fireCore);
    fireGroup.add(fireCore);

    group.fireMesh = fireGroup;

    // 温かい光源（シャドウマップは太陽光に限定してキューブマップ負荷を回避）
    const light = new THREE.PointLight(0xff7700, 2.8, 22, 1.2);
    light.position.set(0, 1.2, 0);
    light.castShadow = false;
    group.add(light);
    group.light = light;

  } else if (type === 'torch') {
    // 設置型トーチ
    const baseGeom = new THREE.BoxGeometry(0.35, 0.15, 0.35);
    const base = new THREE.Mesh(baseGeom, materials.rock);
    base.position.y = 0.08;
    group.add(base);

    const poleGeom = new THREE.CylinderGeometry(0.06, 0.08, 1.85, 6);
    const pole = new THREE.Mesh(poleGeom, materials.wood);
    pole.position.y = 0.95;
    pole.castShadow = true;
    group.add(pole);

    const bandGeom = new THREE.BoxGeometry(0.22, 0.08, 0.22);
    const band = new THREE.Mesh(bandGeom, materials.ironDark);
    band.position.y = 1.75;
    group.add(band);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 1.95, 0);
    group.add(flameGroup);

    const flameGeom = new THREE.ConeGeometry(0.2, 0.48, 6);
    const flame = new THREE.Mesh(flameGeom, materials.fire);
    flameGroup.add(flame);

    const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 6), materials.fireCore);
    flameGroup.add(flameCore);
    group.fireMesh = flameGroup;

    const light = new THREE.PointLight(0xff9922, 2.0, 18, 1.2);
    light.position.set(0, 2.15, 0);
    light.castShadow = false;
    group.add(light);
    group.light = light;

  } else if (type === 'glow_lantern') {
    // 発光ランタン（石台＋鉄フレーム＋幻想的なシアン発光コア）
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.55), materials.rockDark);
    plinth.position.y = 0.12;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.15, 6), materials.ironDark);
    post.position.y = 0.78;
    post.castShadow = true;
    group.add(post);

    const cageBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.54), materials.ironDark);
    cageBase.position.y = 1.38;
    group.add(cageBase);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), materials.glowMushroomCap);
    core.position.y = 1.62;
    group.add(core);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.42), materials.lanternGlass);
    glass.position.y = 1.64;
    group.add(glass);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.32, 4), materials.ironDark);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 2.02;
    roof.castShadow = true;
    group.add(roof);

    const light = new THREE.PointLight(0x38bdf8, 2.4, 24, 1.15);
    light.position.set(0, 1.72, 0);
    light.castShadow = false;
    group.add(light);
    group.light = light;

  } else if (type === 'workbench') {
    // 作業台（厚みのある木製テーブル＋道具）
    const topGeom = new THREE.BoxGeometry(1.6, 0.22, 1.0);
    const top = new THREE.Mesh(topGeom, materials.woodPlank);
    top.position.y = 0.9;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    // 4本脚
    const legGeom = new THREE.BoxGeometry(0.18, 0.8, 0.18);
    const offsets = [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]];
    for (const [ox, oz] of offsets) {
      const leg = new THREE.Mesh(legGeom, materials.wood);
      leg.position.set(ox, 0.4, oz);
      leg.castShadow = true;
      group.add(leg);
    }

    // 下部補強棚板
    const shelfGeom = new THREE.BoxGeometry(1.3, 0.08, 0.7);
    const shelf = new THREE.Mesh(shelfGeom, materials.wood);
    shelf.position.y = 0.3;
    group.add(shelf);

    // 万力（バイス）
    const viseGeom = new THREE.BoxGeometry(0.24, 0.2, 0.18);
    const vise = new THREE.Mesh(viseGeom, materials.ironDark);
    vise.position.set(-0.6, 1.1, 0.35);
    group.add(vise);

    // 金槌・工具
    const hammerHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6), materials.wood);
    hammerHandle.rotation.z = Math.PI / 3;
    hammerHandle.position.set(0.2, 1.04, 0.1);
    const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.08), materials.iron);
    hammerHead.position.set(0.3, 1.12, 0.1);
    group.add(hammerHandle, hammerHead);

  } else if (type === 'wall') {
    // 防壁（丸太を並べた頑丈なログウォール）
    const logCount = 5;
    for (let i = 0; i < logCount; i++) {
      const logGeom = new THREE.CylinderGeometry(0.15, 0.17, 2.0, 7);
      const log = new THREE.Mesh(logGeom, (i % 2 === 0) ? materials.wood : materials.woodLight);
      log.position.set(-0.6 + i * 0.3, 1.0, 0);
      log.castShadow = true;
      log.receiveShadow = true;
      group.add(log);

      // 上部の尖り
      const tipGeom = new THREE.ConeGeometry(0.15, 0.3, 7);
      const tip = new THREE.Mesh(tipGeom, materials.wood);
      tip.position.set(-0.6 + i * 0.3, 2.15, 0);
      group.add(tip);
    }

    // 横木ブレース
    const beamGeom = new THREE.BoxGeometry(1.65, 0.15, 0.16);
    const beam1 = new THREE.Mesh(beamGeom, materials.woodPlank);
    beam1.position.set(0, 0.6, 0.14);
    const beam2 = new THREE.Mesh(beamGeom, materials.woodPlank);
    beam2.position.set(0, 1.5, 0.14);
    group.add(beam1, beam2);

  } else if (type === 'door') {
    // ドア枠
    const frameMat = materials.wood;
    const postGeom = new THREE.BoxGeometry(0.22, 2.2, 0.3);
    const postL = new THREE.Mesh(postGeom, frameMat);
    postL.position.set(-0.7, 1.1, 0);
    const postR = new THREE.Mesh(postGeom, frameMat);
    postR.position.set(0.7, 1.1, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.22, 0.3), frameMat);
    lintel.position.set(0, 2.18, 0);
    group.add(postL, postR, lintel);

    // 開閉可能な扉
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.6, 1.05, 0);
    group.add(doorPivot);
    group.doorPivot = doorPivot;

    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.12), materials.woodPlank);
    panel.position.set(0.6, 0, 0);
    panel.castShadow = true;
    doorPivot.add(panel);

    // Zブレース補強
    const braceZ = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.05), materials.wood);
    braceZ.position.set(0.6, 0.6, 0.08);
    doorPivot.add(braceZ);

    // ドアノブ / リング
    const knob = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12), materials.ironDark);
    knob.position.set(1.05, 0, 0.09);
    doorPivot.add(knob);

  } else if (type === 'chest') {
    // 木箱（チェスト）
    const boxGeom = new THREE.BoxGeometry(1.1, 0.58, 0.8);
    const box = new THREE.Mesh(boxGeom, materials.wood);
    box.position.y = 0.29;
    box.castShadow = true;
    group.add(box);

    // 金属のコーナー補強帯
    const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.59, 0.82), materials.ironDark);
    strapL.position.set(-0.4, 0.29, 0);
    const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.59, 0.82), materials.ironDark);
    strapR.position.set(0.4, 0.29, 0);
    group.add(strapL, strapR);

    // 開閉する蓋（ピボット）
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.58, -0.4);
    group.add(lidPivot);
    group.lidPivot = lidPivot;

    const lidGeom = new THREE.CylinderGeometry(0.42, 0.42, 1.15, 12, 1, false, 0, Math.PI);
    lidGeom.rotateZ(Math.PI / 2);
    const lid = new THREE.Mesh(lidGeom, materials.woodPlank);
    lid.position.set(0, 0, 0.4);
    lid.castShadow = true;
    lidPivot.add(lid);

    // 錠前
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.08), materials.gold);
    lock.position.set(0, 0.48, 0.42);
    group.add(lock);
  } else if (type === 'fence') {
    // 木の柵（3本の支柱＋先端キャップ＋2本の横木レール）
    const postPositions = [-0.76, 0, 0.76];
    for (let i = 0; i < postPositions.length; i++) {
      const px = postPositions[i];
      const postH = i === 1 ? 1.15 : 1.25;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, postH, 0.18), materials.wood);
      post.position.set(px, postH / 2, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 4), materials.woodLight);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(px, postH + 0.09, 0);
      cap.castShadow = true;
      group.add(cap);
    }

    const railGeom = new THREE.BoxGeometry(1.98, 0.14, 0.1);
    const railLow = new THREE.Mesh(railGeom, materials.woodPlank);
    railLow.position.set(0, 0.42, 0);
    railLow.castShadow = true;
    const railHigh = new THREE.Mesh(railGeom, materials.woodLight);
    railHigh.position.set(0, 0.86, 0);
    railHigh.castShadow = true;
    group.add(railLow, railHigh);

    // 結束ロープアクセント
    for (const px of [-0.76, 0.76]) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), materials.rope);
      tie.position.set(px, 0.86, 0);
      group.add(tie);
    }

  } else if (type === 'bed') {
    // ベッド（木製フレーム＋ヘッドボード＋マットレス＋毛布＋枕）
    const frameBase = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 1.82), materials.wood);
    frameBase.position.set(0, 0.28, 0);
    frameBase.castShadow = true;
    frameBase.receiveShadow = true;
    group.add(frameBase);

    // 4隅の脚・支柱
    const cornerOffsets = [
      [-0.55, -0.85, 0.95],
      [0.55, -0.85, 0.95],
      [-0.55, 0.85, 0.62],
      [0.55, 0.85, 0.62]
    ];
    for (const [cx, cz, ch] of cornerOffsets) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, ch, 0.14), materials.wood);
      leg.position.set(cx, ch / 2, cz);
      leg.castShadow = true;
      group.add(leg);
    }

    // ヘッドボード＆フットボード
    const headBoard = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.56, 0.1), materials.woodPlank);
    headBoard.position.set(0, 0.62, -0.85);
    headBoard.castShadow = true;
    const footBoard = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.3, 0.1), materials.woodPlank);
    footBoard.position.set(0, 0.45, 0.85);
    footBoard.castShadow = true;
    group.add(headBoard, footBoard);

    // マットレス
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 1.62), materials.bedMattress);
    mattress.position.set(0, 0.46, 0);
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    group.add(mattress);

    // 掛け布団（毛布＋折り返し）
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 1.1), materials.bedBlanket);
    blanket.position.set(0, 0.52, 0.26);
    blanket.castShadow = true;
    const blanketTrim = new THREE.Mesh(new THREE.BoxGeometry(1.11, 0.15, 0.18), materials.bedBlanketTrim);
    blanketTrim.position.set(0, 0.525, -0.24);
    group.add(blanket, blanketTrim);

    // 枕
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.36), materials.bedMattress);
    pillow.position.set(0, 0.58, -0.58);
    pillow.rotation.x = 0.12;
    pillow.castShadow = true;
    group.add(pillow);

  } else if (type === 'farmland') {
    // 耕された畑のベッド（木枠＋畝のある土＋水分ビジュアル＋種まき立て札）
    const frameMat = materials.wood;
    const borderL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 1.75), frameMat);
    borderL.position.set(-0.82, 0.09, 0);
    const borderR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 1.75), frameMat);
    borderR.position.set(0.82, 0.09, 0);
    const borderT = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 0.12), frameMat);
    borderT.position.set(0, 0.09, -0.82);
    const borderB = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 0.12), frameMat);
    borderB.position.set(0, 0.09, 0.82);
    group.add(borderL, borderR, borderT, borderB);

    const soilBase = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.12, 1.54), materials.soilDry);
    soilBase.position.y = 0.06;
    soilBase.receiveShadow = true;
    group.add(soilBase);

    // 3本の畝（うね）
    const ridges = [];
    for (let r = -1; r <= 1; r++) {
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.34), materials.soilDry);
      ridge.position.set(0, 0.14, r * 0.46);
      ridge.receiveShadow = true;
      ridge.castShadow = true;
      group.add(ridge);
      ridges.push(ridge);
    }

    // 水やり時の明瞭な視覚効果（溝のきらめく水＋水滴＋青い潤い縁取り）
    const waterVisualsGroup = new THREE.Group();
    waterVisualsGroup.visible = false;
    group.add(waterVisualsGroup);

    for (const fz of [-0.23, 0.23]) {
      const furrowWater = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.14), materials.waterFurrow);
      furrowWater.position.set(0, 0.13, fz);
      waterVisualsGroup.add(furrowWater);
    }

    // 畝上のきらめく水滴
    const dropletOffsets = [
      [-0.45, -0.46], [0.22, -0.46],
      [-0.18, 0], [0.46, 0],
      [-0.36, 0.46], [0.28, 0.46]
    ];
    for (const [dx, dz] of dropletOffsets) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), materials.waterDroplet);
      drop.scale.set(1.2, 0.65, 1.2);
      drop.position.set(dx, 0.20, dz);
      waterVisualsGroup.add(drop);
    }

    // コーナーの作物種別立て札（種まき時にポップアップ表示）
    const signGroup = new THREE.Group();
    signGroup.position.set(-0.74, 0.12, -0.74);
    signGroup.visible = false;
    group.add(signGroup);

    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.56, 6), materials.wood);
    stake.position.y = 0.28;
    stake.castShadow = true;
    signGroup.add(stake);

    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.05), materials.woodLight);
    plaque.position.set(0, 0.52, 0.02);
    plaque.rotation.x = -0.22;
    plaque.castShadow = true;
    signGroup.add(plaque);

    const signBadge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), materials.sproutGreen);
    signBadge.position.set(0, 0.52, 0.03);
    signBadge.rotation.x = -0.22;
    signGroup.add(signBadge);

    const cropContainer = new THREE.Group();
    cropContainer.position.y = 0.18;
    group.add(cropContainer);

    group.userData.soilMeshes = [soilBase, ...ridges];
    group.userData.waterVisualsGroup = waterVisualsGroup;
    group.userData.signGroup = signGroup;
    group.userData.signBadge = signBadge;
    group.userData.cropContainer = cropContainer;
    group.userData.lastCropKey = '';
  }

  return group;
}

// 畑の作物メッシュを生成
function buildCropStageGroup(cropId, stage) {
  const g = new THREE.Group();
  const offsets = [
    [-0.42, -0.46], [0, -0.46], [0.42, -0.46],
    [-0.42, 0], [0, 0], [0.42, 0],
    [-0.42, 0.46], [0, 0.46], [0.42, 0.46]
  ];

  const seedMat = cropId === 'carrot'
    ? materials.carrotOrange
    : (cropId === 'tomato' ? materials.tomatoRed : (cropId === 'potato' ? materials.woodLight : materials.seedGrain));

  for (const [ox, oz] of offsets) {
    const plant = new THREE.Group();
    plant.position.set(ox, 0, oz);

    if (stage === 0) {
      // 種をまいたことが一目でわかる土盛＆種粒＆はっきりした双葉
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.08, 6), materials.seedMound);
      mound.position.y = 0.04;
      plant.add(mound);

      const seed1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 5, 5), seedMat);
      seed1.position.set(-0.04, 0.08, 0.03);
      const seed2 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 5, 5), seedMat);
      seed2.position.set(0.04, 0.08, -0.02);
      plant.add(seed1, seed2);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.14, 5), materials.sproutGreen);
      stem.position.y = 0.11;
      plant.add(stem);

      const leaf1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.08), materials.sproutGreen);
      leaf1.position.set(-0.06, 0.18, 0);
      leaf1.rotation.z = 0.42;
      const leaf2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.08), materials.sproutGreen);
      leaf2.position.set(0.06, 0.18, 0);
      leaf2.rotation.z = -0.42;
      plant.add(leaf1, leaf2);
    } else if (cropId === 'wheat') {
      const h = stage === 1 ? 0.35 : (stage === 2 ? 0.62 : 0.85);
      const mat = stage >= 3 ? materials.wheatGold : (stage === 2 ? materials.leavesYellow : materials.sproutGreen);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 5), mat);
      stalk.position.y = h / 2;
      stalk.castShadow = true;
      plant.add(stalk);
      if (stage >= 2) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, stage >= 3 ? 0.26 : 0.16, 5), mat);
        ear.position.y = h + 0.08;
        ear.rotation.z = 0.12;
        plant.add(ear);
      }
    } else if (cropId === 'carrot') {
      const leafH = stage === 1 ? 0.22 : (stage === 2 ? 0.34 : 0.44);
      for (let b = 0; b < 3; b++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.06, leafH, 5), materials.leaves2);
        frond.position.y = leafH / 2 + 0.04;
        frond.rotation.z = (b - 1) * 0.28;
        plant.add(frond);
      }
      if (stage >= 3) {
        const rootTop = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 6), materials.carrotOrange);
        rootTop.rotation.x = Math.PI;
        rootTop.position.y = 0.04;
        plant.add(rootTop);
      }
    } else if (cropId === 'tomato') {
      const h = stage === 1 ? 0.3 : (stage === 2 ? 0.5 : 0.64);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + stage * 0.03, 0), materials.bushLeaves);
      bush.position.y = h * 0.55;
      bush.castShadow = true;
      plant.add(bush);
      if (stage >= 3) {
        for (let t = 0; t < 2; t++) {
          const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), materials.tomatoRed);
          fruit.position.set(t === 0 ? 0.1 : -0.1, h * 0.55 + t * 0.06, 0.1);
          plant.add(fruit);
        }
      }
    } else if (cropId === 'potato') {
      const size = stage === 1 ? 0.12 : (stage === 2 ? 0.18 : 0.22);
      const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), materials.leaves1);
      mound.scale.set(1.2, 0.75, 1.2);
      mound.position.y = size * 0.55;
      mound.castShadow = true;
      plant.add(mound);
      if (stage >= 3) {
        const blossom = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), materials.potatoFlower);
        blossom.position.set(0, size * 1.15, 0);
        plant.add(blossom);
      }
    }

    g.add(plant);
  }
  return g;
}

// 畑メッシュの状態同期（水分＋成長段階＋立て札＋荒らし揺れ）
export function updateFarmlandModel(mesh, building) {
  if (!mesh || !mesh.userData) return;

  if (mesh.userData.soilMeshes) {
    const targetMat = building.watered ? materials.soilWet : materials.soilDry;
    for (const sm of mesh.userData.soilMeshes) {
      if (sm.material !== targetMat) sm.material = targetMat;
    }
  }

  if (mesh.userData.waterVisualsGroup) {
    mesh.userData.waterVisualsGroup.visible = !!building.watered;
  }

  if (mesh.userData.signGroup && mesh.userData.signBadge) {
    if (building.cropId) {
      mesh.userData.signGroup.visible = true;
      const badgeMat = building.cropId === 'wheat'
        ? materials.wheatGold
        : (building.cropId === 'carrot'
          ? materials.carrotOrange
          : (building.cropId === 'tomato' ? materials.tomatoRed : materials.potatoSoilTint));
      if (mesh.userData.signBadge.material !== badgeMat) {
        mesh.userData.signBadge.material = badgeMat;
      }
    } else {
      mesh.userData.signGroup.visible = false;
    }
  }

  if (building.trampledTimer && building.trampledTimer > 0) {
    mesh.rotation.z = Math.sin(performance.now() * 0.04) * 0.07;
  } else {
    mesh.rotation.z = 0;
  }

  const cropContainer = mesh.userData.cropContainer;
  if (!cropContainer) return;

  const key = building.cropId ? `${building.cropId}_${building.stage}` : 'empty';
  if (mesh.userData.lastCropKey !== key) {
    mesh.userData.lastCropKey = key;
    while (cropContainer.children.length > 0) {
      cropContainer.remove(cropContainer.children[0]);
    }
    if (building.cropId) {
      cropContainer.add(buildCropStageGroup(building.cropId, building.stage));
    }
  }
}

// 野生作物 3D モデル（ワールド自生）
export function createWildCropModel(type, seed = 0) {
  const group = new THREE.Group();
  const cropId = type.replace('wild_', '');
  const stageGroup = buildCropStageGroup(cropId, 3);
  stageGroup.scale.set(1.15, 1.15, 1.15);
  stageGroup.rotation.y = seed * Math.PI * 2;
  group.add(stageGroup);
  return group;
}

// 動物 3D モデル（ウサギ・シカ）
export function createAnimalModel(type) {
  const group = new THREE.Group();
  group.add(createContactShadow(type === 'rabbit' ? 0.55 : 1.05, 0.6));

  if (type === 'rabbit') {
    // ウサギ
    const bodyGeom = new THREE.SphereGeometry(0.36, 10, 8);
    bodyGeom.scale(1, 0.85, 1.25);
    const body = new THREE.Mesh(bodyGeom, materials.rabbitBody);
    body.position.y = 0.35;
    body.castShadow = true;
    group.add(body);

    // 頭部
    const headGeom = new THREE.SphereGeometry(0.22, 10, 8);
    const head = new THREE.Mesh(headGeom, materials.rabbitBody);
    head.position.set(0, 0.52, 0.35);
    head.castShadow = true;
    group.add(head);

    // 鼻
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), materials.rabbitNose);
    nose.position.set(0, 0.5, 0.56);
    group.add(nose);

    // 耳
    const earGeom = new THREE.ConeGeometry(0.08, 0.45, 6);
    earGeom.scale(0.6, 1, 1.2);
    const ear1 = new THREE.Mesh(earGeom, materials.rabbitEarInner);
    ear1.position.set(-0.1, 0.82, 0.28);
    ear1.rotation.z = -0.15;
    ear1.rotation.x = -0.1;

    const ear2 = new THREE.Mesh(earGeom, materials.rabbitEarInner);
    ear2.position.set(0.1, 0.82, 0.28);
    ear2.rotation.z = 0.15;
    ear2.rotation.x = -0.1;
    group.add(ear1, ear2);

    // つぶらな黒目
    const eyeGeom = new THREE.SphereGeometry(0.035, 6, 6);
    const eye1 = new THREE.Mesh(eyeGeom, materials.eyePupil);
    eye1.position.set(-0.12, 0.55, 0.48);
    const eye2 = new THREE.Mesh(eyeGeom, materials.eyePupil);
    eye2.position.set(0.12, 0.55, 0.48);
    group.add(eye1, eye2);

    // 尻尾
    const tailGeom = new THREE.SphereGeometry(0.1, 6, 6);
    const tail = new THREE.Mesh(tailGeom, materials.rabbitBody);
    tail.position.set(0, 0.35, -0.42);
    group.add(tail);

  } else if (type === 'deer') {
    // シカ
    const bodyGeom = new THREE.BoxGeometry(0.72, 0.8, 1.55);
    const body = new THREE.Mesh(bodyGeom, materials.deerBody);
    body.position.y = 1.12;
    body.castShadow = true;
    group.add(body);

    // 白い腹部
    const bellyGeom = new THREE.BoxGeometry(0.68, 0.2, 1.3);
    const belly = new THREE.Mesh(bellyGeom, materials.deerBelly);
    belly.position.set(0, 0.8, 0);
    group.add(belly);

    // 首
    const neckGeom = new THREE.CylinderGeometry(0.18, 0.25, 0.75, 7);
    const neck = new THREE.Mesh(neckGeom, materials.deerBody);
    neck.position.set(0, 1.62, 0.7);
    neck.rotation.x = Math.PI / 4.8;
    neck.castShadow = true;
    group.add(neck);

    // 頭部
    const headGeom = new THREE.BoxGeometry(0.32, 0.32, 0.55);
    const head = new THREE.Mesh(headGeom, materials.deerBody);
    head.position.set(0, 1.95, 0.95);
    head.castShadow = true;
    group.add(head);

    // 枝分かれした角 (アントラー)
    const createAntler = (sign) => {
      const antler = new THREE.Group();
      const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.65, 5), materials.deerHorn);
      mainBeam.position.set(sign * 0.16, 2.3, 0.9);
      mainBeam.rotation.z = sign * -0.35;
      mainBeam.rotation.x = -0.2;
      antler.add(mainBeam);

      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.35, 5), materials.deerHorn);
      branch.position.set(sign * 0.26, 2.4, 0.95);
      branch.rotation.z = sign * -0.8;
      antler.add(branch);
      return antler;
    };
    group.add(createAntler(-1), createAntler(1));

    // 4本足（歩行アニメーション対応ピボット）
    const legs = [];
    const legGeom = new THREE.CylinderGeometry(0.08, 0.06, 0.85, 6);
    legGeom.translate(0, -0.425, 0);
    const legPos = [[-0.25, 0.84, 0.5], [0.25, 0.84, 0.5], [-0.25, 0.84, -0.5], [0.25, 0.84, -0.5]];
    for (const [lx, ly, lz] of legPos) {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, ly, lz);
      const leg = new THREE.Mesh(legGeom, materials.deerBody);
      leg.castShadow = true;
      legPivot.add(leg);

      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.14), materials.deerHoof);
      hoof.position.set(0, -0.79, 0);
      legPivot.add(hoof);

      group.add(legPivot);
      legs.push(legPivot);
    }
    group.userData.legs = legs;
  }

  return group;
}

// 敵モンスター 3D モデル（オオカミ・ゾンビ）
export function createEnemyModel(type) {
  const group = new THREE.Group();
  group.add(createContactShadow(type === 'wolf' ? 1.0 : 0.78, 0.68));
  let legs = [];
  let arms = [];

  if (type === 'wolf') {
    // オオカミ（獰猛なフォルム、光る赤目、牙）
    const bodyGeom = new THREE.BoxGeometry(0.68, 0.72, 1.45);
    const body = new THREE.Mesh(bodyGeom, materials.wolfFur);
    body.position.y = 0.78;
    body.castShadow = true;
    group.add(body);

    // 首の毛並み (たてがみ)
    const maneGeom = new THREE.BoxGeometry(0.74, 0.8, 0.55);
    const mane = new THREE.Mesh(maneGeom, materials.wolfBelly);
    mane.position.set(0, 0.85, 0.45);
    group.add(mane);

    // 頭部
    const headGeom = new THREE.BoxGeometry(0.48, 0.48, 0.55);
    const head = new THREE.Mesh(headGeom, materials.wolfFur);
    head.position.set(0, 1.1, 0.8);
    head.castShadow = true;
    group.add(head);

    // マズル・口先
    const snoutGeom = new THREE.BoxGeometry(0.28, 0.22, 0.4);
    const snout = new THREE.Mesh(snoutGeom, materials.wolfMuzzle);
    snout.position.set(0, 0.98, 1.15);
    group.add(snout);

    // 牙
    const fangGeom = new THREE.ConeGeometry(0.03, 0.08, 4);
    const fangL = new THREE.Mesh(fangGeom, materials.wolfFang);
    fangL.position.set(-0.08, 0.86, 1.18);
    fangL.rotation.x = Math.PI;
    const fangR = new THREE.Mesh(fangGeom, materials.wolfFang);
    fangR.position.set(0.08, 0.86, 1.18);
    fangR.rotation.x = Math.PI;
    group.add(fangL, fangR);

    // 尖った耳
    const earGeom = new THREE.ConeGeometry(0.1, 0.25, 4);
    const ear1 = new THREE.Mesh(earGeom, materials.wolfFur);
    ear1.position.set(-0.16, 1.42, 0.7);
    const ear2 = new THREE.Mesh(earGeom, materials.wolfFur);
    ear2.position.set(0.16, 1.42, 0.7);
    group.add(ear1, ear2);

    // 赤く光る目
    const eyeGeom = new THREE.BoxGeometry(0.09, 0.08, 0.05);
    const eye1 = new THREE.Mesh(eyeGeom, materials.wolfEye);
    eye1.position.set(-0.14, 1.15, 1.08);
    const eye2 = new THREE.Mesh(eyeGeom, materials.wolfEye);
    eye2.position.set(0.14, 1.15, 1.08);
    group.add(eye1, eye2);

    // しっぽ
    const tailGeom = new THREE.CylinderGeometry(0.08, 0.04, 0.7, 6);
    const tail = new THREE.Mesh(tailGeom, materials.wolfFur);
    tail.position.set(0, 0.65, -0.9);
    tail.rotation.x = -Math.PI / 3;
    group.add(tail);

    // 4本足（歩行アニメーション対応ピボット）
    const legGeom = new THREE.CylinderGeometry(0.09, 0.07, 0.78, 6);
    legGeom.translate(0, -0.39, 0);
    const legPos = [[-0.24, 0.78, 0.45], [0.24, 0.78, 0.45], [-0.24, 0.78, -0.45], [0.24, 0.78, -0.45]];
    for (const [lx, ly, lz] of legPos) {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, ly, lz);
      const leg = new THREE.Mesh(legGeom, materials.wolfFur);
      leg.castShadow = true;
      legPivot.add(leg);
      group.add(legPivot);
      legs.push(legPivot);
    }

  } else if (type === 'zombie') {
    // ゾンビ（ボロボロの衣服・突き出した腕・光る眼光）
    const torsoGeom = new THREE.BoxGeometry(0.72, 0.9, 0.46);
    const torso = new THREE.Mesh(torsoGeom, materials.zombieShirt);
    torso.position.y = 1.15;
    torso.castShadow = true;
    group.add(torso);

    const headGeom = new THREE.BoxGeometry(0.55, 0.55, 0.55);
    const head = new THREE.Mesh(headGeom, materials.zombieSkin);
    head.position.set(0, 1.88, 0.05);
    head.rotation.z = 0.1; // 不気味に傾いた首
    head.castShadow = true;
    group.add(head);

    // 光る緑の目
    const eyeGeom = new THREE.BoxGeometry(0.11, 0.08, 0.05);
    const eye1 = new THREE.Mesh(eyeGeom, materials.zombieEye);
    eye1.position.set(-0.15, 1.9, 0.33);
    const eye2 = new THREE.Mesh(eyeGeom, materials.zombieEye);
    eye2.position.set(0.15, 1.9, 0.33);
    group.add(eye1, eye2);

    // 前方に突き出した腕（スイングピボット）
    const armGeom = new THREE.BoxGeometry(0.22, 0.22, 0.85);
    armGeom.translate(0, 0, 0.42);
    const leftArm = new THREE.Mesh(armGeom, materials.zombieSkin);
    leftArm.position.set(-0.48, 1.45, 0.05);
    leftArm.castShadow = true;
    const rightArm = new THREE.Mesh(armGeom, materials.zombieSkin);
    rightArm.position.set(0.48, 1.45, 0.05);
    rightArm.castShadow = true;
    group.add(leftArm, rightArm);
    arms = [leftArm, rightArm];

    // 脚（ピボット）
    const legGeom = new THREE.BoxGeometry(0.28, 0.8, 0.28);
    legGeom.translate(0, -0.4, 0);
    const leftLeg = new THREE.Mesh(legGeom, materials.zombiePants);
    leftLeg.position.set(-0.2, 0.8, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(legGeom, materials.zombiePants);
    rightLeg.position.set(0.2, 0.8, 0);
    rightLeg.castShadow = true;
    group.add(leftLeg, rightLeg);
    legs = [leftLeg, rightLeg];
  }

  // 敵の頭上HPバー（夜でもターゲットを確実に視認可能）
  const hpBarGroup = new THREE.Group();
  const hpBarBgGeom = new THREE.PlaneGeometry(1.2, 0.16);
  const hpBarBgMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide, depthTest: false });
  const hpBarBg = new THREE.Mesh(hpBarBgGeom, hpBarBgMat);
  hpBarBg.renderOrder = 999;
  hpBarGroup.add(hpBarBg);

  const hpBarFillGeom = new THREE.PlaneGeometry(1.14, 0.12);
  const hpBarFillMat = new THREE.MeshBasicMaterial({
    color: type === 'wolf' ? 0xef4444 : 0x22c55e,
    side: THREE.DoubleSide,
    depthTest: false
  });
  const hpBarFill = new THREE.Mesh(hpBarFillGeom, hpBarFillMat);
  hpBarFill.position.z = 0.01;
  hpBarFill.renderOrder = 1000;
  hpBarGroup.add(hpBarFill);

  hpBarGroup.position.y = type === 'wolf' ? 1.85 : 2.55;
  group.add(hpBarGroup);

  group.userData = {
    type,
    hpBarFill,
    hpBarGroup,
    legs,
    arms
  };

  return group;
}

// 観察者（守護精霊 ナビ）3D モデル - 削除済み（非表示・空グループ）
export function createSpiritModel() {
  const group = new THREE.Group();
  return group;
}

// ドロップアイテム 3D モデル
export function createDroppedItemModel(itemId) {
  const group = new THREE.Group();

  let geom, mat;
  if (itemId === 'wood') {
    geom = new THREE.CylinderGeometry(0.12, 0.12, 0.65, 7);
    mat = materials.trunk;
  } else if (itemId === 'stone') {
    geom = new THREE.DodecahedronGeometry(0.25, 0);
    mat = materials.rock;
  } else if (itemId === 'iron_ore') {
    geom = new THREE.DodecahedronGeometry(0.26, 0);
    mat = materials.ironVein;
  } else if (itemId === 'iron_ingot') {
    geom = new THREE.BoxGeometry(0.4, 0.14, 0.22);
    mat = materials.iron;
  } else if (itemId === 'berry') {
    geom = new THREE.SphereGeometry(0.2, 6, 6);
    mat = materials.berry;
  } else if (itemId === 'raw_meat' || itemId === 'cooked_meat') {
    geom = new THREE.BoxGeometry(0.35, 0.15, 0.28);
    mat = (itemId === 'cooked_meat') ? materials.trunk : materials.rabbitEarInner;
  } else if (itemId === 'raw_fish' || itemId === 'salmon' || itemId === 'cooked_fish' || itemId === 'grilled_salmon') {
    geom = new THREE.SphereGeometry(0.22, 7, 5);
    geom.scale(1.5, 0.55, 0.75);
    mat = (itemId === 'salmon' || itemId === 'grilled_salmon') ? materials.berry : materials.iron;
  } else if (itemId === 'shrimp' || itemId === 'grilled_shrimp') {
    geom = new THREE.TorusGeometry(0.14, 0.06, 5, 8, Math.PI * 1.3);
    mat = materials.fire;
  } else if (itemId === 'seaweed') {
    geom = new THREE.BoxGeometry(0.3, 0.08, 0.35);
    mat = materials.leaves3;
  } else if (itemId === 'wheat') {
    geom = new THREE.CylinderGeometry(0.12, 0.16, 0.55, 6);
    mat = materials.wheatGold;
  } else if (itemId === 'carrot') {
    geom = new THREE.ConeGeometry(0.14, 0.45, 6);
    mat = materials.carrotOrange;
  } else if (itemId === 'tomato') {
    geom = new THREE.SphereGeometry(0.22, 8, 8);
    mat = materials.tomatoRed;
  } else if (itemId === 'potato') {
    geom = new THREE.DodecahedronGeometry(0.22, 0);
    mat = materials.woodLight;
  } else if (itemId === 'water_canteen') {
    geom = new THREE.CylinderGeometry(0.16, 0.18, 0.45, 8);
    mat = materials.wateringCanBlue;
  } else if (itemId === 'coconut') {
    geom = new THREE.SphereGeometry(0.24, 8, 7);
    mat = materials.trunkDark;
  } else if (itemId === 'cactus_fruit' || itemId === 'baobab_fruit') {
    geom = new THREE.SphereGeometry(0.21, 7, 6);
    mat = itemId === 'cactus_fruit' ? materials.cactusFlower : materials.spicePod;
  } else if (itemId === 'seashell') {
    geom = new THREE.ConeGeometry(0.22, 0.16, 6);
    mat = materials.seashellPearl;
  } else if (itemId === 'medicinal_herb') {
    geom = new THREE.BoxGeometry(0.32, 0.12, 0.24);
    mat = materials.herbLeaf;
  } else if (itemId === 'forest_mushroom' || itemId === 'glow_mushroom') {
    geom = new THREE.ConeGeometry(0.22, 0.28, 7);
    mat = itemId === 'glow_mushroom' ? materials.glowMushroomCap : materials.mushroomCap;
  } else if (itemId === 'savanna_spice') {
    geom = new THREE.DodecahedronGeometry(0.18, 0);
    mat = materials.spicePod;
  } else if (itemId === 'chestnut' || itemId === 'roasted_chestnut') {
    geom = new THREE.SphereGeometry(0.18, 7, 6);
    mat = materials.chestnutShell;
  } else if (itemId === 'maple_sap') {
    geom = new THREE.CylinderGeometry(0.12, 0.14, 0.34, 7);
    mat = materials.desertAmber;
  } else if (itemId === 'quartz_crystal') {
    geom = new THREE.OctahedronGeometry(0.22, 0);
    mat = materials.quartzCrystal;
  } else if (itemId === 'desert_amber') {
    geom = new THREE.OctahedronGeometry(0.22, 0);
    mat = materials.desertAmber;
  } else if (itemId === 'ice_crystal') {
    geom = new THREE.OctahedronGeometry(0.22, 0);
    mat = materials.frostBlade;
  } else if (itemId === 'magma_crystal') {
    geom = new THREE.OctahedronGeometry(0.22, 0);
    mat = materials.magmaBlade;
  } else if (itemId === 'healing_potion' || itemId === 'amber_elixir' || itemId === 'tide_tonic' || itemId === 'night_tonic') {
    geom = new THREE.CylinderGeometry(0.12, 0.16, 0.36, 8);
    mat = itemId === 'amber_elixir'
      ? materials.desertAmber
      : (itemId === 'tide_tonic'
        ? materials.wateringCanBlue
        : (itemId === 'night_tonic' ? materials.glowMushroomCap : materials.tomatoRed));
  } else if (
    itemId === 'shell_chowder' ||
    itemId === 'grilled_mushroom' ||
    itemId === 'mushroom_pot' ||
    itemId === 'savanna_curry' ||
    itemId === 'maple_pancake' ||
    itemId === 'snow_shaved_ice'
  ) {
    geom = new THREE.CylinderGeometry(0.22, 0.16, 0.18, 8);
    mat = itemId === 'snow_shaved_ice'
      ? materials.frostBlade
      : (itemId === 'savanna_curry' ? materials.spicePod : materials.woodLight);
  } else if (itemId === 'crystal_sword' || itemId === 'crystal_pickaxe') {
    geom = new THREE.BoxGeometry(0.16, 0.52, 0.08);
    mat = materials.crystalBlade;
  } else if (itemId === 'frost_sword') {
    geom = new THREE.BoxGeometry(0.16, 0.52, 0.08);
    mat = materials.frostBlade;
  } else if (itemId === 'magma_sword' || itemId === 'magma_pickaxe' || itemId === 'magma_axe') {
    geom = new THREE.BoxGeometry(0.18, 0.52, 0.09);
    mat = materials.magmaBlade;
  } else if (itemId === 'glow_lantern') {
    geom = new THREE.BoxGeometry(0.28, 0.36, 0.28);
    mat = materials.lanternGlass;
  } else if (itemId.endsWith('_seed')) {
    geom = new THREE.SphereGeometry(0.14, 6, 6);
    mat = materials.sproutGreen;
  } else {
    geom = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    mat = materials.woodPlank;
  }

  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  group.add(mesh);

  return group;
}

// 釣りの浮き（ボバー）3D モデル
export function createFishingBobberModel() {
  const group = new THREE.Group();

  // 下半分（白）
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, emissive: 0x550000 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, side: THREE.DoubleSide });

  const bottomHalf = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    whiteMat
  );
  group.add(bottomHalf);

  // 上半分（赤）
  const topHalf = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    redMat
  );
  group.add(topHalf);

  // 浮きの先端アンテナ
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6), materials.gold);
  antenna.position.y = 0.22;
  group.add(antenna);

  // 水面波紋リング
  const rippleGeom = new THREE.RingGeometry(0.28, 0.42, 18);
  rippleGeom.rotateX(-Math.PI / 2);
  const ripple = new THREE.Mesh(rippleGeom, ringMat);
  ripple.position.y = 0.02;
  group.add(ripple);

  // ヒット時の警告サイン（黄色いダイヤ型マーカー）
  const alertMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const alertMarker = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), alertMat);
  alertMarker.position.y = 0.78;
  alertMarker.visible = false;
  group.add(alertMarker);

  group.userData = { ripple, alertMarker };
  return group;
}
