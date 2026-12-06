export interface AABB2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label: string;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export type ZoneId =
  | 'bazaar_street'
  | 'outside_seating'
  | 'counter_front'
  | 'stall_interior'
  | 'kitchen_corner'
  | 'wash_corner'
  | 'kirana_shop'
  | 'cloth_shop'
  | 'fruit_shop'
  | 'paan_shop';

export interface AreaInfo {
  id: ZoneId;
  name: string;
}

export interface MenuItemDef {
  id: string;
  label: string;
  hindiLabel: string;
  price: number;
}

export const MENU_ITEMS: MenuItemDef[] = [
  { id: 'chai_masala', label: 'Special Masala Chai', hindiLabel: 'स्पेशल मसाला चाय', price: 15 },
  { id: 'chai_cutting', label: 'Cutting Chai', hindiLabel: 'कटिंग चाय', price: 10 },
  { id: 'samosa_hot', label: 'Hot Punjabi Samosa', hindiLabel: 'गरम समोसा', price: 20 },
  { id: 'samosa_chutney', label: 'Samosa + Chutney', hindiLabel: 'समोसा चटनी', price: 25 },
  { id: 'biscuit_chai_combo', label: 'Biscuit with Chai', hindiLabel: 'बिस्कुट व चाय', price: 20 },
];

