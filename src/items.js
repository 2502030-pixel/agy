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
  seashell: {
    id: 'seashell',
    name: 'きれいな貝殻',
    icon: '🐚',
    category: 'materials',
    description: '【砂浜限定】波打ち際で見つかる美しい貝殻。海の薬やチャウダーの素材。',
    maxStack: 99
  },
  quartz_crystal: {
    id: 'quartz_crystal',
    name: '水晶の欠片',
    icon: '💎',
    category: 'materials',
    description: '【岩山限定】透き通った高純度の鉱物。強力な水晶装備やランタンの素材。',
    maxStack: 99
  },
  desert_amber: {
    id: 'desert_amber',
    name: '砂漠の琥珀',
    icon: '🟡',
    category: 'materials',
    description: '【砂漠限定】太陽の光を閉じ込めた黄金色の化石樹脂。秘薬や松明の材料。',
    maxStack: 99
  },
  savanna_spice: {
    id: 'savanna_spice',
    name: 'サバンナスパイス',
    icon: '🌶️',
    category: 'materials',
    description: '【サバンナ限定】芳醇で刺激的な香辛料。料理に使うとスタミナと力が湧く！',
    maxStack: 99
  },
  ice_crystal: {
    id: 'ice_crystal',
    name: '氷結晶',
    icon: '❄️',
    category: 'materials',
    description: '【雪原限定】溶けにくい澄んだ氷の結晶。冷たい武器や雪原デザートの素材。',
    maxStack: 99
  },
  magma_crystal: {
    id: 'magma_crystal',
    name: 'マグマ結晶',
    icon: '🔥',
    category: 'materials',
    description: '【火山限定】灼熱のエネルギーを帯びた紅蓮の鉱石。最強クラスの武器・道具素材。',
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
  // 農作物・種
  wheat_seed: {
    id: 'wheat_seed',
    name: '小麦の種',
    icon: '🌱',
    subIcon: '🌾',
    category: 'survival',
    description: '耕した畑（クワで作成）に植えると小麦が育つ種。',
    type: 'seed',
    cropType: 'wheat',
    maxStack: 99
  },
  carrot_seed: {
    id: 'carrot_seed',
    name: 'ニンジンの種',
    icon: '🌱',
    subIcon: '🥕',
    category: 'survival',
    description: '耕した畑に植えるとニンジンが育つ種。',
    type: 'seed',
    cropType: 'carrot',
    maxStack: 99
  },
  tomato_seed: {
    id: 'tomato_seed',
    name: 'トマトの種',
    icon: '🌱',
    subIcon: '🍅',
    category: 'survival',
    description: '耕した畑に植えるとトマトが育つ種。',
    type: 'seed',
    cropType: 'tomato',
    maxStack: 99
  },
  potato_seed: {
    id: 'potato_seed',
    name: '種イモ',
    icon: '🌱',
    subIcon: '🥔',
    category: 'survival',
    description: '耕した畑に植えるとジャガイモが育つ種イモ。',
    type: 'seed',
    cropType: 'potato',
    maxStack: 99
  },
  wheat: {
    id: 'wheat',
    name: '小麦',
    icon: '🌾',
    category: 'materials',
    description: '黄金色に実った小麦。焚き火でパンやピザに調理できる。',
    maxStack: 99
  },
  carrot: {
    id: 'carrot',
    name: 'ニンジン',
    icon: '🥕',
    category: 'cooking',
    description: '甘くてシャキシャキの新鮮なニンジン。そのままでも食べられる。',
    type: 'food',
    hungerRestore: 18,
    thirstRestore: 4,
    healthRestore: 4,
    maxStack: 50
  },
  tomato: {
    id: 'tomato',
    name: 'トマト',
    icon: '🍅',
    category: 'cooking',
    description: 'みずみずしい真っ赤なトマト。水分補給にも料理にも大活躍。',
    type: 'food',
    hungerRestore: 14,
    thirstRestore: 14,
    healthRestore: 4,
    maxStack: 50
  },
  potato: {
    id: 'potato',
    name: 'ジャガイモ',
    icon: '🥔',
    category: 'cooking',
    description: 'ほくほくしたジャガイモ。焼いたりシチューにすると絶品。',
    type: 'food',
    hungerRestore: 16,
    thirstRestore: 0,
    healthRestore: 2,
    maxStack: 50
  },
  // 野菜・小麦の新料理
  bread: {
    id: 'bread',
    name: '焼き立てパン',
    icon: '🍞',
    category: 'cooking',
    description: '小麦を香ばしく焼き上げたふっくらパン。携帯食として優秀。',
    type: 'food',
    hungerRestore: 50,
    thirstRestore: 0,
    healthRestore: 15,
    maxStack: 30
  },
  baked_potato: {
    id: 'baked_potato',
    name: 'ホクホク焼きポテト',
    icon: '🍠',
    category: 'cooking',
    description: '焚き火でじっくり焼いた甘いポテト。体力と空腹をしっかり回復。',
    type: 'food',
    hungerRestore: 48,
    thirstRestore: 0,
    healthRestore: 20,
    maxStack: 30
  },
  fresh_salad: {
    id: 'fresh_salad',
    name: 'フレッシュサラダ',
    icon: '🥗',
    category: 'cooking',
    description: '採れたて野菜とベリーの彩りサラダ。手元ですぐに作れ、喉の渇きも潤う。',
    type: 'food',
    hungerRestore: 42,
    thirstRestore: 35,
    healthRestore: 24,
    maxStack: 20
  },
  grilled_veggies: {
    id: 'grilled_veggies',
    name: '彩りグリル野菜',
    icon: '🍢',
    category: 'cooking',
    description: 'ニンジン・トマト・ジャガイモを串焼きにした栄養満点メニュー。',
    type: 'food',
    hungerRestore: 62,
    thirstRestore: 20,
    healthRestore: 30,
    maxStack: 20
  },
  tomato_soup: {
    id: 'tomato_soup',
    name: '濃厚トマトスープ',
    icon: '🍜',
    category: 'cooking',
    description: '完熟トマトの旨味が溶け込んだ温かいスープ。水分を大きく回復！',
    type: 'food',
    hungerRestore: 46,
    thirstRestore: 52,
    healthRestore: 30,
    maxStack: 20
  },
  carrot_soup: {
    id: 'carrot_soup',
    name: 'キャロットポタージュ',
    icon: '🍵',
    category: 'cooking',
    description: '甘みたっぷりのポタージュ。飲むと体が軽くなりスタミナ消費を抑える！',
    type: 'food',
    hungerRestore: 56,
    thirstRestore: 42,
    healthRestore: 35,
    buffType: 'staminaSave',
    buffDuration: 60,
    buffLabel: '⚡ スタミナ節約',
    maxStack: 20
  },
  fish_and_chips: {
    id: 'fish_and_chips',
    name: 'フィッシュ＆チップス',
    icon: '🍟',
    category: 'cooking',
    description: '釣りたての魚とポテトの黄金コンビ！スタミナ節約バフ付き。',
    type: 'food',
    hungerRestore: 75,
    thirstRestore: 0,
    healthRestore: 35,
    staminaRestore: 100,
    buffType: 'staminaSave',
    buffDuration: 60,
    buffLabel: '⚡ スタミナ節約',
    maxStack: 15
  },
  salmon_sandwich: {
    id: 'salmon_sandwich',
    name: 'サーモンサンド',
    icon: '🥪',
    category: 'cooking',
    description: '焼きたてパンにサーモンとトマトを挟んだ贅沢サンド。体力が自然回復！',
    type: 'food',
    hungerRestore: 85,
    thirstRestore: 22,
    healthRestore: 55,
    buffType: 'regen',
    buffDuration: 50,
    buffLabel: '💚 体力自然回復',
    maxStack: 10
  },
  farmer_stew: {
    id: 'farmer_stew',
    name: '農園の恵みシチュー',
    icon: '🥘',
    category: 'cooking',
    description: '野菜とお肉をじっくり煮込んだ特製シチュー。一定時間攻撃力が大幅アップ！',
    type: 'food',
    hungerRestore: 95,
    thirstRestore: 35,
    healthRestore: 65,
    buffType: 'attackBoost',
    buffDuration: 70,
    buffLabel: '⚔️ 攻撃力UP',
    maxStack: 10
  },
  island_pizza: {
    id: 'island_pizza',
    name: '黄金のアイランドピザ',
    icon: '🍕',
    category: 'cooking',
    description: '小麦生地に完熟トマトとエビをのせたご馳走！全バイタル回復＆リジェネ！',
    type: 'food',
    hungerRestore: 100,
    thirstRestore: 25,
    healthRestore: 75,
    staminaRestore: 100,
    buffType: 'regen',
    buffDuration: 75,
    buffLabel: '💚 体力自然回復',
    maxStack: 8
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

  // バイオーム固有の食材・採取品・特製料理・秘薬
  coconut: {
    id: 'coconut',
    name: 'ココナッツ',
    icon: '🥥',
    category: 'survival',
    description: '【砂浜限定】ヤシの木から採れる瑞々しい果実。空腹と喉の渇きを同時に癒す。',
    type: 'food',
    hungerRestore: 20,
    thirstRestore: 35,
    healthRestore: 6,
    maxStack: 30
  },
  cactus_fruit: {
    id: 'cactus_fruit',
    name: 'サボテンの実',
    icon: '🌵',
    category: 'survival',
    description: '【砂漠限定】棘の間に実る甘い果実。砂漠で貴重な水分を大きく補給できる。',
    type: 'food',
    hungerRestore: 18,
    thirstRestore: 38,
    healthRestore: 8,
    maxStack: 30
  },
  medicinal_herb: {
    id: 'medicinal_herb',
    name: '薬草',
    icon: '🌿',
    category: 'survival',
    description: '【草原限定】癒やしの成分を含む野生の薬草。そのまま食べても少し体力が回復。',
    type: 'food',
    hungerRestore: 4,
    thirstRestore: 4,
    healthRestore: 14,
    maxStack: 50
  },
  forest_mushroom: {
    id: 'forest_mushroom',
    name: '森のキノコ',
    icon: '🍄',
    category: 'cooking',
    description: '【森林限定】深い森の木陰に育つキノコ。焚き火で焼くと香り高く美味しくなる。',
    type: 'food',
    hungerRestore: 12,
    thirstRestore: 2,
    healthRestore: -2,
    maxStack: 50
  },
  baobab_fruit: {
    id: 'baobab_fruit',
    name: 'バオバブの実',
    icon: '🥭',
    category: 'survival',
    description: '【サバンナ限定】アカシアの大地で実る栄養豊富な果実。スタミナも回復！',
    type: 'food',
    hungerRestore: 24,
    thirstRestore: 18,
    healthRestore: 6,
    staminaRestore: 45,
    maxStack: 30
  },
  glow_mushroom: {
    id: 'glow_mushroom',
    name: '発光キノコ',
    icon: '🍄',
    category: 'survival',
    description: '【湿地帯限定】青白く神秘的に光るキノコ。食べるとスタミナが回復し、ランタン材料にもなる。',
    type: 'food',
    hungerRestore: 12,
    thirstRestore: 8,
    healthRestore: 8,
    staminaRestore: 40,
    maxStack: 50
  },
  chestnut: {
    id: 'chestnut',
    name: '秋の栗',
    icon: '🌰',
    category: 'cooking',
    description: '【紅葉の森限定】落ち葉の下に転がる艶やかな栗。焚き火で焼くと絶品！',
    type: 'food',
    hungerRestore: 14,
    thirstRestore: 0,
    healthRestore: 3,
    maxStack: 50
  },
  maple_sap: {
    id: 'maple_sap',
    name: 'メープル樹液',
    icon: '🍁',
    category: 'cooking',
    description: '【紅葉の森限定】カエデの木から採れる甘い樹液。パンケーキやかき氷のシロップになる。',
    type: 'food',
    hungerRestore: 10,
    thirstRestore: 16,
    healthRestore: 4,
    staminaRestore: 30,
    maxStack: 30
  },
  healing_potion: {
    id: 'healing_potion',
    name: '特製回復薬',
    icon: '🧪',
    category: 'survival',
    description: '薬草とベリーを調合した高品質の回復薬。体力を大幅に回復する。',
    type: 'medical',
    healthRestore: 75,
    maxStack: 15
  },
  amber_elixir: {
    id: 'amber_elixir',
    name: '黄金の秘薬',
    icon: '🏺',
    category: 'survival',
    description: '砂漠の琥珀と薬草を練り上げた究極の秘薬。体力を100回復する！',
    type: 'medical',
    healthRestore: 100,
    maxStack: 10
  },
  tide_tonic: {
    id: 'tide_tonic',
    name: '潮風のリフレッシュ薬',
    icon: '🥤',
    category: 'survival',
    description: '貝殻と海藻のミネラル飲料。水分・体力・スタミナを一気に回復！',
    type: 'food',
    hungerRestore: 10,
    thirstRestore: 55,
    healthRestore: 25,
    staminaRestore: 100,
    maxStack: 15
  },
  night_tonic: {
    id: 'night_tonic',
    name: '蛍光のスタミナ薬',
    icon: '⚗️',
    category: 'survival',
    description: '発光キノコから抽出した活力薬。スタミナ全快＆長時間スタミナ節約バフ！',
    type: 'food',
    hungerRestore: 20,
    thirstRestore: 35,
    healthRestore: 20,
    staminaRestore: 100,
    buffType: 'staminaSave',
    buffDuration: 90,
    buffLabel: '⚡ スタミナ節約',
    maxStack: 15
  },
  shell_chowder: {
    id: 'shell_chowder',
    name: '貝殻の海鮮チャウダー',
    icon: '🍲',
    category: 'cooking',
    description: '貝殻の出汁とココナッツミルクの濃厚チャウダー。体力が持続的に自然回復！',
    type: 'food',
    hungerRestore: 75,
    thirstRestore: 35,
    healthRestore: 55,
    buffType: 'regen',
    buffDuration: 55,
    buffLabel: '💚 体力自然回復',
    maxStack: 12
  },
  grilled_mushroom: {
    id: 'grilled_mushroom',
    name: '香ばし焼きキノコ',
    icon: '🍢',
    category: 'cooking',
    description: '焚き火でじっくり炙った森のキノコ。森の香りが広がる栄養食。',
    type: 'food',
    hungerRestore: 42,
    thirstRestore: 5,
    healthRestore: 22,
    maxStack: 30
  },
  mushroom_pot: {
    id: 'mushroom_pot',
    name: '森のキノコ鍋',
    icon: '🍲',
    category: 'cooking',
    description: '森のキノコと薬草、お肉を煮込んだ特製鍋。攻撃力がアップする！',
    type: 'food',
    hungerRestore: 82,
    thirstRestore: 25,
    healthRestore: 48,
    buffType: 'attackBoost',
    buffDuration: 55,
    buffLabel: '⚔️ 攻撃力UP',
    maxStack: 10
  },
  savanna_curry: {
    id: 'savanna_curry',
    name: 'スパイシーサバンナカレー',
    icon: '🍛',
    category: 'cooking',
    description: 'サバンナのスパイスが効いた本格カレー！全バイタル回復＆長時間攻撃力UP！',
    type: 'food',
    hungerRestore: 95,
    thirstRestore: 15,
    healthRestore: 55,
    staminaRestore: 100,
    buffType: 'attackBoost',
    buffDuration: 80,
    buffLabel: '⚔️ 攻撃力UP',
    maxStack: 10
  },
  roasted_chestnut: {
    id: 'roasted_chestnut',
    name: 'ホクホク焼き栗',
    icon: '🌰',
    category: 'cooking',
    description: '紅葉の森の秋の味覚。甘くて香ばしい焼き栗。',
    type: 'food',
    hungerRestore: 46,
    thirstRestore: 0,
    healthRestore: 20,
    maxStack: 30
  },
  maple_pancake: {
    id: 'maple_pancake',
    name: 'メープルパンケーキ',
    icon: '🥞',
    category: 'cooking',
    description: '焼きたて生地にメープル樹液をたっぷりかけたご馳走。スタミナ節約バフ付き！',
    type: 'food',
    hungerRestore: 82,
    thirstRestore: 12,
    healthRestore: 45,
    staminaRestore: 100,
    buffType: 'staminaSave',
    buffDuration: 60,
    buffLabel: '⚡ スタミナ節約',
    maxStack: 15
  },
  snow_shaved_ice: {
    id: 'snow_shaved_ice',
    name: '雪原のかき氷',
    icon: '🍧',
    category: 'cooking',
    description: '氷結晶にベリーとメープルをかけたひんやりスイーツ。渇きを一気に潤す！',
    type: 'food',
    hungerRestore: 32,
    thirstRestore: 75,
    healthRestore: 28,
    staminaRestore: 65,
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
  crystal_sword: {
    id: 'crystal_sword',
    name: '水晶の剣',
    icon: '💠',
    category: 'tools',
    description: '岩山の水晶で鍛えた美しい宝剣。鉄の剣を上回る切れ味と耐久性を持つ。',
    type: 'weapon',
    toolType: 'sword',
    damage: 38,
    maxDurability: 200,
    maxStack: 1
  },
  crystal_pickaxe: {
    id: 'crystal_pickaxe',
    name: '水晶のツルハシ',
    icon: '⛏️',
    category: 'tools',
    description: '硬い鉱脈や結晶岩を素早く砕く高品質ツルハシ。',
    type: 'tool',
    toolType: 'pickaxe',
    chopPower: 1,
    minePower: 6,
    damage: 18,
    maxDurability: 180,
    maxStack: 1
  },
  frost_sword: {
    id: 'frost_sword',
    name: 'フロストソード',
    icon: '❄️',
    category: 'tools',
    description: '雪原の氷結晶を封じ込めた冷気の長剣。高い攻撃力と優れた耐久力を誇る。',
    type: 'weapon',
    toolType: 'sword',
    damage: 41,
    maxDurability: 210,
    maxStack: 1
  },
  magma_sword: {
    id: 'magma_sword',
    name: '灼熱のマグマ剣',
    icon: '🔥',
    category: 'tools',
    description: '火山のマグマ結晶から鍛造された最強クラスの剣。圧倒的な破壊力を誇る！',
    type: 'weapon',
    toolType: 'sword',
    damage: 48,
    maxDurability: 260,
    maxStack: 1
  },
  magma_pickaxe: {
    id: 'magma_pickaxe',
    name: 'マグマのツルハシ',
    icon: '⛏️',
    category: 'tools',
    description: '火山の熱を帯びた最高峰のツルハシ。あらゆる岩を一瞬で採掘できる。',
    type: 'tool',
    toolType: 'pickaxe',
    chopPower: 2,
    minePower: 7,
    damage: 20,
    maxDurability: 240,
    maxStack: 1
  },
  magma_axe: {
    id: 'magma_axe',
    name: 'マグマの斧',
    icon: '🪓',
    category: 'tools',
    description: '灼熱の刃を持つ最高峰の斧。巨木もあっという間に伐採できる。',
    type: 'tool',
    toolType: 'axe',
    chopPower: 7,
    minePower: 2,
    damage: 22,
    maxDurability: 240,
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
  wooden_hoe: {
    id: 'wooden_hoe',
    name: '木のクワ',
    icon: '⚒️',
    category: 'tools',
    description: '地面をクリックして耕し、種を植えられる「畑」を作る農具。',
    type: 'tool',
    toolType: 'hoe',
    damage: 6,
    maxDurability: 60,
    maxStack: 1
  },
  stone_hoe: {
    id: 'stone_hoe',
    name: '石のクワ',
    icon: '⚒️',
    category: 'tools',
    description: '丈夫な石製のクワ。たくさんの畑を効率よく耕せる。',
    type: 'tool',
    toolType: 'hoe',
    damage: 10,
    maxDurability: 130,
    maxStack: 1
  },
  watering_can: {
    id: 'watering_can',
    name: 'じょうろ',
    icon: '🚿',
    category: 'tools',
    description: '畑に水やりをして作物の成長速度を2.5倍にする。水辺でいつでも使用可能。',
    type: 'tool',
    toolType: 'watering_can',
    damage: 2,
    maxStack: 1
  },
  water_canteen: {
    id: 'water_canteen',
    name: '水筒',
    icon: '🧴',
    category: 'tools',
    description: '水辺で満たせる携帯用の飲料容器。どこでも右クリックで飲める。',
    type: 'tool',
    toolType: 'water_canteen',
    damage: 2,
    maxDurability: 5,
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
  },
  wooden_fence: {
    id: 'wooden_fence',
    name: '木の柵',
    icon: '🚧',
    category: 'build',
    description: '野生生物やゾンビの侵入を防ぎ、大切な畑を守る木の柵。',
    type: 'placeable',
    placeType: 'fence',
    maxHp: 120,
    maxStack: 50
  },
  bed: {
    id: 'bed',
    name: 'ベッド',
    icon: '🛏️',
    category: 'build',
    description: '夜(18:00〜6:00)に眠って朝まで休み、体力回復＆リスポーン地点を設定できる。',
    type: 'placeable',
    placeType: 'bed',
    maxHp: 100,
    maxStack: 1
  },
  glow_lantern: {
    id: 'glow_lantern',
    name: '光輝ランタン',
    icon: '🏮',
    category: 'build',
    description: '湿地帯の発光キノコと水晶で作る神秘的な常夜灯。広範囲を美しく照らす。',
    type: 'placeable',
    placeType: 'glow_lantern',
    lightRadius: 230,
    maxHp: 80,
    maxStack: 10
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
    id: 'craft_wooden_fence',
    result: 'wooden_fence',
    count: 4,
    category: 'build',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 2 },
      { id: 'stick', count: 4 }
    ]
  },
  {
    id: 'craft_bed',
    result: 'bed',
    count: 1,
    category: 'build',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 5 },
      { id: 'fiber', count: 6 }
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
    id: 'craft_wooden_hoe',
    result: 'wooden_hoe',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 2 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_stone_hoe',
    result: 'stone_hoe',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'stone', count: 3 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_watering_can',
    result: 'watering_can',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 3 },
      { id: 'fiber', count: 1 }
    ]
  },
  {
    id: 'craft_water_canteen',
    result: 'water_canteen',
    count: 1,
    category: 'tools',
    requiresWorkbench: false,
    ingredients: [
      { id: 'wood', count: 2 },
      { id: 'fiber', count: 3 }
    ]
  },
  {
    id: 'craft_wheat_seed',
    result: 'wheat_seed',
    count: 2,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [{ id: 'wheat', count: 1 }]
  },
  {
    id: 'craft_carrot_seed',
    result: 'carrot_seed',
    count: 2,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [{ id: 'carrot', count: 1 }]
  },
  {
    id: 'craft_tomato_seed',
    result: 'tomato_seed',
    count: 2,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [{ id: 'tomato', count: 1 }]
  },
  {
    id: 'craft_potato_seed',
    result: 'potato_seed',
    count: 2,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [{ id: 'potato', count: 1 }]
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
  },
  {
    id: 'craft_bread',
    result: 'bread',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'wheat', count: 3 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_baked_potato',
    result: 'baked_potato',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'potato', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_fresh_salad',
    result: 'fresh_salad',
    count: 1,
    category: 'cooking',
    requiresCampfire: false,
    requiresWorkbench: false,
    ingredients: [
      { id: 'tomato', count: 2 },
      { id: 'carrot', count: 1 },
      { id: 'berry', count: 1 }
    ]
  },
  {
    id: 'craft_grilled_veggies',
    result: 'grilled_veggies',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'carrot', count: 1 },
      { id: 'tomato', count: 1 },
      { id: 'potato', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_tomato_soup',
    result: 'tomato_soup',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'tomato', count: 2 },
      { id: 'carrot', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_carrot_soup',
    result: 'carrot_soup',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'carrot', count: 2 },
      { id: 'potato', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_fish_and_chips',
    result: 'fish_and_chips',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'raw_fish', count: 1 },
      { id: 'potato', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_salmon_sandwich',
    result: 'salmon_sandwich',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'bread', count: 1 },
      { id: 'grilled_salmon', count: 1 },
      { id: 'tomato', count: 1 }
    ]
  },
  {
    id: 'craft_farmer_stew',
    result: 'farmer_stew',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'carrot', count: 1 },
      { id: 'potato', count: 1 },
      { id: 'tomato', count: 1 },
      { id: 'raw_meat', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_island_pizza',
    result: 'island_pizza',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'wheat', count: 2 },
      { id: 'tomato', count: 2 },
      { id: 'shrimp', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },

  // バイオーム固有アイテムのクラフト＆料理レシピ
  {
    id: 'craft_healing_potion',
    result: 'healing_potion',
    count: 1,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'medicinal_herb', count: 2 },
      { id: 'berry', count: 2 }
    ]
  },
  {
    id: 'craft_amber_elixir',
    result: 'amber_elixir',
    count: 1,
    category: 'survival',
    requiresWorkbench: true,
    ingredients: [
      { id: 'desert_amber', count: 2 },
      { id: 'medicinal_herb', count: 2 }
    ]
  },
  {
    id: 'craft_amber_torch',
    result: 'torch',
    count: 4,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'desert_amber', count: 1 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_tide_tonic',
    result: 'tide_tonic',
    count: 1,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'seashell', count: 2 },
      { id: 'seaweed', count: 1 }
    ]
  },
  {
    id: 'craft_night_tonic',
    result: 'night_tonic',
    count: 1,
    category: 'survival',
    requiresWorkbench: false,
    ingredients: [
      { id: 'glow_mushroom', count: 2 },
      { id: 'seaweed', count: 1 }
    ]
  },
  {
    id: 'craft_glow_lantern',
    result: 'glow_lantern',
    count: 1,
    category: 'build',
    requiresWorkbench: true,
    ingredients: [
      { id: 'glow_mushroom', count: 2 },
      { id: 'quartz_crystal', count: 1 },
      { id: 'wood', count: 2 }
    ]
  },
  {
    id: 'craft_crystal_sword',
    result: 'crystal_sword',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'quartz_crystal', count: 3 },
      { id: 'iron_ingot', count: 2 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_crystal_pickaxe',
    result: 'crystal_pickaxe',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'quartz_crystal', count: 3 },
      { id: 'iron_ingot', count: 1 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_frost_sword',
    result: 'frost_sword',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'ice_crystal', count: 3 },
      { id: 'iron_ingot', count: 2 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_magma_sword',
    result: 'magma_sword',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'magma_crystal', count: 3 },
      { id: 'iron_ingot', count: 3 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_magma_pickaxe',
    result: 'magma_pickaxe',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'magma_crystal', count: 2 },
      { id: 'iron_ingot', count: 2 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_magma_axe',
    result: 'magma_axe',
    count: 1,
    category: 'tools',
    requiresWorkbench: true,
    ingredients: [
      { id: 'magma_crystal', count: 2 },
      { id: 'iron_ingot', count: 2 },
      { id: 'stick', count: 2 }
    ]
  },
  {
    id: 'craft_shell_chowder',
    result: 'shell_chowder',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'seashell', count: 1 },
      { id: 'raw_fish', count: 1 },
      { id: 'coconut', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_grilled_mushroom',
    result: 'grilled_mushroom',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'forest_mushroom', count: 2 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_mushroom_pot',
    result: 'mushroom_pot',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'forest_mushroom', count: 2 },
      { id: 'raw_meat', count: 1 },
      { id: 'medicinal_herb', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_savanna_curry',
    result: 'savanna_curry',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'baobab_fruit', count: 2 },
      { id: 'savanna_spice', count: 1 },
      { id: 'raw_meat', count: 1 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_roasted_chestnut',
    result: 'roasted_chestnut',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'chestnut', count: 3 },
      { id: 'wood', count: 1 }
    ]
  },
  {
    id: 'craft_maple_pancake',
    result: 'maple_pancake',
    count: 1,
    category: 'cooking',
    requiresCampfire: true,
    requiresWorkbench: false,
    ingredients: [
      { id: 'wheat', count: 2 },
      { id: 'maple_sap', count: 2 },
      { id: 'berry', count: 1 }
    ]
  },
  {
    id: 'craft_snow_shaved_ice',
    result: 'snow_shaved_ice',
    count: 1,
    category: 'cooking',
    requiresCampfire: false,
    requiresWorkbench: false,
    ingredients: [
      { id: 'ice_crystal', count: 2 },
      { id: 'berry', count: 2 },
      { id: 'maple_sap', count: 1 }
    ]
  }
];
