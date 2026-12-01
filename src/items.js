// アイテムおよびクラフトレシピの定義

export const ITEMS = {
  // 素材
  wood: {
    id: 'wood',
    name: '木材',
    icon: '🪵',
    category: 'materials',
    description: '木を伐採して得られる基本素材。建築や道具作りに必須。',
    maxStack: 99
  },
  stick: {
    id: 'stick',
    name: '木の棒',
    icon: '🥢',
    category: 'materials',
    description: '細い木の枝。道具の柄などに使用。',
    maxStack: 99
  },
  stone: {
    id: 'stone',
    name: '小石',
    icon: '🪨',
    category: 'materials',
    description: '硬い石。焚き火や石器の作成に使用。',
    maxStack: 99
  },
  fiber: {
    id: 'fiber',
    name: '植物繊維',
    icon: '🌾',
    category: 'materials',
    description: '草や茂みから採取した繊維。包帯作りに必要。',
    maxStack: 99
  },
  iron_ore: {
    id: 'iron_ore',
    name: '鉄鉱石',
    icon: '⛰️',
    category: 'materials',
    description: '地下や岩山から採れる貴重な金属の鉱石。',
    maxStack: 99
  },
  iron_ingot: {
    id: 'iron_ingot',
    name: '鉄インゴット',
    icon: '⛓️',
    category: 'materials',
    description: '精錬された鉄。強靭な武器や防具の材料。',
    maxStack: 99
  },

  // 食料・薬品
  berry: {
    id: 'berry',
    name: '野生のベリー',
    icon: '🫐',
    category: 'survival',
    description: '甘酸っぱい果実。空腹と喉の渇きを少し癒やす。',
    type: 'food',
    hungerRestore: 15,
    thirstRestore: 10,
    healthRestore: 2,
    maxStack: 50
  },
  raw_meat: {
    id: 'raw_meat',
    name: '生肉',
    icon: '🥩',
    category: 'survival',
    description: '動物から得た生の肉。生食すると体調を崩す危険がある。',
    type: 'food',
    hungerRestore: 20,
    thirstRestore: 0,
    healthRestore: -5,
    maxStack: 30
  },
  cooked_meat: {
    id: 'cooked_meat',
    name: '焼き肉',
    icon: '🍖',
    category: 'cooking',
    description: '焚き火でじっくり焼いた肉。体力と空腹を大きく回復！',
    type: 'food',
    hungerRestore: 55,
    thirstRestore: 5,
    healthRestore: 25,
    maxStack: 30
  },
  raw_fish: {
    id: 'raw_fish',
    name: '生魚',
    icon: '🐟',
    category: 'cooking',
    description: '海辺で釣り上げた新鮮な魚。焚き火で焼くと美味しくなる。',
    type: 'food',
    hungerRestore: 15,
    thirstRestore: 2,
    healthRestore: -2,
    maxStack: 30
  },
  salmon: {
    id: 'salmon',
    name: 'サーモン',
    icon: '🐠',
    category: 'cooking',
    description: '脂の乗った大物の魚。料理すれば極上の回復食になる。',
    type: 'food',
    hungerRestore: 22,
    thirstRestore: 4,
    healthRestore: 0,
    maxStack: 20
  },
  shrimp: {
    id: 'shrimp',
    name: 'エビ',
    icon: '🦐',
    category: 'cooking',
    description: 'プリプリの海のエビ。串焼きやシチューの具材に最適。',
    type: 'food',
    hungerRestore: 12,
    thirstRestore: 2,
    healthRestore: 0,
    maxStack: 30
  },
  seaweed: {
    id: 'seaweed',
    name: '海藻',
    icon: '🌿',
    category: 'cooking',
    description: '潮の香りがする海藻。スープやシチューに使うと喉の渇きも癒せる。',
    type: 'food',
    hungerRestore: 8,
    thirstRestore: 12,
    healthRestore: 2,
    maxStack: 50
  },
  cooked_fish: {
    id: 'cooked_fish',
    name: '焼き魚',
    icon: '🍥',
    category: 'cooking',
    description: '香ばしく焼き上げた魚。空腹と体力をバランスよく回復。',
    type: 'food',
    hungerRestore: 45,
    thirstRestore: 5,
    healthRestore: 20,
    maxStack: 30
  },
  grilled_salmon: {
    id: 'grilled_salmon',
    name: 'サーモンステーキ',
    icon: '🍣',
    category: 'cooking',
    description: 'ふっくら焼き上げた極上サーモン。高い回復効果を持つ。',
    type: 'food',
    hungerRestore: 65,
    thirstRestore: 8,
    healthRestore: 38,
    maxStack: 20
  },
  grilled_shrimp: {
    id: 'grilled_shrimp',
    name: 'エビの塩焼き',
    icon: '🍤',
    category: 'cooking',
    description: '香ばしいエビ焼き。スタミナが全快し、一定時間スタミナ消費を抑える！',
    type: 'food',
    hungerRestore: 40,
    thirstRestore: 5,
    healthRestore: 18,
    staminaRestore: 100,
    buffType: 'staminaSave',
    buffDuration: 45,
    buffLabel: '⚡ スタミナ節約',
    maxStack: 20
  },
  roasted_berry: {
    id: 'roasted_berry',
    name: '特製ベリージャム',
    icon: '🍓',
    category: 'cooking',
    description: 'ベリーを煮詰めた甘いジャム。空腹と喉の渇きを同時に癒す。',
    type: 'food',
    hungerRestore: 35,
    thirstRestore: 20,
    healthRestore: 12,
    maxStack: 30
  },
  seaweed_soup: {
    id: 'seaweed_soup',
    name: '温かい海藻スープ',
    icon: '🥣',
    category: 'cooking',
    description: 'ミネラルたっぷりのスープ。水分を大きく補給し体も温まる。',
    type: 'food',
    hungerRestore: 28,
    thirstRestore: 48,
    healthRestore: 18,
    maxStack: 20
  },
  seafood_stew: {
    id: 'seafood_stew',
    name: '海鮮シチュー',
    icon: '🍲',
    category: 'cooking',
    description: '魚介の旨味が凝縮された特製シチュー。食べるとしばらく体力が自然回復！',
    type: 'food',
    hungerRestore: 80,
    thirstRestore: 35,
    healthRestore: 45,
    buffType: 'regen',
    buffDuration: 40,
    buffLabel: '💚 体力自然回復',
    maxStack: 10
  },
  meat_stew: {
    id: 'meat_stew',
    name: 'ワイルド肉シチュー',
    icon: '🍛',
    category: 'cooking',
    description: 'お肉と果実を煮込んだスタミナ満点料理。一定時間攻撃力がアップ！',
    type: 'food',
    hungerRestore: 85,
    thirstRestore: 25,
    healthRestore: 40,
    buffType: 'attackBoost',
    buffDuration: 50,
    buffLabel: '⚔️ 攻撃力UP',
    maxStack: 10
  },
  island_feast: {
    id: 'island_feast',
    name: 'アイランド特製プレート',
    icon: '🍱',
    category: 'cooking',
    description: '肉とサーモンを贅沢に盛り付けた至高の一皿。全バイタルと体力を大幅回復！',
    type: 'food',
    hungerRestore: 100,
    thirstRestore: 40,
    healthRestore: 80,
    staminaRestore: 100,
    buffType: 'regen',
    buffDuration: 60,
    buffLabel: '💚 体力自然回復',
    maxStack: 5
  },
  bandage: {
    id: 'bandage',
    name: '包帯',
    icon: '🩹',
    category: 'survival',
    description: '傷口を保護する包帯。体力を回復する。',
    type: 'medical',
    healthRestore: 35,
    maxStack: 20
  },

  // 道具・武器
  wooden_axe: {
    id: 'wooden_axe',
    name: '木の斧',
    icon: '🪓',
    category: 'tools',
    description: '木を切るスピードが2倍になる基本的な斧。',
    type: 'tool',
    toolType: 'axe',
    chopPower: 2,
    minePower: 1,
    damage: 8,
    maxDurability: 50,
    maxStack: 1
  },
  stone_axe: {
    id: 'stone_axe',
    name: '石の斧',
    icon: '🪓',
    category: 'tools',
    description: '頑丈な石の斧。木を素早く伐採できる。',
    type: 'tool',
    toolType: 'axe',
    chopPower: 4,
    minePower: 1,
    damage: 14,
    maxDurability: 100,
    maxStack: 1
  },
  wooden_pickaxe: {
    id: 'wooden_pickaxe',
    name: '木のツルハシ',
    icon: '⛏️',
    category: 'tools',
    description: '岩を砕くことができる簡易ツルハシ。',
    type: 'tool',
    toolType: 'pickaxe',
    chopPower: 1,
    minePower: 2,
    damage: 6,
    maxDurability: 50,
    maxStack: 1
  },
  stone_pickaxe: {
    id: 'stone_pickaxe',
    name: '石のツルハシ',
    icon: '⛏️',
    category: 'tools',
    description: '硬い岩や鉄鉱石を効率よく採掘できるツルハシ。',
    type: 'tool',
    toolType: 'pickaxe',
    chopPower: 1,
    minePower: 4,
    damage: 12,
    maxDurability: 100,
    maxStack: 1
  },
  wooden_sword: {
    id: 'wooden_sword',
    name: '木の剣',
    icon: '🗡️',
    category: 'tools',
    description: '野生生物や夜の怪異から身を守る武器。',
    type: 'weapon',
    toolType: 'sword',
    damage: 18,
    maxDurability: 60,
    maxStack: 1
  },
  iron_sword: {
    id: 'iron_sword',
    name: '鉄の剣',
    icon: '⚔️',
    category: 'tools',
    description: '鋭利な鋼鉄の刃。高い攻撃力を誇る。',
    type: 'weapon',
    toolType: 'sword',
    damage: 32,
    maxDurability: 160,
    maxStack: 1
  },
  fishing_rod: {
    id: 'fishing_rod',
    name: '釣り竿',
    icon: '🎣',
    category: 'tools',
    description: '海や水辺の近くでクリック（または使用）すると魚を釣ることができる。',
    type: 'tool',
    toolType: 'fishing_rod',
    damage: 4,
    maxDurability: 40,
    maxStack: 1
  },
  torch: {
    id: 'torch',
    name: '松明',
    icon: '🕯️',
    category: 'survival',
    description: '手元や周囲を明るく照らす。夜の探索に必須。',
    type: 'placeable',
    placeType: 'torch',
    lightRadius: 180,
    maxStack: 20
  },

  // 建築・設置物
  campfire: {
    id: 'campfire',
    name: '焚き火',
    icon: '🔥',
    category: 'survival',
    description: '周囲を暖かく照らし、クリックすると料理画面を開いて様々な料理を作れる。',
    type: 'placeable',
    placeType: 'campfire',
    lightRadius: 260,
    maxStack: 10
  },
  workbench: {
    id: 'workbench',
    name: '作業台',
    icon: '🪚',
    category: 'build',
    description: 'より高度な道具、武器、建築物をクラフトできる作業台。',
    type: 'placeable',
    placeType: 'workbench',
    maxStack: 5
  },
  wooden_wall: {
    id: 'wooden_wall',
    name: '木の壁',
    icon: '🪵',
    category: 'build',
    description: 'モンスターの侵入を防ぐ頑丈な木の防壁。',
    type: 'placeable',
    placeType: 'wall',
    maxHp: 150,
    maxStack: 50
  },
  wooden_door: {
    id: 'wooden_door',
    name: '木のドア',
    icon: '🚪',
    category: 'build',
    description: '近づいてクリックすると開閉できる扉。',
    type: 'placeable',
    placeType: 'door',
    maxHp: 100,
    maxStack: 10
  },
  chest: {
    id: 'chest',
    name: '木箱 (チェスト)',
    icon: '📦',
    category: 'build',
    description: 'アイテムを最大18個安全に保管できる収納箱。',
    type: 'placeable',
    placeType: 'chest',
    maxStack: 5
  }
};