export interface ServedOrderEntry {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export type InteractKind =
  | 'pickup'
  | 'inspect'
  | 'toggle_stove'
  | 'toggle_bulb'
  | 'jar_biscuit'
  | 'jar_lid'
  | 'samosa_case'
  | 'warmer_samosa'
  | 'serve_plate'
  | 'collect_money'
  | 'customer'
  | 'shop_door'
  | 'shop_item';

export interface InteractableDef {
  id: string;
  name: string;
  hindiName: string;
  kind: InteractKind;
  promptInspect: string;
  description: string;
  homePos: [number, number, number];
  placeSurface?: 'counter' | 'kitchen' | 'table' | 'shelf';
  isCup?: boolean;
  startsWithChai?: boolean;
  jarIndex?: number;
  shopId?: string;
  price?: number;
  entryPos?: [number, number, number];
}

export interface PlacementSurface {
  id: 'counter' | 'kitchen' | 'table' | 'shelf';
  label: string;
  y: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ShopInteriorDef {
  id: 'kirana_shop' | 'cloth_shop' | 'fruit_shop' | 'paan_shop';
  name: string;
  hindiName: string;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  height: number;
  doorX: number;
  doorWidth: number;
  wallColor: number;
  interiorWallColor: number;
  awningColor: number;
  signBg: string;
  signFg: string;
}

export const STREET_SHOPS: ShopInteriorDef[] = [
  {
    id: 'kirana_shop',
    name: 'Sharma Kirana Store',
    hindiName: 'शर्मा किराना स्टोर',
    centerX: -4.55,
    centerZ: -0.05,
    width: 4.2,
    depth: 3.0,
    height: 3.4,
    doorX: -4.55,
    doorWidth: 1.24,
    wallColor: 0xc29e6d,
    interiorWallColor: 0xd9cbb1,
    awningColor: 0x265475,
    signBg: '#233c54',
    signFg: '#f4dec0',
  },
  {
    id: 'cloth_shop',
    name: 'Bombay Cloth House',
    hindiName: 'बॉम्बे क्लॉथ हाउस',
    centerX: -9.15,
    centerZ: -0.05,
    width: 4.2,
    depth: 3.0,
    height: 3.5,
    doorX: -9.15,
    doorWidth: 1.24,
    wallColor: 0xa66552,
    interiorWallColor: 0xe3d3c0,
    awningColor: 0x8a2c22,
    signBg: '#5e2323',
    signFg: '#f5dca8',
  },
  {
    id: 'fruit_shop',
    name: 'Fresh Fruit & Sabzi',
    hindiName: 'ताज़ा फल एवं सब्ज़ी',
    centerX: 5.65,
    centerZ: -0.05,
    width: 4.2,
    depth: 3.0,
    height: 3.4,
    doorX: 5.65,
    doorWidth: 1.24,
    wallColor: 0x769179,
    interiorWallColor: 0xdde3d5,
    awningColor: 0x2a6638,
    signBg: '#244b2c',
    signFg: '#f5e7be',
  },
  {
    id: 'paan_shop',
    name: 'Bharat Paan & Drinks',
    hindiName: 'भारत पान एवं कोल्ड्रिंक्स',
    centerX: 10.25,
    centerZ: -0.05,
    width: 4.2,
    depth: 3.0,
    height: 3.5,
    doorX: 10.25,
    doorWidth: 1.24,
    wallColor: 0x9c7b67,
    interiorWallColor: 0xdfd4c7,
    awningColor: 0x6b325c,
    signBg: '#3c2544',
    signFg: '#f2d9b8',
  },
];

export const DEFAULT_SHOP_NAME = 'Apna Chai Stall';

export const STALL_DIMENSIONS = {
  widthMeters: 3.66, // 12 ft
  depthMeters: 3.05, // 10 ft
  wallHeight: 2.75,
  plinthHeight: 0.08,
  halfW: 1.83,
  halfD: 1.525,
};

export const WALK_BOUNDS = {
  minX: -12.0,
  maxX: 12.6,
  minZ: -1.48,
  maxZ: 8.6,
};

export const PLAYER_EYE_HEIGHT = 1.62;
export const PLAYER_RADIUS = 0.23;

export const INITIAL_PLAYER_SPAWN = {
  x: 0.52,
  y: PLAYER_EYE_HEIGHT,
  z: 4.35,
  yaw: 0.11,
  pitch: -0.02,
};

export function formatBilingualPrompt(
  actionVerb: string,
  englishName: string,
  hindiName: string,
): string {
  return `E / Tap: ${actionVerb} ${englishName} (${hindiName})`;
}

export function getGroundHeightAt(x: number, z: number): number {
  const halfW = STALL_DIMENSIONS.halfW + 0.06;
  const halfD = STALL_DIMENSIONS.halfD + 0.06;
  if (x >= -halfW && x <= halfW && z >= -halfD && z <= halfD) {
    return STALL_DIMENSIONS.plinthHeight;
  }
  for (const shop of STREET_SHOPS) {
    const hw = shop.width / 2 + 0.04;
    const hd = shop.depth / 2 + 0.04;
    if (
      x >= shop.centerX - hw &&
      x <= shop.centerX + hw &&
      z >= shop.centerZ - hd &&
      z <= shop.centerZ + hd
    ) {
      return STALL_DIMENSIONS.plinthHeight;
    }
  }
  return 0;
}

function buildShopColliders(): AABB2D[] {
  const list: AABB2D[] = [];
  for (const shop of STREET_SHOPS) {
    const minX = shop.centerX - shop.width / 2;
    const maxX = shop.centerX + shop.width / 2;
    const minZ = shop.centerZ - shop.depth / 2;
    const maxZ = shop.centerZ + shop.depth / 2;
    const doorHalf = shop.doorWidth / 2;
    const wallT = 0.14;

    list.push({ minX, maxX, minZ: minZ - 0.12, maxZ: minZ + wallT, label: `${shop.id}_back` });
    list.push({ minX: minX - 0.06, maxX: minX + wallT, minZ, maxZ, label: `${shop.id}_left` });
    list.push({ minX: maxX - wallT, maxX: maxX + 0.06, minZ, maxZ, label: `${shop.id}_right` });
    list.push({
      minX,
      maxX: shop.doorX - doorHalf,
      minZ: maxZ - wallT,
      maxZ: maxZ + 0.06,
      label: `${shop.id}_front_l`,
    });
    list.push({
      minX: shop.doorX + doorHalf,
      maxX,
      minZ: maxZ - wallT,
      maxZ: maxZ + 0.06,
      label: `${shop.id}_front_r`,
    });
    list.push({
      minX: minX + 0.35,
      maxX: maxX - 0.35,
      minZ: minZ + 0.15,
      maxZ: minZ + 0.72,
      label: `${shop.id}_counter`,
    });
  }
  return list;
}

export const WORLD_COLLIDERS: AABB2D[] = [
  { minX: -1.98, maxX: 1.98, minZ: -1.72, maxZ: -1.48, label: 'back_wall' },
  { minX: -2.00, maxX: -1.76, minZ: -1.55, maxZ: 1.58, label: 'left_wall' },
  { minX: 1.76, maxX: 2.00, minZ: -1.55, maxZ: 1.58, label: 'right_wall' },
  { minX: -1.82, maxX: 0.78, minZ: 0.96, maxZ: 1.56, label: 'front_counter' },
  { minX: -1.80, maxX: 1.76, minZ: -1.52, maxZ: -0.84, label: 'kitchen_counter' },

  { minX: -1.96, maxX: -0.84, minZ: 2.00, maxZ: 2.46, label: 'bench_left_1' },
  { minX: -3.25, maxX: -2.15, minZ: 2.00, maxZ: 2.46, label: 'bench_left_2' },
  { minX: -1.96, maxX: -0.84, minZ: 3.16, maxZ: 3.62, label: 'bench_front' },
  { minX: 2.06, maxX: 2.54, minZ: 1.92, maxZ: 3.18, label: 'bench_right' },
  { minX: -0.62, maxX: 0.08, minZ: 2.12, maxZ: 2.68, label: 'customer_table_1' },
  { minX: -1.74, maxX: -1.06, minZ: 2.55, maxZ: 3.07, label: 'customer_table_2' },

  ...buildShopColliders(),

  { minX: 2.45, maxX: 3.35, minZ: 0.55, maxZ: 1.55, label: 'fruit_crates' },
  { minX: 3.45, maxX: 4.95, minZ: 2.25, maxZ: 3.15, label: 'motorbike' },
  { minX: -5.4, maxX: -2.9, minZ: 6.7, maxZ: 8.2, label: 'auto_rickshaw' },
  { minX: -7.4, maxX: -6.7, minZ: 3.9, maxZ: 4.5, label: 'utility_pole_left' },
  { minX: 6.7, maxX: 7.4, minZ: 3.9, maxZ: 4.5, label: 'utility_pole_right' },

  { minX: -13.0, maxX: 13.0, minZ: 8.5, maxZ: 11.0, label: 'opposite_street_shops' },
];

const PH = STALL_DIMENSIONS.plinthHeight;

export const PLACEMENT_SURFACES: PlacementSurface[] = [
  {
    id: 'counter',
    label: 'Wooden Counter',
    y: PH + 0.94,
    minX: -1.70,
    maxX: 0.72,
    minZ: 1.00,
    maxZ: 1.50,
  },
  {
    id: 'kitchen',
    label: 'Kitchen Counter',
    y: PH + 0.88,
    minX: -1.72,
    maxX: 1.65,
    minZ: -1.46,
    maxZ: -0.88,
  },
  {
    id: 'shelf',
    label: 'Wall Cup Shelf',
    y: PH + 1.46,
    minX: -0.10,
    maxX: 1.58,
    minZ: -1.48,
    maxZ: -1.16,
  },
  {
    id: 'table',
    label: 'Customer Table',
    y: 0.66,
    minX: -0.58,
    maxX: 0.04,
    minZ: 2.16,
    maxZ: 2.64,
  },
];

export const INTERACTABLES_CATALOG: InteractableDef[] = [
  {
    id: 'samosa_warmer',
    name: 'Samosa Warmer',
    hindiName: 'समोसा केस',
    kind: 'samosa_case',
    promptInspect: 'E / Click: Open Samosa Warmer (समोसा केस)',
    description: 'Glass-front steel warmer with liftable glass lid filled with hot folded samosas.',
    homePos: [-1.25, PH + 1.18, 1.24],
  },
  {
    id: 'samosa_plate',
    name: 'Samosa Steel Plate',
    hindiName: 'समोसा प्लेट',
    kind: 'serve_plate',
    promptInspect: 'E / Tap: Pick up Samosa Steel Plate (समोसा प्लेट)',
    description: '25 cm brushed stainless steel plate with upturned rim for serving hot samosas.',
    homePos: [-0.74, PH + 0.942, 1.38],
    placeSurface: 'counter',
  },
  {
    id: 'biscuit_plate',
    name: 'Biscuit Steel Plate',
    hindiName: 'बिस्कुट प्लेट',
    kind: 'serve_plate',
    promptInspect: 'E / Tap: Pick up Biscuit Steel Plate (बिस्कुट प्लेट)',
    description: '25 cm brushed steel plate. Biscuits are always served together with a cup of chai!',
    homePos: [0.02, PH + 0.942, 1.12],
    placeSurface: 'counter',
  },
  {
    id: 'jar_biscuit_1',
    name: 'Marie Biscuit Jar',
    hindiName: 'मैरी बिस्कुट जार',
    kind: 'jar_biscuit',
    jarIndex: 0,
    promptInspect: 'E / Tap: Open Marie Biscuit Jar (मैरी बिस्कुट जार)',
    description: 'Clear glass jar packed with crisp Marie tea biscuits.',
    homePos: [0.18, PH + 0.94, 1.22],
    placeSurface: 'counter',
  },
  {
    id: 'jar_biscuit_2',
    name: 'Butter Biscuit Jar',
    hindiName: 'बटर बिस्कुट जार',
    kind: 'jar_biscuit',
    jarIndex: 1,
    promptInspect: 'E / Tap: Open Butter Biscuit Jar (बटर बिस्कुट जार)',
    description: 'Glass jar of golden jeera and butter biscuits.',
    homePos: [0.38, PH + 0.94, 1.24],
    placeSurface: 'counter',
  },
  {
    id: 'jar_biscuit_3',
    name: 'Khari Puff Jar',
    hindiName: 'खारी पफ जार',
    kind: 'jar_biscuit',
    jarIndex: 2,
    promptInspect: 'E / Tap: Open Khari Puff Jar (खारी पफ जार)',
    description: 'Flaky bakery khari puffs stacked inside a glass jar.',
    homePos: [0.57, PH + 0.94, 1.20],
    placeSurface: 'counter',
  },
  {
    id: 'jar_lid_1',
    name: 'Marie Jar Lid',
    hindiName: 'मैरी जार ढक्कन',
    kind: 'jar_lid',
    jarIndex: 0,
    promptInspect: 'E / Tap: Close Marie Biscuit Jar (मैरी जार ढक्कन)',
    description: 'Brushed steel jar lid with brass knob.',
    homePos: [0.18, PH + 1.20, 1.22],
  },
  {
    id: 'jar_lid_2',
    name: 'Butter Jar Lid',
    hindiName: 'बटर जार ढक्कन',
    kind: 'jar_lid',
    jarIndex: 1,
    promptInspect: 'E / Tap: Close Butter Biscuit Jar (बटर जार ढक्कन)',
    description: 'Brushed steel jar lid with brass knob.',
    homePos: [0.38, PH + 1.22, 1.24],
  },
  {
    id: 'jar_lid_3',
    name: 'Khari Jar Lid',
    hindiName: 'खारी जार ढक्कन',
    kind: 'jar_lid',
    jarIndex: 2,
    promptInspect: 'E / Tap: Close Khari Puff Jar (खारी जार ढक्कन)',
    description: 'Brushed steel jar lid with brass knob.',
    homePos: [0.57, PH + 1.17, 1.20],
  },
  {
    id: 'brass_kettle',
    name: 'Brass Kettle',
    hindiName: 'पीतल की केतली',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Brass Kettle (पीतल की केतली)',
    description: 'Heavy hammered brass chai kettle. Hold it and aim at any cup to pour fresh chai.',
    homePos: [-0.46, PH + 0.94, 1.26],
    placeSurface: 'counter',
  },
  {
    id: 'steel_plates',
    name: 'Steel Plate Stack',
    hindiName: 'स्टील प्लेट स्टैक',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Steel Plate (स्टील प्लेट)',
    description: '25 cm brushed stainless steel plates stacked beside the samosa warmer.',
    homePos: [-0.74, PH + 0.94, 1.16],
    placeSurface: 'counter',
  },
  {
    id: 'chai_tumbler_1',
    name: 'Chai Tumbler',
    hindiName: 'चाय गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Chai Tumbler (चाय गिलास)',
    description: 'Steaming masala chai in a classic stainless steel tumbler.',
    homePos: [-0.21, PH + 0.94, 1.33],
    placeSurface: 'counter',
    isCup: true,
    startsWithChai: true,
  },
  {
    id: 'chai_tumbler_2',
    name: 'Cutting Chai Glass',
    hindiName: 'कटिंग चाय गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Cutting Chai Glass (कटिंग चाय गिलास)',
    description: 'Hot ginger-cardamom chai steaming gently in a fluted cutting chai glass.',
    homePos: [-0.09, PH + 0.94, 1.35],
    placeSurface: 'counter',
    isCup: true,
    startsWithChai: true,
  },
  {
    id: 'chai_tumbler_3',
    name: 'Empty Steel Cup',
    hindiName: 'खाली स्टील कप',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Empty Steel Cup (खाली स्टील कप)',
    description: 'Clean stainless steel tumbler ready to pour fresh chai from the kettle.',
    homePos: [-0.22, PH + 0.94, 1.18],
    placeSurface: 'counter',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'chai_tumbler_4',
    name: 'Empty Steel Cup',
    hindiName: 'खाली स्टील कप',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Empty Steel Cup (खाली स्टील कप)',
    description: 'Clean stainless steel tumbler ready to pour fresh chai from the kettle.',
    homePos: [-0.11, PH + 0.94, 1.20],
    placeSurface: 'counter',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'chai_tumbler_5',
    name: 'Empty Cutting Glass',
    hindiName: 'खाली कटिंग गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Empty Cutting Glass (खाली कटिंग गिलास)',
    description: 'Clean ribbed glass ready for cutting chai.',
    homePos: [0.01, PH + 0.94, 1.34],
    placeSurface: 'counter',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'chai_tumbler_6',
    name: 'Empty Cutting Glass',
    hindiName: 'खाली कटिंग गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Empty Cutting Glass (खाली कटिंग गिलास)',
    description: 'Clean ribbed glass ready for cutting chai.',
    homePos: [0.06, PH + 0.94, 1.25],
    placeSurface: 'counter',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'shelf_cup_1',
    name: 'Shelf Steel Cup',
    hindiName: 'शेल्फ स्टील कप',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Shelf Steel Cup (शेल्फ स्टील कप)',
    description: 'Freshly washed steel chai tumbler resting on the wooden wall shelf.',
    homePos: [0.08, PH + 1.46, -1.32],
    placeSurface: 'shelf',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'shelf_cup_2',
    name: 'Shelf Steel Cup',
    hindiName: 'शेल्फ स्टील कप',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Shelf Steel Cup (शेल्फ स्टील कप)',
    description: 'Freshly washed steel chai tumbler resting on the wooden wall shelf.',
    homePos: [0.24, PH + 1.46, -1.32],
    placeSurface: 'shelf',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'shelf_cup_3',
    name: 'Shelf Steel Cup',
    hindiName: 'शेल्फ स्टील कप',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Shelf Steel Cup (शेल्फ स्टील कप)',
    description: 'Freshly washed steel chai tumbler resting on the wooden wall shelf.',
    homePos: [0.40, PH + 1.46, -1.32],
    placeSurface: 'shelf',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'shelf_cup_4',
    name: 'Shelf Cutting Glass',
    hindiName: 'शेल्फ कटिंग गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Shelf Cutting Glass (शेल्फ कटिंग गिलास)',
    description: 'Clean cutting-chai glass stacked along the kitchen wall shelf.',
    homePos: [0.56, PH + 1.46, -1.32],
    placeSurface: 'shelf',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'shelf_cup_5',
    name: 'Shelf Cutting Glass',
    hindiName: 'शेल्फ कटिंग गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Shelf Cutting Glass (शेल्फ कटिंग गिलास)',
    description: 'Clean cutting-chai glass stacked along the kitchen wall shelf.',
    homePos: [0.72, PH + 1.46, -1.32],
    placeSurface: 'shelf',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'shelf_cup_6',
    name: 'Shelf Cutting Glass',
    hindiName: 'शेल्फ कटिंग गिलास',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Shelf Cutting Glass (शेल्फ कटिंग गिलास)',
    description: 'Clean cutting-chai glass stacked along the kitchen wall shelf.',
    homePos: [0.88, PH + 1.46, -1.32],
    placeSurface: 'shelf',
    isCup: true,
    startsWithChai: false,
  },
  {
    id: 'chutney_bowl',
    name: 'Green Chutney Bowl',
    hindiName: 'हरी चटनी कटोरी',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Green Chutney Bowl (हरी चटनी कटोरी)',
    description: 'Hammered steel katori of fresh mint-coriander chutney with chili flecks and spoon.',
    homePos: [-0.30, PH + 0.94, 1.15],
    placeSurface: 'counter',
  },
  {
    id: 'receipt_slip',
    name: 'Paper Receipt',
    hindiName: 'बिल रसीद',
    kind: 'inspect',
    promptInspect: 'E / Tap: Inspect Paper Receipt (बिल रसीद)',
    description: 'Printed stall bill slip listing every item served and total earnings.',
    homePos: [0.64, PH + 0.943, 1.38],
  },
  {
    id: 'menu_board',
    name: 'Menu Board',
    hindiName: 'मेन्यू बोर्ड',
    kind: 'inspect',
    promptInspect: 'E / Tap: Read Menu Board (मेन्यू बोर्ड)',
    description: 'Hand-lettered inside menu board with stall name and tapri combo rates.',
    homePos: [-1.74, PH + 1.65, 0.05],
  },
  {
    id: 'wall_switch',
    name: 'Wall Light Switch',
    hindiName: 'लाइट स्विच',
    kind: 'toggle_bulb',
    promptInspect: 'E / Tap: Flip Wall Light Switch (लाइट स्विच)',
    description: 'Bakelite wall switch on the post controlling the overhead counter bulb.',
    homePos: [-1.72, PH + 1.36, 0.86],
  },
  {
    id: 'hanging_bulb',
    name: 'Counter Bulb',
    hindiName: 'काउंटर बल्ब',
    kind: 'toggle_bulb',
    promptInspect: 'E / Tap: Switch Counter Bulb (काउंटर बल्ब)',
    description: 'Warm bare tungsten filament bulb suspended above the counter.',
    homePos: [-0.34, PH + 1.90, 1.22],
  },
  {
    id: 'gas_stove',
    name: 'Gas Stove',
    hindiName: 'गैस चूल्हा',
    kind: 'toggle_stove',
    promptInspect: 'E / Tap: Toggle Gas Stove (गैस चूल्हा)',
    description: 'Two-burner commercial tapri gas stove with blue-orange flame.',
    homePos: [-1.18, PH + 0.94, -1.16],
  },
  {
    id: 'kadhai',
    name: 'Iron Kadhai',
    hindiName: 'लोहे की कड़ाही',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Iron Kadhai (लोहे की कड़ाही)',
    description: 'Deep seasoned iron kadhai simmering golden samosas over the burner.',
    homePos: [-1.42, PH + 1.05, -1.16],
  },
  {
    id: 'chai_patila',
    name: 'Chai Patila',
    hindiName: 'चाय का पतीला',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Chai Patila (चाय का पतीला)',
    description: 'Boiling steel saucepan of milk, tea leaves, crushed ginger and elaichi.',
    homePos: [-0.94, PH + 0.985, -1.16],
    placeSurface: 'kitchen',
  },
  {
    id: 'steel_canister',
    name: 'Polished Steel Canister',
    hindiName: 'स्टील डिब्बा',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Steel Canister (स्टील डिब्बा)',
    description: 'Mirror-polished stainless steel dabba for tea leaves and sugar.',
    homePos: [0.12, PH + 0.86, -1.16],
    placeSurface: 'kitchen',
  },
  {
    id: 'tea_tin',
    name: 'Masala Chai Tin',
    hindiName: 'मसाला चाय डिब्बा',
    kind: 'pickup',
    promptInspect: 'E / Tap: Pick up Masala Chai Tin (मसाला चाय डिब्बा)',
    description: 'Aromatic cardamom, clove and Assam tea spice tin.',
    homePos: [-0.28, PH + 0.86, -1.18],
    placeSurface: 'kitchen',
  },
  {
    id: 'steel_sink',
    name: 'Steel Sink',
    hindiName: 'स्टील सिंक',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Steel Sink (स्टील सिंक)',
    description: 'Well-used stainless steel tapri sink with brass faucet and drain.',
    homePos: [0.85, PH + 0.86, -1.18],
  },
  {
    id: 'matka_pots',
    name: 'Clay Matka Pots',
    hindiName: 'मिट्टी का मटका',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Clay Matka (मिट्टी का मटका)',
    description: 'Cool terracotta matka water pots on straw ring stands with brass tap & lota.',
    homePos: [1.46, PH + 0.86, -1.20],
  },
  {
    id: 'bench_left_1',
    name: 'Wooden Bench',
    hindiName: 'लकड़ी की बेंच',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Wooden Bench (लकड़ी की बेंच)',
    description: 'Weathered timber street bench with beveled planks for chai regulars.',
    homePos: [-1.40, 0.45, 2.23],
  },
  {
    id: 'bench_left_2',
    name: 'Side Street Bench',
    hindiName: 'गली की बेंच',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Side Bench (गली की बेंच)',
    description: 'Sturdy timber bench tucked beside the kirana store.',
    homePos: [-2.70, 0.45, 2.23],
  },
  {
    id: 'bench_front',
    name: 'Front Wooden Bench',
    hindiName: 'सामने की बेंच',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Front Bench (सामने की बेंच)',
    description: 'Shaded wooden bench facing the stall front.',
    homePos: [-1.40, 0.45, 3.39],
  },
  {
    id: 'bench_right',
    name: 'Street Bench',
    hindiName: 'सड़क की बेंच',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Street Bench (सड़क की बेंच)',
    description: 'Sturdy wooden bench beside the bazaar footpath.',
    homePos: [2.30, 0.45, 2.55],
  },
  {
    id: 'customer_table_1',
    name: 'Customer Table',
    hindiName: 'ग्राहक मेज़',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Customer Table (ग्राहक मेज़)',
    description: 'Small beveled wooden table for setting down chai tumblers and plates.',
    homePos: [-0.27, 0.62, 2.40],
  },
  {
    id: 'customer_table_2',
    name: 'Side Tea Table',
    hindiName: 'चाय की मेज़',
    kind: 'inspect',
    promptInspect: 'E / Tap: Look at Tea Table (चाय की मेज़)',
    description: 'Wooden tea table flanked by outside customer benches.',
    homePos: [-1.40, 0.62, 2.81],
  },

  {
    id: 'door_kirana_shop',
    name: 'Sharma Kirana Store',
    hindiName: 'शर्मा किराना स्टोर',
    kind: 'shop_door',
    shopId: 'kirana_shop',
    promptInspect: 'E / Walk In: Sharma Kirana Store (शर्मा किराना स्टोर)',
    description: 'Neighborhood grocery store stocked with tea leaves, spices, sugar, and rice sacks.',
    homePos: [-4.55, 1.2, 1.48],
    entryPos: [-4.55, PH, 0.45],
  },
  {
    id: 'door_cloth_shop',
    name: 'Bombay Cloth House',
    hindiName: 'बॉम्बे क्लॉथ हाउस',
    kind: 'shop_door',
    shopId: 'cloth_shop',
    promptInspect: 'E / Walk In: Bombay Cloth House (बॉम्बे क्लॉथ हाउस)',
    description: 'Traditional fabric & saree shop displaying cotton bolts, sarees, and handloom gamchas.',
    homePos: [-9.15, 1.2, 1.48],
    entryPos: [-9.15, PH, 0.45],
  },
  {
    id: 'door_fruit_shop',
    name: 'Fresh Fruit & Sabzi',
    hindiName: 'ताज़ा फल एवं सब्ज़ी',
    kind: 'shop_door',
    shopId: 'fruit_shop',
    promptInspect: 'E / Walk In: Fresh Fruit & Sabzi (ताज़ा फल व सब्ज़ी)',
    description: 'Fresh produce store with Nagpur oranges, apples, green herbs, ginger, and lemons.',
    homePos: [5.65, 1.2, 1.48],
    entryPos: [5.65, PH, 0.45],
  },
  {
    id: 'door_paan_shop',
    name: 'Bharat Paan & Drinks',
    hindiName: 'भारत पान एवं कोल्ड्रिंक्स',
    kind: 'shop_door',
    shopId: 'paan_shop',
    promptInspect: 'E / Walk In: Bharat Paan & Drinks (भारत पान व ड्रिंक्स)',
    description: 'Corner beverage & paan shop with cold masala soda, mango juice, and supari tins.',
    homePos: [10.25, 1.2, 1.48],
    entryPos: [10.25, PH, 0.45],
  },

  {
    id: 'shop_kirana_tea',
    name: 'Assam Tea Leaf Pack',
    hindiName: 'असम चाय पत्ती',
    kind: 'shop_item',
    shopId: 'kirana_shop',
    price: 45,
    promptInspect: 'E / Tap: Pick up / Buy Assam Tea Pack (असम चाय पत्ती · Rs 45)',
    description: 'Strong CTC Assam tea leaf packet from Sharma Kirana Store.',
    homePos: [-5.55, PH + 1.05, -1.05],
    placeSurface: 'counter',
  },
  {
    id: 'shop_kirana_elaichi',
    name: 'Green Cardamom Jar',
    hindiName: 'हरी इलायची डिब्बा',
    kind: 'shop_item',
    shopId: 'kirana_shop',
    price: 55,
    promptInspect: 'E / Tap: Pick up / Buy Cardamom Jar (हरी इलायची · Rs 55)',
    description: 'Fragrant whole green elaichi pods for masala chai.',
    homePos: [-3.55, PH + 1.05, -1.05],
    placeSurface: 'counter',
  },
  {
    id: 'shop_kirana_sugar',
    name: 'Sugar Packet',
    hindiName: 'चीनी पैकेट',
    kind: 'shop_item',
    shopId: 'kirana_shop',
    price: 40,
    promptInspect: 'E / Tap: Pick up / Buy Sugar Packet (चीनी पैकेट · Rs 40)',
    description: '1 kg crystal cane sugar packet on the kirana shelf.',
    homePos: [-6.35, PH + 1.15, -0.10],
    placeSurface: 'kitchen',
  },
  {
    id: 'shop_cloth_saree',
    name: 'Silk Saree Box',
    hindiName: 'बनारसी साड़ी बॉक्स',
    kind: 'shop_item',
    shopId: 'cloth_shop',
    price: 350,
    promptInspect: 'E / Tap: Pick up / Buy Silk Saree Box (बनारसी साड़ी · Rs 350)',
    description: 'Boxed crimson Banarasi saree folded neatly at Bombay Cloth House.',
    homePos: [-9.95, PH + 0.90, -1.05],
    placeSurface: 'table',
  },
  {
    id: 'shop_cloth_gamcha',
    name: 'Cotton Gamcha',
    hindiName: 'सूती गमछा',
    kind: 'shop_item',
    shopId: 'cloth_shop',
    price: 60,
    promptInspect: 'E / Tap: Pick up / Buy Cotton Gamcha (सूती गमछा · Rs 60)',
    description: 'Checkered handloom cotton towel woven in traditional style.',
    homePos: [-8.35, PH + 0.90, -1.05],
    placeSurface: 'counter',
  },
  {
    id: 'shop_fruit_ginger',
    name: 'Fresh Ginger & Lemons',
    hindiName: 'ताज़ा अदरक व नींबू',
    kind: 'shop_item',
    shopId: 'fruit_shop',
    price: 25,
    promptInspect: 'E / Tap: Pick up / Buy Ginger & Lemons (अदरक व नींबू · Rs 25)',
    description: 'Fresh adrak roots and yellow nimbu basket for spiced chai and lemon tea.',
    homePos: [4.85, PH + 0.92, -1.05],
    placeSurface: 'kitchen',
  },
  {
    id: 'shop_fruit_oranges',
    name: 'Nagpur Orange Basket',
    hindiName: 'नागपुर संतरा टोकरी',
    kind: 'shop_item',
    shopId: 'fruit_shop',
    price: 40,
    promptInspect: 'E / Tap: Pick up / Buy Orange Basket (नागपुर संतरा · Rs 40)',
    description: 'Sweet Nagpur oranges arranged inside Fresh Fruit & Sabzi.',
    homePos: [6.45, PH + 0.92, -1.05],
    placeSurface: 'table',
  },
  {
    id: 'shop_paan_soda',
    name: 'Masala Soda Bottle',
    hindiName: 'मसाला सोडा बोतल',
    kind: 'shop_item',
    shopId: 'paan_shop',
    price: 20,
    promptInspect: 'E / Tap: Pick up / Buy Masala Soda (मसाला सोडा · Rs 20)',
    description: 'Chilled jeera masala soda bottle from Bharat Paan & Drinks.',
    homePos: [9.45, PH + 0.95, -1.05],
    placeSurface: 'counter',
  },
  {
    id: 'shop_paan_mango',
    name: 'Mango Drink Bottle',
    hindiName: 'आम का जूस बोतल',
    kind: 'shop_item',
    shopId: 'paan_shop',
    price: 30,
    promptInspect: 'E / Tap: Pick up / Buy Mango Drink (आम का जूस · Rs 30)',
    description: 'Cold Alphonso mango drink bottle on the paan counter.',
    homePos: [11.05, PH + 0.95, -1.05],
    placeSurface: 'counter',
  },
];

export type CustomerOrderKind = 'chai' | 'samosa' | 'biscuit';
export type CustomerOutfit = 'kurta_pyjama' | 'shirt_trousers' | 'salwar_kameez' | 'saree_dupatta';

export interface BenchSeat {
  id: string;
  benchId: string;
  x: number;
  z: number;
  yaw: number;
}

export const BENCH_SEATS: BenchSeat[] = [
  { id: 'seat_l1_a', benchId: 'bench_left_1', x: -1.62, z: 2.23, yaw: 0 },
  { id: 'seat_l1_b', benchId: 'bench_left_1', x: -1.16, z: 2.23, yaw: 0 },
  { id: 'seat_l2_a', benchId: 'bench_left_2', x: -2.92, z: 2.23, yaw: 0 },
  { id: 'seat_l2_b', benchId: 'bench_left_2', x: -2.46, z: 2.23, yaw: 0 },
  { id: 'seat_fr_a', benchId: 'bench_front', x: -1.62, z: 3.39, yaw: Math.PI },
  { id: 'seat_fr_b', benchId: 'bench_front', x: -1.16, z: 3.39, yaw: Math.PI },
  { id: 'seat_rt_a', benchId: 'bench_right', x: 2.30, z: 2.26, yaw: -Math.PI / 2 },
  { id: 'seat_rt_b', benchId: 'bench_right', x: 2.30, z: 2.84, yaw: -Math.PI / 2 },
];

export interface CounterSlot {
  x: number;
  z: number;
  yaw: number;
}

export const COUNTER_ORDER_SLOTS: CounterSlot[] = [
  { x: -0.40, z: 1.82, yaw: Math.PI },
  { x: 0.35, z: 1.82, yaw: Math.PI },
  { x: -1.15, z: 1.82, yaw: Math.PI },
];

export type CustomerState =
  | 'strolling'
  | 'approaching_stall'
  | 'waiting_order'
  | 'paying'
  | 'walking_to_seat'
  | 'seated'
  | 'leaving';

export interface CustomerAgent {
  id: string;
  name: string;
  outfit: CustomerOutfit;
  shirtColor: number;
  pantsColor: number;
  accentColor: number;
  skinTone: number;
  hasBeard: boolean;
  hasGlasses: boolean;
  heightScale: number;
  x: number;
  z: number;
  yaw: number;
  state: CustomerState;
  orderKind: CustomerOrderKind;
  orderLabel: string;
  orderPrice: number;
  servedParts: { chai: boolean; biscuit: boolean };
  targetX: number;
  targetZ: number;
  slotIndex: number | null;
  seatId: string | null;
  waitTimer: number;
  walkCycle: number;
  paidAmount: number;
}

export function getOrderSpec(kind: CustomerOrderKind): { label: string; price: number } {
  if (kind === 'samosa') return { label: 'Hot Samosa', price: 20 };
  if (kind === 'biscuit') return { label: 'Biscuit with Chai', price: 20 };
  return { label: 'Masala Chai', price: 15 };
}

export function createInitialCustomers(): CustomerAgent[] {
  const specs: Array<{
    id: string;
    name: string;
    outfit: CustomerOutfit;
    shirt: number;
    pants: number;
    accent: number;
    skin: number;
    hasBeard: boolean;
    hasGlasses: boolean;
    heightScale: number;
    x: number;
    z: number;
    state: CustomerState;
    order: CustomerOrderKind;
    targetX: number;
    targetZ: number;
    slotIndex: number | null;
    seatId: string | null;
  }> = [
    {
      id: 'cust_1',
      name: 'Ramesh',
      outfit: 'shirt_trousers',
      shirt: 0xd9d1c2,
      pants: 0x2e3744,
      accent: 0x4b3525,
      skin: 0xb97c52,
      hasBeard: true,
      hasGlasses: true,
      heightScale: 1.0,
      x: -0.40,
      z: 1.82,
      state: 'waiting_order',
      order: 'samosa',
      targetX: -0.40,
      targetZ: 1.82,
      slotIndex: 0,
      seatId: null,
    },
    {
      id: 'cust_2',
      name: 'Sunita',
      outfit: 'saree_dupatta',
      shirt: 0xa6312a,
      pants: 0x7d1f1b,
      accent: 0xe3b14d,
      skin: 0xc5895d,
      hasBeard: false,
      hasGlasses: false,
      heightScale: 0.96,
      x: -2.92,
      z: 2.23,
      state: 'seated',
      order: 'chai',
      targetX: -2.92,
      targetZ: 2.23,
      slotIndex: null,
      seatId: 'seat_l2_a',
    },
    {
      id: 'cust_3',
      name: 'Vikram',
      outfit: 'kurta_pyjama',
      shirt: 0x456982,
      pants: 0xede6d8,
      accent: 0xd1b88a,
      skin: 0xa66b44,
      hasBeard: true,
      hasGlasses: false,
      heightScale: 1.02,
      x: 2.30,
      z: 2.84,
      state: 'seated',
      order: 'biscuit',
      targetX: 2.30,
      targetZ: 2.84,
      slotIndex: null,
      seatId: 'seat_rt_b',
    },
    {
      id: 'cust_4',
      name: 'Meera',
      outfit: 'salwar_kameez',
      shirt: 0x3b7a5e,
      pants: 0xdfd3bc,
      accent: 0xd9873b,
      skin: 0xc08458,
      hasBeard: false,
      hasGlasses: false,
      heightScale: 0.97,
      x: -8.6,
      z: 5.1,
      state: 'strolling',
      order: 'biscuit',
      targetX: 0.35,
      targetZ: 1.82,
      slotIndex: null,
      seatId: null,
    },
    {
      id: 'cust_5',
      name: 'Arvind',
      outfit: 'kurta_pyjama',
      shirt: 0xc49547,
      pants: 0xf0e9da,
      accent: 0x7c4824,
      skin: 0xb47950,
      hasBeard: false,
      hasGlasses: true,
      heightScale: 1.01,
      x: 9.8,
      z: 6.2,
      state: 'strolling',
      order: 'chai',
      targetX: -9.8,
      targetZ: 5.8,
      slotIndex: null,
      seatId: null,
    },
  ];

  return specs.map((s, idx) => {
    const ord = getOrderSpec(s.order);
    return {
      id: s.id,
      name: s.name,
      outfit: s.outfit,
      shirtColor: s.shirt,
      pantsColor: s.pants,
      accentColor: s.accent,
      skinTone: s.skin,
      hasBeard: s.hasBeard,
      hasGlasses: s.hasGlasses,
      heightScale: s.heightScale,
      x: s.x,
      z: s.z,
      yaw:
        s.state === 'waiting_order'
          ? Math.PI
          : s.state === 'seated'
            ? (BENCH_SEATS.find((b) => b.id === s.seatId)?.yaw ?? 0)
            : 0,
      state: s.state,
      orderKind: s.order,
      orderLabel: ord.label,
      orderPrice: ord.price,
      servedParts: { chai: false, biscuit: false },
      targetX: s.targetX,
      targetZ: s.targetZ,
      slotIndex: s.slotIndex,
      seatId: s.seatId,
      waitTimer: idx === 1 ? 8 : idx === 2 ? 11 : 0,
      walkCycle: idx * 1.4,
      paidAmount: 0,
    };
  });
}

export interface ServeOutcome {
  status: 'completed' | 'partial_chai' | 'refused_biscuit_needs_chai' | 'wrong_item';
  earnedPrice: number;
  consumedCupId?: string | null;
  message: string;
}

export function tryServeCustomerWithCombo(
  customer: CustomerAgent,
  heldItemId: string | null,
  cupHasChai: boolean,
  plateContents: { samosas: number; biscuits: number },
  nearbyCounterFilledCupId: string | null = null,
): ServeOutcome {
  if (customer.state !== 'waiting_order' || !heldItemId) {
    return { status: 'wrong_item', earnedPrice: 0, message: '' };
  }

  if (customer.orderKind === 'chai') {
    if (cupHasChai) {
      serveWaitingCustomer(customer);
      return {
        status: 'completed',
        earnedPrice: customer.orderPrice,
        consumedCupId: heldItemId,
        message: `Served Masala Chai to ${customer.name}! Collect Rs ${customer.orderPrice}`,
      };
    }
    return { status: 'wrong_item', earnedPrice: 0, message: '' };
  }

  if (customer.orderKind === 'samosa') {
    if (heldItemId === 'samosa_plate' && plateContents.samosas > 0) {
      serveWaitingCustomer(customer);
      return {
        status: 'completed',
        earnedPrice: customer.orderPrice,
        message: `Served Hot Samosa to ${customer.name}! Collect Rs ${customer.orderPrice}`,
      };
    }
    return { status: 'wrong_item', earnedPrice: 0, message: '' };
  }

  if (heldItemId === 'biscuit_plate' && plateContents.biscuits > 0) {
    if (customer.servedParts.chai) {
      customer.servedParts.biscuit = true;
      serveWaitingCustomer(customer);
      return {
        status: 'completed',
        earnedPrice: customer.orderPrice,
        message: `Served Biscuit with Chai to ${customer.name}! Collect Rs ${customer.orderPrice}`,
      };
    }
    if (nearbyCounterFilledCupId) {
      customer.servedParts.chai = true;
      customer.servedParts.biscuit = true;
      serveWaitingCustomer(customer);
      return {
        status: 'completed',
        earnedPrice: customer.orderPrice,
        consumedCupId: nearbyCounterFilledCupId,
        message: `Served Biscuit with Chai combo to ${customer.name}! Collect Rs ${customer.orderPrice}`,
      };
    }
    return {
      status: 'refused_biscuit_needs_chai',
      earnedPrice: 0,
      message: 'Biscuit ke saath chai bhi chahiye',
    };
  }

  if (cupHasChai && !customer.servedParts.chai) {
    customer.servedParts.chai = true;
    return {
      status: 'partial_chai',
      earnedPrice: 0,
      consumedCupId: heldItemId,
      message: `Placed Chai for ${customer.name} — now serve Biscuit Plate too!`,
    };
  }

  return { status: 'wrong_item', earnedPrice: 0, message: '' };
}

export function canServeCustomerWithItem(
  customer: CustomerAgent,
  heldItemId: string | null,
  cupHasChai: boolean,
  plateContents: { samosas: number; biscuits: number },
  nearbyCounterFilledCupId: string | null = null,
): boolean {
  if (customer.state !== 'waiting_order' || !heldItemId) return false;
  if (customer.orderKind === 'chai') return cupHasChai;
  if (customer.orderKind === 'samosa') {
    return heldItemId === 'samosa_plate' && plateContents.samosas > 0;
  }
  if (customer.orderKind === 'biscuit') {
    if (cupHasChai && !customer.servedParts.chai) return true;
    if (
      heldItemId === 'biscuit_plate' &&
      plateContents.biscuits > 0 &&
      (customer.servedParts.chai || Boolean(nearbyCounterFilledCupId))
    ) {
      return true;
    }
  }
  return false;
}

export function findFreeCounterSlot(customers: CustomerAgent[]): number | null {
  for (let i = 0; i < COUNTER_ORDER_SLOTS.length; i++) {
    const taken = customers.some(
      (c) =>
        (c.state === 'approaching_stall' ||
          c.state === 'waiting_order' ||
          c.state === 'paying') &&
        c.slotIndex === i,
    );
    if (!taken) return i;
  }
  return null;
}

export function findFreeBenchSeat(customers: CustomerAgent[]): BenchSeat | null {
  for (const seat of BENCH_SEATS) {
    const taken = customers.some(
      (c) => (c.state === 'walking_to_seat' || c.state === 'seated') && c.seatId === seat.id,
    );
    if (!taken) return seat;
  }
  return null;
}

export function stepCustomers(
  customers: CustomerAgent[],
  dt: number,
  seedCounter: number,
): { seedCounter: number; newlyArrivedWaiting: number } {
  let seed = seedCounter;
  let newlyArrivedWaiting = 0;
  const orderPool: CustomerOrderKind[] = ['chai', 'samosa', 'biscuit'];

  for (const c of customers) {
    if (c.state === 'waiting_order') {
      c.waitTimer += dt;
      c.yaw = Math.PI;
      if (c.waitTimer > 60) {
        c.state = 'leaving';
        c.slotIndex = null;
        c.servedParts = { chai: false, biscuit: false };
        c.targetX = (seed % 2 === 0 ? 1 : -1) * 10.2;
        c.targetZ = 5.4 + (seed % 3) * 0.45;
        seed++;
      }
      continue;
    }

    if (c.state === 'paying') {
      c.waitTimer += dt;
      c.yaw = Math.PI;
      continue;
    }

    if (c.state === 'seated') {
      c.waitTimer -= dt;
      if (c.waitTimer <= 0) {
        c.state = 'leaving';
        c.seatId = null;
        c.targetX = (seed % 2 === 0 ? 1 : -1) * 10.4;
        c.targetZ = 5.2 + (seed % 4) * 0.45;
        seed++;
      }
      continue;
    }

    let navX = c.targetX;
    let navZ = c.targetZ;
    const inLeftCluster = c.x < 0.28 && c.z > 1.88 && c.z < 3.74;
    const targetInCounter = c.targetZ < 1.98 && c.targetX > -1.4 && c.targetX < 0.6;

    if (c.state === 'approaching_stall' && targetInCounter) {
      if (c.z > 2.15 && Math.abs(c.x - 0.56) > 0.36) {
        navX = 0.56;
        navZ = Math.max(4.15, c.z);
      } else if (c.z > 1.92) {
        navX = 0.56;
        navZ = 1.82;
      }
    } else if ((c.state === 'leaving' || c.state === 'strolling') && inLeftCluster) {
      navX = 0.56;
      navZ = 4.15;
    } else if (c.state === 'leaving' && c.x > 1.95 && c.z < 3.85) {
      navX = c.x;
      navZ = 4.25;
    } else if (c.state === 'walking_to_seat') {
      const seat = BENCH_SEATS.find((s) => s.id === c.seatId);
      if (seat && seat.benchId === 'bench_right' && c.z < 3.8 && c.x < 1.8) {
        navX = 2.65;
        navZ = 4.15;
      } else if (c.z < 3.7 && c.targetX < -0.5 && c.x > -0.3) {
        navX = 0.56;
        navZ = 4.05;
      }
    }

    let dx = navX - c.x;
    let dz = navZ - c.z;
    const dist = Math.hypot(dx, dz);
    const finalDist = Math.hypot(c.targetX - c.x, c.targetZ - c.z);
    const speed = c.state === 'approaching_stall' ? 1.15 : 0.96;

    if (finalDist > 0.14) {
      for (const other of customers) {
        if (other.id === c.id || other.state === 'seated') continue;
        const ox = c.x - other.x;
        const oz = c.z - other.z;
        const od = Math.hypot(ox, oz);
        if (od > 0.001 && od < 0.65) {
          const push = ((0.65 - od) / 0.65) * 0.7;
          dx += (ox / od) * push;
          dz += (oz / od) * push;
        }
      }

      const dLen = Math.hypot(dx, dz);
      if (dLen > 0.02 && dist > 0.05) {
        const step = Math.min(dist, speed * dt);
        const nextX = c.x + (dx / dLen) * step;
        const nextZ = c.z + (dz / dLen) * step;
        if (c.state === 'walking_to_seat' && finalDist < 0.85) {
          c.x = nextX;
          c.z = nextZ;
        } else {
          const safe = resolvePlayerMovement(c.x, c.z, nextX, nextZ, 0.24, WORLD_COLLIDERS);
          c.x = safe.x;
          c.z = safe.z;
        }
        c.yaw = Math.atan2(dx, dz);
        c.walkCycle += step * 4.2;
      }
    } else {
      c.x = c.targetX;
      c.z = c.targetZ;
      if (c.state === 'approaching_stall') {
        c.state = 'waiting_order';
        c.yaw = Math.PI;
        c.waitTimer = 0;
        newlyArrivedWaiting++;
      } else if (c.state === 'walking_to_seat') {
        const seat = BENCH_SEATS.find((s) => s.id === c.seatId);
        c.state = 'seated';
        c.yaw = seat ? seat.yaw : Math.PI;
        c.waitTimer = 11 + (seed % 5);
        seed++;
      } else if (c.state === 'leaving') {
        const enterFromLeft = seed % 2 === 0;
        c.x = enterFromLeft ? -10.6 : 10.6;
        c.z = 4.75 + (seed % 5) * 0.55;
        c.state = 'strolling';
        c.targetX = enterFromLeft ? 10.2 : -10.2;
        c.targetZ = 4.65 + ((seed + 2) % 5) * 0.55;
        seed++;
      } else if (c.state === 'strolling') {
        const freeSlot = findFreeCounterSlot(customers);
        if (freeSlot !== null && seed % 2 === 0) {
          const slot = COUNTER_ORDER_SLOTS[freeSlot];
          const ordKind = orderPool[seed % orderPool.length];
          const ord = getOrderSpec(ordKind);
          c.state = 'approaching_stall';
          c.slotIndex = freeSlot;
          c.orderKind = ordKind;
          c.orderLabel = ord.label;
          c.orderPrice = ord.price;
          c.servedParts = { chai: false, biscuit: false };
          c.targetX = slot.x;
          c.targetZ = slot.z;
          seed++;
        } else {
          c.targetX = c.x > 0 ? -10.2 : 10.2;
          c.targetZ = 4.65 + (seed % 5) * 0.55;
          seed++;
        }
      }
    }
  }

  return { seedCounter: seed, newlyArrivedWaiting };
}

export function serveWaitingCustomer(customer: CustomerAgent): number {
  if (customer.state !== 'waiting_order') return 0;
  customer.state = 'paying';
  customer.paidAmount = customer.orderPrice;
  customer.waitTimer = 0;
  return customer.orderPrice;
}

export function collectPaymentFromCustomer(
  customer: CustomerAgent,
  allCustomers: CustomerAgent[],
  seed: number,
): number {
  if (customer.state !== 'paying') return 0;
  const amount = customer.paidAmount || customer.orderPrice;
  customer.paidAmount = 0;
  customer.slotIndex = null;
  customer.servedParts = { chai: false, biscuit: false };

  const freeSeat = findFreeBenchSeat(allCustomers);
  if (freeSeat) {
    customer.state = 'walking_to_seat';
    customer.seatId = freeSeat.id;
    customer.targetX = freeSeat.x;
    customer.targetZ = freeSeat.z;
  } else {
    customer.state = 'leaving';
    customer.seatId = null;
    customer.targetX = (seed % 2 === 0 ? 1 : -1) * 10.2;
    customer.targetZ = 5.4;
  }
  return amount;
}

export function resolveShopName(rawInput: string): string {
  const cleaned = rawInput.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return DEFAULT_SHOP_NAME;
  }
  return cleaned.slice(0, 28);
}

export function toDevanagariSignText(englishName: string): string {
  const normalized = resolveShopName(englishName);
  if (normalized.toLowerCase() === 'apna chai stall') {
    return 'अपना चाय स्टॉल';
  }

  const wordDict: Record<string, string> = {
    apna: 'अपना',
    chai: 'चाय',
    tea: 'टी',
    stall: 'स्टॉल',
    tapri: 'टपरी',
    corner: 'कॉर्नर',
    cafe: 'कैफे',
    house: 'हाउस',
    sharma: 'शर्मा',
    verma: 'वर्मा',
    gupta: 'गुप्ता',
    singh: 'सिंह',
    patel: 'पटेल',
    raju: 'राजू',
    bhai: 'भाई',
    ji: 'जी',
    special: 'स्पेशल',
    masala: 'मसाला',
    cutting: 'कटिंग',
    bombay: 'बॉम्बे',
    mumbai: 'मुंबई',
    delhi: 'दिल्ली',
    express: 'एक्सप्रेस',
    point: 'पॉइंट',
    junction: 'जंक्शन',
    hot: 'हॉट',
    samosa: 'समोसा',
    royal: 'रॉयल',
    golden: 'गोल्डन',
    shop: 'शॉप',
    name: 'नेम',
    your: 'योर',
    street: 'स्ट्रीट',
    bazaar: 'बाज़ार',
    india: 'इंडिया',
  };

  const words = normalized.split(' ');
  const mapped = words.map((word) => {
    const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (wordDict[clean]) return wordDict[clean];
    return transliterateWord(clean || word);
  });

  return mapped.join(' ');
}

function transliterateWord(word: string): string {
  const digraphs: [string, string][] = [
    ['chh', 'छ'],
    ['ch', 'च'],
    ['sh', 'श'],
    ['th', 'थ'],
    ['dh', 'ध'],
    ['bh', 'भ'],
    ['ph', 'फ'],
    ['kh', 'ख'],
    ['gh', 'घ'],
    ['jh', 'झ'],
    ['aa', 'आ'],
    ['ee', 'ई'],
    ['oo', 'ऊ'],
    ['ai', 'ऐ'],
    ['au', 'औ'],
  ];
  const singles: Record<string, string> = {
    a: 'अ',
    b: 'ब',
    c: 'क',
    d: 'द',
    e: 'ए',
    f: 'फ',
    g: 'ग',
    h: 'ह',
    i: 'इ',
    j: 'ज',
    k: 'क',
    l: 'ल',
    m: 'म',
    n: 'न',
    o: 'ओ',
    p: 'प',
    q: 'क',
    r: 'र',
    s: 'स',
    t: 'ट',
    u: 'उ',
    v: 'व',
    w: 'व',
    x: 'क्स',
    y: 'य',
    z: 'ज़',
  };
  const matras: Record<string, string> = {
    aa: 'ा',
    a: 'ा',
    ee: 'ी',
    i: 'ि',
    oo: 'ू',
    u: 'ु',
    e: 'े',
    ai: 'ै',
    o: 'ो',
    au: 'ौ',
  };

  let out = '';
  let i = 0;
  let prevWasConsonant = false;

  while (i < word.length) {
    const sub3 = word.slice(i, i + 3);
    const sub2 = word.slice(i, i + 2);
    const ch = word[i];

    if (/[0-9]/.test(ch)) {
      out += ch;
      prevWasConsonant = false;
      i += 1;
      continue;
    }

    if (prevWasConsonant && matras[sub2]) {
      out += matras[sub2];
      prevWasConsonant = false;
      i += 2;
      continue;
    }
    if (prevWasConsonant && matras[ch]) {
      if (ch === 'a' && i < word.length - 1) {
        prevWasConsonant = false;
        i += 1;
        continue;
      }
      out += matras[ch];
      prevWasConsonant = false;
      i += 1;
      continue;
    }

    const match3 = digraphs.find(([k]) => k === sub3);
    if (match3) {
      out += match3[1];
      prevWasConsonant = !['आ', 'ई', 'ऊ', 'ऐ', 'औ'].includes(match3[1]);
      i += 3;
      continue;
    }

    const match2 = digraphs.find(([k]) => k === sub2);
    if (match2) {
      out += match2[1];
      prevWasConsonant = !['आ', 'ई', 'ऊ', 'ऐ', 'औ'].includes(match2[1]);
      i += 2;
      continue;
    }

    if (singles[ch]) {
      out += singles[ch];
      prevWasConsonant = !['अ', 'ए', 'इ', 'ओ', 'उ'].includes(singles[ch]);
    }
    i += 1;
  }

  return out || word;
}

export function fitFontSizeToWidth(
  measureWidth: (fontPx: number) => number,
  maxWidthPx: number,
  maxFontPx: number,
  minFontPx: number,
): number {
  let size = maxFontPx;
  while (size > minFontPx) {
    if (measureWidth(size) <= maxWidthPx) {
      return size;
    }
    size -= 2;
  }
  return minFontPx;
}

export function getAreaInfo(x: number, z: number): AreaInfo {
  for (const shop of STREET_SHOPS) {
    const hw = shop.width / 2;
    const hd = shop.depth / 2;
    if (
      x >= shop.centerX - hw &&
      x <= shop.centerX + hw &&
      z >= shop.centerZ - hd &&
      z <= shop.centerZ + hd
    ) {
      return { id: shop.id, name: shop.name };
    }
  }
  if (z > 3.65 || x < -3.6 || x > 3.2) {
    return { id: 'bazaar_street', name: 'Bazaar Street' };
  }
  if (z > 1.58) {
    return { id: 'outside_seating', name: 'Outside Seating' };
  }
  if (z > 0.36 && x < 0.92) {
    return { id: 'counter_front', name: 'Counter Area' };
  }
  if (z <= -0.05 && x >= 0.45) {
    return { id: 'wash_corner', name: 'Sink & Matka Corner' };
  }
  if (z <= -0.05 && x < 0.45) {
    return { id: 'kitchen_corner', name: 'Kitchen Corner' };
  }
  return { id: 'stall_interior', name: 'Stall Walkway' };
}

export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  desiredX: number,
  desiredZ: number,
  playerRadius = PLAYER_RADIUS,
  colliders: AABB2D[] = WORLD_COLLIDERS,
): { x: number; z: number } {
  const totalDist = Math.hypot(desiredX - currentX, desiredZ - currentZ);
  const maxStep = Math.max(0.05, playerRadius * 0.45);
  const substeps = Math.max(1, Math.min(24, Math.ceil(totalDist / maxStep)));

  const stepDx = (desiredX - currentX) / substeps;
  const stepDz = (desiredZ - currentZ) / substeps;

  let x = currentX;
  let z = currentZ;

  for (let step = 1; step <= substeps; step++) {
    x = Math.max(
      WALK_BOUNDS.minX + playerRadius,
      Math.min(WALK_BOUNDS.maxX - playerRadius, x + stepDx),
    );
    z = Math.max(
      WALK_BOUNDS.minZ + playerRadius,
      Math.min(WALK_BOUNDS.maxZ - playerRadius, z + stepDz),
    );

    for (let pass = 0; pass < 3; pass++) {
      for (const box of colliders) {
        const closestX = Math.max(box.minX, Math.min(x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < playerRadius * playerRadius) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const overlap = playerRadius - dist;
            x += (dx / dist) * overlap;
            z += (dz / dist) * overlap;
          } else {
            const penLeft = Math.abs(x - box.minX);
            const penRight = Math.abs(box.maxX - x);
            const penTop = Math.abs(z - box.minZ);
            const penBottom = Math.abs(box.maxZ - z);
            const minPen = Math.min(penLeft, penRight, penTop, penBottom);
            if (minPen === penLeft) x = box.minX - playerRadius;
            else if (minPen === penRight) x = box.maxX + playerRadius;
            else if (minPen === penTop) z = box.minZ - playerRadius;
            else z = box.maxZ + playerRadius;
          }
        }
      }

      x = Math.max(
        WALK_BOUNDS.minX + playerRadius,
        Math.min(WALK_BOUNDS.maxX - playerRadius, x),
      );
      z = Math.max(
        WALK_BOUNDS.minZ + playerRadius,
        Math.min(WALK_BOUNDS.maxZ - playerRadius, z),
      );
    }
  }

  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return { x: currentX, z: currentZ };
  }

  return { x, z };
}

export function computeProximityGlow(
  playerX: number,
  playerZ: number,
): { stoveGlow: number; counterGlow: number } {
  const stoveDist = Math.hypot(playerX - -1.18, playerZ - -1.18);
  const stoveGlow = Math.max(0, Math.min(1, (2.35 - stoveDist) / 1.55));

  const counterDist = Math.hypot(playerX - -0.52, playerZ - 1.26);
  const counterGlow = Math.max(0, Math.min(1, (2.5 - counterDist) / 1.65));

  return { stoveGlow, counterGlow };
}

export function findPlacementSurfaceAt(
  worldX: number,
  worldZ: number,
  aimY?: number,
): PlacementSurface | null {
  let best: PlacementSurface | null = null;
  let bestDist = Infinity;
  for (const s of PLACEMENT_SURFACES) {
    if (
      worldX >= s.minX &&
      worldX <= s.maxX &&
      worldZ >= s.minZ &&
      worldZ <= s.maxZ
    ) {
      if (aimY === undefined) return s;
      const dy = Math.abs(aimY - s.y);
      if (dy < bestDist) {
        bestDist = dy;
        best = s;
      }
    }
  }
  return best;
}

export interface HeldState {
  heldItemId: string | null;
}

export function applyInteractAction(
  state: HeldState,
  target: InteractableDef | null,
  aimSurface: PlacementSurface | null,
): {
  nextState: HeldState;
  action: 'picked' | 'placed_surface' | 'placed_home' | 'inspected' | 'toggled_stove' | 'toggled_bulb' | 'none';
  itemId: string | null;
  message: string;
} {
  if (state.heldItemId) {
    const droppedId = state.heldItemId;
    if (aimSurface) {
      return {
        nextState: { heldItemId: null },
        action: 'placed_surface',
        itemId: droppedId,
        message: `Placed on ${aimSurface.label}`,
      };
    }
    return {
      nextState: { heldItemId: null },
      action: 'placed_home',
      itemId: droppedId,
      message: 'Put item back',
    };
  }

  if (!target) {
    return { nextState: state, action: 'none', itemId: null, message: '' };
  }

  if (target.kind === 'pickup' || target.kind === 'serve_plate') {
    return {
      nextState: { heldItemId: target.id },
      action: 'picked',
      itemId: target.id,
      message: `Picked up ${target.name} (${target.hindiName})`,
    };
  }

  if (target.kind === 'toggle_stove') {
    return {
      nextState: state,
      action: 'toggled_stove',
      itemId: target.id,
      message: 'Toggled gas burner',
    };
  }

  if (target.kind === 'toggle_bulb') {
    return {
      nextState: state,
      action: 'toggled_bulb',
      itemId: target.id,
      message: 'Switched counter bulb',
    };
  }

  return {
    nextState: state,
    action: 'inspected',
    itemId: target.id,
    message: target.description,
  };
}