// クラフトレシピ一覧
export const RECIPES = [
  // 基本クラフト
  {
    id: 'craft_stick',
    result: 'stick',
    count: 4,
    category: 'materials',
    requiresWorkbench: false,
    ingredients: [{ id: 'wood', count: 1 }]
  },
  {
    id: 'craft_wooden_axe',
    result: 'wooden_axe',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 3 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_wooden_pickaxe',
    result: 'wooden_pickaxe',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 3 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_wooden_sword',
    result: 'wooden_sword',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 2 },
      { id: 'stick', count: 1 }
    ]
  },
  {
    id: 'craft_torch',
    result: 'torch',
    count: 2,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 1 },
      { id: 'stick', count: 1 }
    ]
  },
  {
    id: 'craft_campfire',
    result: 'campfire',
    count: 1,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 3 },
      { id: 'stone', count: 4 }
    ]
  },
  {
    id: 'craft_bandage',
    result: 'bandage',
    count: 1,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'fiber', count: 3 }
    ]
  },
  {
    id: 'craft_workbench',
    result: 'workbench',
    count: 1,
    category: 'build',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 5 }
    ]
  },

  // 作業台が必要なレシピ
  {
    id: 'craft_stone_axe',
    result: 'stone_axe',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'stone', count: 4 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_stone_pickaxe',
    result: 'stone_pickaxe',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'stone', count: 4 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_iron_sword',
    result: 'iron_sword',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'iron_ingot', count: 3 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_iron_ingot',
    result: 'iron_ingot',
    count: 1,
    category: 'materials',
    requiresWorkbench: true,
    ingredients: [
      { id: 'iron_ore', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_wooden_wall',
    result: 'wooden_wall',
    count: 2,
    category: 'build',
    requiresWorkbench: true,
    ingredients: [
      { id: 'wood', count: 3 }
    ]
  },
  {
    id: 'craft_wooden_door',
    result: 'wooden_door',
    count: 1,
    category: 'build',
    requiresWorkbench: true,
    ingredients: [
      { id: 'wood', count: 4 }
    ]
  },
  {
    id: 'craft_chest',
    result: 'chest',
    count: 1,
    category: 'build',
    requiresWorkbench: true,
    ingredients: [
      { id: 'wood', count: 6 }
    ]
  },
  {
    id: 'craft_fishing_rod',
    result: 'fishing_rod',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'stick', count: 2 },
      { id: 'fiber', count: 2 }
    ]
  },
  {
    id: 'craft_cooked_meat',
    result: 'cooked_meat',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'raw_meat', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_cooked_fish',
    result: 'cooked_fish',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'raw_fish', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_grilled_salmon',
    result: 'grilled_salmon',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'salmon', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_grilled_shrimp',
    result: 'grilled_shrimp',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'shrimp', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_roasted_berry',
    result: 'roasted_berry',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'berry', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_seaweed_soup',
    result: 'seaweed_soup',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'seaweed', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_seafood_stew',
    result: 'seafood_stew',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'raw_fish', count: 1 },
      { id: 'shrimp', count: 1 },
      { id: 'seaweed', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_meat_stew',
    result: 'meat_stew',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'raw_meat', count: 1 },
      { id: 'berry', count: 2 },
      { id: 'fiber', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_island_feast',
    result: 'island_feast',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'cooked_meat', count: 1 },
      { id: 'grilled_salmon', count: 1 },
      { id: 'berry', count: 2 }
    ]
  }
];
