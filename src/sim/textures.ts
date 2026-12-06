import * as THREE from 'three';
import {
  MENU_ITEMS,
  fitFontSizeToWidth,
  resolveShopName,
  toDevanagariSignText,
  type ServedOrderEntry,
} from './worldLogic';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTexture(
  tex: THREE.CanvasTexture,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export interface TextureBundle {
  wallAlbedo: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  wallRoughness: THREE.CanvasTexture;
  wallTilesAlbedo: THREE.CanvasTexture;
  plinthAlbedo: THREE.CanvasTexture;
  counterAlbedo: THREE.CanvasTexture;
  counterBump: THREE.CanvasTexture;
  counterRoughness: THREE.CanvasTexture;
  benchAlbedo: THREE.CanvasTexture;
  tinRoofAlbedo: THREE.CanvasTexture;
  tinRoofBump: THREE.CanvasTexture;
  tinRoofRoughness: THREE.CanvasTexture;
  floorAlbedo: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  streetAlbedo: THREE.CanvasTexture;
  streetBump: THREE.CanvasTexture;
  cityFacadeAlbedo: THREE.CanvasTexture;
  matkaAlbedo: THREE.CanvasTexture;
  chutneyAlbedo: THREE.CanvasTexture;
  posterPrimary: THREE.CanvasTexture;
  posterSecondary: THREE.CanvasTexture;
  dirtySinkAlbedo: THREE.CanvasTexture;
  samosaAlbedo: THREE.CanvasTexture;
  biscuitAlbedo: THREE.CanvasTexture;
  steelPlateRoughness: THREE.CanvasTexture;
  steelPlateBump: THREE.CanvasTexture;
  clothWeaveAlbedo: THREE.CanvasTexture;
  shopInteriorWallAlbedo: THREE.CanvasTexture;
  steamSprite: THREE.CanvasTexture;
  neighborSigns: THREE.CanvasTexture[];
  signboard: THREE.CanvasTexture;
  menuBoard: THREE.CanvasTexture;
  receipt: THREE.CanvasTexture;
  updateShopText: (shopName: string, servedItems?: ServedOrderEntry[]) => void;
  updateReceipt: (shopName: string, servedItems: ServedOrderEntry[]) => void;
  dispose: () => void;
}

export function createTextureBundle(
  initialShopName: string,
  maxAnisotropy: number,
): TextureBundle {
  const created: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    created.push(t);
    return t;
  };

  // 1. Peeling sea-green painted timber walls & posts + interior dado wall tiles + plinth masonry
  const wallPair = buildPeelingSeaGreenTextures(maxAnisotropy);
  track(wallPair.albedo);
  track(wallPair.bump);
  track(wallPair.roughness);
  const wallTilesAlbedo = track(buildWallTilesTexture(maxAnisotropy));
  const plinthAlbedo = track(buildPlinthTexture(maxAnisotropy));

  // 2. Warm wooden counter & clean weathered bench timber
  const counterPair = buildWarmWoodCounterTextures(maxAnisotropy);
  track(counterPair.albedo);
  track(counterPair.bump);
  track(counterPair.roughness);
  const benchAlbedo = track(buildBenchWoodTexture(maxAnisotropy));

  // 3. Corrugated Indian tin roof weathered zinc + dust + rust
  const tinPair = buildCorrugatedTinTextures(maxAnisotropy);
  track(tinPair.albedo);
  track(tinPair.bump);
  track(tinPair.roughness);

  // 4. Realistic worn stall floor tiles with one cracked concrete patch + dusty bazaar street
  const floorPair = buildStallFloorTextures(maxAnisotropy);
  track(floorPair.albedo);
  track(floorPair.bump);

  const streetPair = buildStreetTextures(maxAnisotropy);
  track(streetPair.albedo);
  track(streetPair.bump);

  // 5. City skyline building facade + neighboring shop boards
  const cityFacadeAlbedo = track(buildCityFacadeTexture(maxAnisotropy));
  const neighborSigns = [
    track(buildNeighborSignTexture(maxAnisotropy, 'शर्मा किराना स्टोर', 'SHARMA KIRANA STORE', '#253c52', '#f4dec0')),
    track(buildNeighborSignTexture(maxAnisotropy, 'बॉम्बे क्लॉथ हाउस', 'BOMBAY CLOTH HOUSE', '#592323', '#f5dca8')),
    track(buildNeighborSignTexture(maxAnisotropy, 'ताज़ा फल एवं सब्ज़ी', 'FRESH FRUIT & SABZI', '#244b2c', '#f5e7be')),
    track(buildNeighborSignTexture(maxAnisotropy, 'भारत पान एवं कोल्ड्रिंक्स', 'BHARAT PAAN & DRINKS', '#3c2544', '#f2d9b8')),
  ];

  // 6. Hand-painted Bollywood posters
  const posterPrimary = track(buildBollywoodPosterTexture(maxAnisotropy, true));
  const posterSecondary = track(buildBollywoodPosterTexture(maxAnisotropy, false));

  // 7. Matka clay, realistic chutney, dirty sink, samosa crust, biscuit, steam sprite
  const matkaAlbedo = track(buildMatkaTexture(maxAnisotropy));
  const chutneyAlbedo = track(buildChutneyTexture(maxAnisotropy));
  const dirtySinkAlbedo = track(buildDirtySinkTexture(maxAnisotropy));
  const samosaAlbedo = track(buildSamosaCrustTexture(maxAnisotropy));
  const biscuitAlbedo = track(buildBiscuitTexture(maxAnisotropy));
  const steelPlatePair = buildBrushedSteelPlateTextures(maxAnisotropy);
  track(steelPlatePair.roughness);
  track(steelPlatePair.bump);
  const clothWeaveAlbedo = track(buildClothWeaveTexture(maxAnisotropy));
  const shopInteriorWallAlbedo = track(buildShopInteriorWallTexture(maxAnisotropy));
  const steamSprite = track(buildSteamSpriteTexture());

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1024;
  signCanvas.height = 256;
  drawSignboardCanvas(signCanvas, initialShopName);
  const signboard = track(
    configureTexture(new THREE.CanvasTexture(signCanvas), true, maxAnisotropy),
  );

  const menuCanvas = document.createElement('canvas');
  menuCanvas.width = 512;
  menuCanvas.height = 640;
  drawMenuBoardCanvas(menuCanvas, initialShopName);
  const menuBoard = track(
    configureTexture(new THREE.CanvasTexture(menuCanvas), true, maxAnisotropy),
  );

  const receiptCanvas = document.createElement('canvas');
  receiptCanvas.width = 384;
  receiptCanvas.height = 512;
  drawReceiptCanvas(receiptCanvas, initialShopName, []);
  const receipt = track(
    configureTexture(new THREE.CanvasTexture(receiptCanvas), true, maxAnisotropy),
  );

  let lastRenderedName = resolveShopName(initialShopName);
  let lastServedList: ServedOrderEntry[] = [];

  return {
    wallAlbedo: wallPair.albedo,
    wallBump: wallPair.bump,
    wallRoughness: wallPair.roughness,
    wallTilesAlbedo,
    plinthAlbedo,
    counterAlbedo: counterPair.albedo,
    counterBump: counterPair.bump,
    counterRoughness: counterPair.roughness,
    benchAlbedo,
    tinRoofAlbedo: tinPair.albedo,
    tinRoofBump: tinPair.bump,
    tinRoofRoughness: tinPair.roughness,
    floorAlbedo: floorPair.albedo,
    floorBump: floorPair.bump,
    streetAlbedo: streetPair.albedo,
    streetBump: streetPair.bump,
    cityFacadeAlbedo,
    matkaAlbedo,
    chutneyAlbedo,
    posterPrimary,
    posterSecondary,
    dirtySinkAlbedo,
    samosaAlbedo,
    biscuitAlbedo,
    steelPlateRoughness: steelPlatePair.roughness,
    steelPlateBump: steelPlatePair.bump,
    clothWeaveAlbedo,
    shopInteriorWallAlbedo,
    steamSprite,
    neighborSigns,
    signboard,
    menuBoard,
    receipt,
    updateShopText: (shopName: string, servedItems?: ServedOrderEntry[]) => {
      const normalized = resolveShopName(shopName);
      if (servedItems) lastServedList = servedItems;
      if (normalized === lastRenderedName && !servedItems) return;
      lastRenderedName = normalized;
      drawSignboardCanvas(signCanvas, normalized);
      signboard.needsUpdate = true;
      drawMenuBoardCanvas(menuCanvas, normalized);
      menuBoard.needsUpdate = true;
      drawReceiptCanvas(receiptCanvas, normalized, lastServedList);
      receipt.needsUpdate = true;
    },
    updateReceipt: (shopName: string, servedItems: ServedOrderEntry[]) => {
      lastServedList = servedItems;
      const normalized = resolveShopName(shopName);
      lastRenderedName = normalized;
      drawReceiptCanvas(receiptCanvas, normalized, servedItems);
      receipt.needsUpdate = true;
    },
    dispose: () => {
      for (const tex of created) tex.dispose();
    },
  };
}

function buildPeelingSeaGreenTextures(maxAnisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const rng = mulberry32(4109);

  ctx.fillStyle = '#5c7566';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#c8c8c8';
  rctx.fillRect(0, 0, size, size);

  const plankCount = 8;
  const plankW = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const px = p * plankW;
    const toneShift = (rng() - 0.5) * 14;
    ctx.fillStyle = `rgb(${Math.round(90 + toneShift)}, ${Math.round(118 + toneShift)}, ${Math.round(101 + toneShift)})`;
    ctx.fillRect(px, 0, plankW - 2, size);

    for (let g = 0; g < 26; g++) {
      const gx = px + rng() * (plankW - 4);
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(35, 52, 42, 0.14)' : 'rgba(148, 175, 155, 0.12)';
      ctx.lineWidth = 0.8 + rng() * 1.1;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(
        gx + (rng() - 0.5) * 4,
        size * 0.35,
        gx + (rng() - 0.5) * 4,
        size * 0.7,
        gx + (rng() - 0.5) * 3,
        size,
      );
      ctx.stroke();

      bctx.strokeStyle = 'rgba(70,70,70,0.32)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.lineTo(gx, size);
      bctx.stroke();
    }

    ctx.fillStyle = 'rgba(24, 22, 18, 0.55)';
    ctx.fillRect(px + plankW - 2, 0, 2, size);
    bctx.fillStyle = '#242424';
    bctx.fillRect(px + plankW - 2, 0, 2, size);
  }

  for (let i = 0; i < 240; i++) {
    const seamIndex = Math.floor(rng() * plankCount);
    const cx =
      rng() > 0.42
        ? seamIndex * plankW + (rng() - 0.5) * 14
        : rng() * size;
    const cy = rng() > 0.45 ? size * (0.52 + rng() * 0.45) : rng() * size;
    const rx = 3.2 + rng() * 7.5;
    const ry = 5.5 + rng() * 14.0;
    const hasWoodCore = rng() > 0.52;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rng() - 0.5) * 0.55);
    ctx.beginPath();
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      const rad = 0.52 + rng() * 0.52;
      const vx = Math.cos(ang) * rx * rad;
      const vy = Math.sin(ang) * ry * rad;
      if (a === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = '#c4b596';
    ctx.fill();
    ctx.lineWidth = 1.0;
    ctx.strokeStyle = '#7b9482';
    ctx.stroke();

    if (hasWoodCore) {
      ctx.scale(0.55, 0.55);
      ctx.fillStyle = '#533925';
      ctx.fill();
    }
    ctx.restore();

    bctx.fillStyle = '#5c5c5c';
    bctx.beginPath();
    bctx.ellipse(cx, cy, rx * 0.65, ry * 0.65, 0, 0, Math.PI * 2);
    bctx.fill();

    rctx.fillStyle = '#e6e6e6';
    rctx.beginPath();
    rctx.ellipse(cx, cy, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2);
    rctx.fill();
  }

  const dirtGrad = ctx.createLinearGradient(0, size * 0.55, 0, size);
  dirtGrad.addColorStop(0, 'rgba(38, 28, 18, 0)');
  dirtGrad.addColorStop(1, 'rgba(38, 28, 18, 0.54)');
  ctx.fillStyle = dirtGrad;
  ctx.fillRect(0, 0, size, size);

  return {
    albedo: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, maxAnisotropy, 1, 1),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, maxAnisotropy, 1, 1),
    roughness: configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy, 1, 1),
  };
}

function buildWallTilesTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(4812);

  // Aged cream-mint glazed Indian stall dado ceramic tiles
  ctx.fillStyle = '#72695b'; // Grime grout
  ctx.fillRect(0, 0, size, size);

  const cols = 6;
  const rows = 4;
  const tw = size / cols;
  const th = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shift = (rng() - 0.5) * 14;
      const baseR = Math.round(202 + shift);
      const baseG = Math.round(205 + shift);
      const baseB = Math.round(192 + shift);
      ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
      ctx.fillRect(c * tw + 2.5, r * th + 2.5, tw - 5, th - 5);

      // Subtle ceramic glaze highlight
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(c * tw + 4, r * th + 4, tw - 8, 6);
    }
  }

  // Grease/tea splash & stove soot grime
  for (let i = 0; i < 40; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 6 + rng() * 24;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, rad);
    grad.addColorStop(0, 'rgba(72, 54, 34, 0.28)');
    grad.addColorStop(1, 'rgba(72, 54, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy, 1, 1);
}

function buildPlinthTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(6041);

  // Weathered concrete/cement plinth with exposed terracotta brick flecks
  ctx.fillStyle = '#6c6358';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 2 + rng() * 6;
    const h = 2 + rng() * 4;
    ctx.fillStyle = rng() > 0.85 ? 'rgba(138, 72, 48, 0.48)' : `rgba(${70 + Math.round(rng() * 45)}, ${64 + Math.round(rng() * 40)}, ${56 + Math.round(rng() * 35)}, 0.4)`;
    ctx.fillRect(x, y, w, h);
  }

  // Mortar cracks
  ctx.strokeStyle = 'rgba(34, 28, 22, 0.55)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 6; c++) {
    ctx.beginPath();
    const sx = rng() * size;
    ctx.moveTo(sx, rng() * size);
    ctx.lineTo(sx + (rng() - 0.5) * 60, rng() * size);
    ctx.stroke();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy, 2, 1);
}

function buildBenchWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(3197);

  ctx.fillStyle = '#754e2f';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 4;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    const shift = (rng() - 0.5) * 14;
    ctx.fillStyle = `rgb(${Math.round(118 + shift)}, ${Math.round(80 + shift * 0.7)}, ${Math.round(48 + shift * 0.5)})`;
    ctx.fillRect(0, py, size, plankH - 2);

    for (let g = 0; g < 44; g++) {
      const gy = py + rng() * (plankH - 4);
      ctx.strokeStyle = rng() > 0.45 ? 'rgba(54, 32, 16, 0.24)' : 'rgba(162, 114, 72, 0.16)';
      ctx.lineWidth = 1 + rng() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.35, gy + (rng() - 0.5) * 6, size * 0.7, gy + (rng() - 0.5) * 6, size, gy);
      ctx.stroke();
    }
    ctx.fillStyle = '#331e10';
    ctx.fillRect(0, py + plankH - 2, size, 2);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy, 1, 1);
}

function buildWarmWoodCounterTextures(maxAnisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const rng = mulberry32(8842);

  ctx.fillStyle = '#6c472c';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#a8a8a8';
  rctx.fillRect(0, 0, size, size);

  const plankCount = 4;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    const shift = (rng() - 0.5) * 16;
    ctx.fillStyle = `rgb(${Math.round(112 + shift)}, ${Math.round(73 + shift * 0.7)}, ${Math.round(44 + shift * 0.5)})`;
    ctx.fillRect(0, py, size, plankH - 2);

    for (let g = 0; g < 48; g++) {
      const gy = py + rng() * (plankH - 4);
      ctx.strokeStyle = rng() > 0.4 ? 'rgba(54, 31, 16, 0.28)' : 'rgba(156, 108, 68, 0.18)';
      ctx.lineWidth = 1 + rng() * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(
        size * 0.3,
        gy + (rng() - 0.5) * 8,
        size * 0.7,
        gy + (rng() - 0.5) * 8,
        size,
        gy + (rng() - 0.5) * 5,
      );
      ctx.stroke();

      bctx.strokeStyle = 'rgba(58,58,58,0.4)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(0, gy);
      bctx.lineTo(size, gy);
      bctx.stroke();
    }

    ctx.fillStyle = '#2d1a0d';
    ctx.fillRect(0, py + plankH - 2, size, 2);
    bctx.fillStyle = '#252525';
    bctx.fillRect(0, py + plankH - 2, size, 2);
  }

  for (let i = 0; i < 12; i++) {
    const x = 40 + rng() * (size - 80);
    const y = 40 + rng() * (size - 80);
    const r = 10 + rng() * 22;
    ctx.strokeStyle = 'rgba(42, 22, 10, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    rctx.fillStyle = 'rgba(60, 60, 60, 0.45)';
    rctx.beginPath();
    rctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    rctx.fill();
  }

  for (let i = 0; i < 90; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 1 + rng() * 2.5;
    ctx.fillStyle = rng() > 0.3 ? '#d49a4c' : '#e6d6b8';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    albedo: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, maxAnisotropy),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, maxAnisotropy),
    roughness: configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy),
  };
}

function buildCorrugatedTinTextures(maxAnisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const rng = mulberry32(9931);

  ctx.fillStyle = '#7d8387';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#858585';
  rctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 2) {
    const wave = Math.sin((x / size) * Math.PI * 20);
    const shade = Math.round(126 + wave * 18);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 8})`;
    ctx.fillRect(x, 0, 2, size);
    const bVal = Math.round(128 + wave * 64);
    bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bctx.fillRect(x, 0, 2, size);
  }

  for (let i = 0; i < 42; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 12 + rng() * 48;
    const h = 28 + rng() * 90;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, Math.max(w, h) * 0.6);
    if (rng() > 0.35) {
      grad.addColorStop(0, 'rgba(118, 56, 26, 0.58)');
      grad.addColorStop(1, 'rgba(118, 56, 26, 0)');
    } else {
      grad.addColorStop(0, 'rgba(92, 82, 68, 0.45)');
      grad.addColorStop(1, 'rgba(92, 82, 68, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x - w, y - h, w * 2, h * 2);

    rctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
    rctx.beginPath();
    rctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    rctx.fill();
  }

  return {
    albedo: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, maxAnisotropy, 2, 2),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, maxAnisotropy, 2, 2),
    roughness: configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy, 2, 2),
  };
}

/**
 * Realistic worn Indian mosaic / kota floor tiles with ONE distinct old cracked concrete patch
 * (non-repeating 1x1 UV map tailored to the 12x10ft stall floor slab).
 */
function buildStallFloorTextures(maxAnisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const rng = mulberry32(2234);

  // Grime-darkened cement grout base
  ctx.fillStyle = '#3d3731';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#343434';
  bctx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 7;
  const tw = size / cols;
  const th = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = c * tw + 2.5;
      const ty = r * th + 2.5;
      const w = tw - 5;
      const h = th - 5;

      // Alternate warm worn terracotta-ochre & faded mosaic stone slate tiles
      const isWarm = (r + c) % 2 === 0;
      const shift = Math.round((rng() - 0.5) * 14);
      ctx.fillStyle = isWarm
        ? `rgb(${112 + shift}, ${96 + shift}, ${78 + shift})`
        : `rgb(${84 + shift}, ${82 + shift}, ${76 + shift})`;
      ctx.fillRect(tx, ty, w, h);

      bctx.fillStyle = `rgb(${132 + shift}, ${132 + shift}, ${132 + shift})`;
      bctx.fillRect(tx, ty, w, h);

      // Stone speckle / terrazzo chips inside each tile
      for (let chip = 0; chip < 14; chip++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(215, 200, 178, 0.24)' : 'rgba(42, 34, 26, 0.25)';
        ctx.fillRect(tx + rng() * (w - 3), ty + rng() * (h - 3), 2 + rng() * 2.5, 2 + rng() * 2.5);
      }
    }
  }

  // Foot-traffic wear & oil/soot scuffs across walkway
  for (let i = 0; i < 14; i++) {
    const x = 180 + rng() * 240;
    const y = 80 + rng() * 340;
    const rad = 24 + rng() * 44;
    const scuff = ctx.createRadialGradient(x, y, 2, x, y, rad);
    scuff.addColorStop(0, 'rgba(34, 28, 22, 0.24)');
    scuff.addColorStop(1, 'rgba(34, 28, 22, 0)');
    ctx.fillStyle = scuff;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // ONE old cracked concrete patch (missing/broken tiles filled with rough weathered mortar)
  const patchX = size * 0.64;
  const patchY = size * 0.52;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(patchX - 48, patchY - 26);
  ctx.lineTo(patchX + 12, patchY - 38);
  ctx.lineTo(patchX + 54, patchY - 8);
  ctx.lineTo(patchX + 42, patchY + 34);
  ctx.lineTo(patchX - 18, patchY + 42);
  ctx.lineTo(patchX - 56, patchY + 12);
  ctx.closePath();
  ctx.fillStyle = '#6d665c';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b241d';
  ctx.stroke();

  bctx.beginPath();
  bctx.moveTo(patchX - 48, patchY - 26);
  bctx.lineTo(patchX + 12, patchY - 38);
  bctx.lineTo(patchX + 54, patchY - 8);
  bctx.lineTo(patchX + 42, patchY + 34);
  bctx.lineTo(patchX - 18, patchY + 42);
  bctx.lineTo(patchX - 56, patchY + 12);
  bctx.closePath();
  bctx.fillStyle = '#5a5a5a';
  bctx.fill();

  // Jagged hairline & deep fractures inside the cracked patch
  ctx.strokeStyle = '#241d17';
  ctx.lineWidth = 2.2;
  const cracks: Array<Array<[number, number]>> = [
    [[patchX - 40, patchY - 12], [patchX - 8, patchY - 2], [patchX + 18, patchY + 14], [patchX + 44, patchY + 22]],
    [[patchX - 4, patchY - 32], [patchX - 6, patchY - 2], [patchX - 24, patchY + 32]],
    [[patchX + 4, patchY + 6], [patchX + 36, patchY - 12]],
  ];
  for (const pts of cracks) {
    ctx.beginPath();
    bctx.beginPath();
    pts.forEach(([cx, cy], idx) => {
      if (idx === 0) {
        ctx.moveTo(cx, cy);
        bctx.moveTo(cx, cy);
      } else {
        ctx.lineTo(cx, cy);
        bctx.lineTo(cx, cy);
      }
    });
    ctx.stroke();
    bctx.strokeStyle = '#141414';
    bctx.lineWidth = 2.5;
    bctx.stroke();
  }
  ctx.restore();

  return {
    albedo: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, maxAnisotropy, 1, 1),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, maxAnisotropy, 1, 1),
  };
}

function buildStreetTextures(maxAnisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const rng = mulberry32(6617);

  ctx.fillStyle = '#6c5d4c';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#7e7e7e';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1 + rng() * 4;
    const tone = 82 + Math.round(rng() * 54);
    ctx.fillStyle = `rgba(${tone + 16}, ${tone + 6}, ${tone - 10}, 0.35)`;
    ctx.fillRect(x, y, r, r);
    bctx.fillStyle = `rgba(${tone + 40}, ${tone + 40}, ${tone + 40}, 0.45)`;
    bctx.fillRect(x, y, r, r);
  }

  return {
    albedo: configureTexture(new THREE.CanvasTexture(albedoCanvas), true, maxAnisotropy, 16, 16),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, maxAnisotropy, 16, 16),
  };
}

function buildCityFacadeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(9021);

  // Weathered Indian concrete apartment facade
  ctx.fillStyle = '#9a8c7b';
  ctx.fillRect(0, 0, w, h);

  // Monsoon damp streaks
  for (let i = 0; i < 36; i++) {
    const x = rng() * w;
    ctx.fillStyle = 'rgba(54, 48, 42, 0.14)';
    ctx.fillRect(x, 0, 8 + rng() * 24, h);
  }

  const floors = 4;
  const cols = 4;
  const fh = h / floors;
  const cw = w / cols;

  for (let r = 0; r < floors; r++) {
    // Concrete floor slab ledge line
    ctx.fillStyle = '#6f6458';
    ctx.fillRect(0, r * fh, w, 10);

    for (let c = 0; c < cols; c++) {
      const wx = c * cw + 22;
      const wy = r * fh + 26;
      const ww = cw - 44;
      const wh = fh - 50;

      // Recessed window shadow + glass pane
      ctx.fillStyle = '#272a30';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = rng() > 0.68 ? '#e3b05d' : '#4a5562';
      ctx.fillRect(wx + 5, wy + 5, ww - 10, wh - 10);

      // Iron window grille bars
      ctx.strokeStyle = '#1b1d20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy);
      ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh / 2);
      ctx.lineTo(wx + ww, wy + wh / 2);
      ctx.stroke();

      // Balcony railing bar at bottom
      ctx.fillStyle = '#4e473e';
      ctx.fillRect(wx - 6, wy + wh + 6, ww + 12, 6);
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy, 1, 1);
}

function buildNeighborSignTexture(
  maxAnisotropy: number,
  hindi: string,
  english: string,
  bgHex: string,
  fgHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.fillStyle = '#f2c15a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(hindi, 256, 56);

  ctx.fillStyle = fgHex;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(english, 256, 112);

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildMatkaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(1192);

  // Rich red-ochre earthenware clay gradient with cool damp belly band
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#964223');
  grad.addColorStop(0.32, '#aa4e2b');
  grad.addColorStop(0.62, '#7d341a'); // Damp evaporative cooling darkening
  grad.addColorStop(0.85, '#8a3c1f');
  grad.addColorStop(1, '#682c15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Decorative black folk rim band near neck
  ctx.fillStyle = 'rgba(28, 18, 14, 0.72)';
  ctx.fillRect(0, 24, size, 8);
  ctx.fillStyle = 'rgba(224, 198, 152, 0.45)';
  ctx.fillRect(0, 34, size, 3);

  // Mineral sand grit & subtle white lime salt bloom from water cooling
  for (let i = 0; i < 650; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.8 + rng() * 2.2;
    ctx.fillStyle = rng() > 0.78 ? 'rgba(228, 214, 196, 0.22)' : 'rgba(42, 18, 10, 0.25)';
    ctx.fillRect(x, y, r, r);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildChutneyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(7331);

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, '#448c32');
  grad.addColorStop(0.75, '#337024');
  grad.addColorStop(1, '#26581a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Finely ground mint/coriander leaf specks + tiny chili & cumin flecks
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1 + rng() * 2.6;
    const pick = rng();
    ctx.fillStyle =
      pick > 0.94
        ? 'rgba(196, 44, 24, 0.75)' // Red chili fleck
        : pick > 0.45
          ? 'rgba(24, 62, 18, 0.55)' // Dark mint leaf
          : 'rgba(138, 198, 92, 0.35)'; // Fresh cilantro highlight
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildBollywoodPosterTexture(maxAnisotropy: number, isPrimary: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (isPrimary) {
    ctx.fillStyle = '#dfd0ad';
    ctx.fillRect(0, 0, 384, 512);

    const bg = ctx.createLinearGradient(0, 18, 0, 490);
    bg.addColorStop(0, '#1f2836');
    bg.addColorStop(0.38, '#a43726');
    bg.addColorStop(0.7, '#d97c2c');
    bg.addColorStop(1, '#2c1712');
    ctx.fillStyle = bg;
    ctx.fillRect(16, 16, 352, 480);

    ctx.fillStyle = '#f8d568';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BOLLYWOOD', 192, 68);

    ctx.fillStyle = '#1b1d26';
    ctx.beginPath();
    ctx.arc(152, 188, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(145, 295, 65, 92, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d3956a';
    ctx.beginPath();
    ctx.arc(154, 188, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141214';
    ctx.beginPath();
    ctx.arc(146, 174, 24, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b92629';
    ctx.beginPath();
    ctx.ellipse(234, 305, 58, 92, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#171112';
    ctx.beginPath();
    ctx.arc(236, 206, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#de9f74';
    ctx.beginPath();
    ctx.arc(228, 206, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b81d18';
    ctx.fillRect(28, 378, 328, 66);
    ctx.strokeStyle = '#f8d568';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 378, 328, 66);

    ctx.fillStyle = '#ffdf6b';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText('आवीराना', 192, 426);

    ctx.fillStyle = '#f2dec0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('SUPERHIT MASALA CLASSIC • 1978', 192, 472);
  } else {
    ctx.fillStyle = '#d6c7a5';
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = '#9c2d23';
    ctx.fillRect(18, 20, 348, 86);
    ctx.fillStyle = '#fdf2cf';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ताज़ा गरम चाय', 192, 76);

    ctx.fillStyle = '#3c4a3e';
    ctx.fillRect(26, 126, 332, 220);
    ctx.fillStyle = '#e5a94c';
    ctx.beginPath();
    ctx.arc(192, 232, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e2716';
    ctx.beginPath();
    ctx.arc(192, 238, 42, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = '#2d2318';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('MASALA • GINGER • ELAICHI', 192, 404);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('सुबह ६ से रात ११ बजे तक', 192, 452);
  }

  ctx.fillStyle = 'rgba(78, 56, 30, 0.14)';
  ctx.fillRect(0, 0, 384, 512);
  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildDirtySinkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(5521);

  ctx.fillStyle = '#8b9094';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const shade = 128 + Math.round((rng() - 0.5) * 26);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 4})`;
    ctx.fillRect(0, y, size, 1);
  }

  const stain = ctx.createRadialGradient(128, 128, 8, 128, 128, 115);
  stain.addColorStop(0, 'rgba(42, 34, 24, 0.72)');
  stain.addColorStop(0.35, 'rgba(84, 70, 50, 0.42)');
  stain.addColorStop(1, 'rgba(84, 70, 50, 0)');
  ctx.fillStyle = stain;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = 'rgba(48, 36, 22, 0.55)';
    ctx.beginPath();
    ctx.arc(85 + rng() * 86, 85 + rng() * 86, 1 + rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildSamosaCrustTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(7104);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#c87c2a');
  grad.addColorStop(0.7, '#a85a18');
  grad.addColorStop(1, '#7a3b0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 320; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1.2 + rng() * 4.5;
    ctx.fillStyle = rng() > 0.4 ? 'rgba(222, 154, 66, 0.45)' : 'rgba(92, 42, 10, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildBiscuitTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d89d54';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#a86b2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(64, 64, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#8b541d';
  for (let gx = -2; gx <= 2; gx++) {
    for (let gy = -2; gy <= 2; gy++) {
      if (gx * gx + gy * gy <= 5) {
        ctx.beginPath();
        ctx.arc(64 + gx * 16, 64 + gy * 16, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy);
}

function buildSteamSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255, 250, 240, 0.72)');
  grad.addColorStop(0.45, 'rgba(255, 246, 232, 0.32)');
  grad.addColorStop(1, 'rgba(255, 246, 232, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function drawSignboardCanvas(canvas: HTMLCanvasElement, rawShopName: string): void {
  const shopName = resolveShopName(rawShopName);
  const hindiName = toDevanagariSignText(shopName);
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(3091);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1c3e33');
  bg.addColorStop(0.5, '#18372d');
  bg.addColorStop(1, '#132c24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(rng() * w, rng() * h, 40 + rng() * 180, 2 + rng() * 4);
  }

  const pad = 18;
  ctx.strokeStyle = 'rgba(232, 206, 146, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const maxTextWidth = w - 96;

  const hindiSize = fitFontSizeToWidth(
    (px) => {
      ctx.font = `bold ${px}px system-ui, sans-serif`;
      return ctx.measureText(hindiName).width;
    },
    maxTextWidth,
    68,
    28,
  );
  ctx.font = `bold ${hindiSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0c1c16';
  ctx.strokeText(hindiName, w / 2, h * 0.40);
  ctx.fillStyle = '#e8ba55';
  ctx.fillText(hindiName, w / 2, h * 0.40);

  const engUpper = shopName.toUpperCase();
  const engSize = fitFontSizeToWidth(
    (px) => {
      ctx.font = `800 ${px}px Georgia, "Times New Roman", serif`;
      return ctx.measureText(engUpper).width;
    },
    maxTextWidth,
    52,
    22,
  );
  ctx.font = `800 ${engSize}px Georgia, "Times New Roman", serif`;
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0c1c16';
  ctx.strokeText(engUpper, w / 2, h * 0.74);
  ctx.fillStyle = '#f6ebd0';
  ctx.fillText(engUpper, w / 2, h * 0.74);
}

export function drawMenuBoardCanvas(canvas: HTMLCanvasElement, rawShopName: string): void {
  const shopName = resolveShopName(rawShopName);
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b2b24';
  ctx.fillRect(0, 0, w, h);

  const margin = 24;
  ctx.strokeStyle = '#d8b770';
  ctx.lineWidth = 4;
  ctx.strokeRect(margin, margin, w - margin * 2, h - margin * 2);

  const innerW = w - margin * 2 - 36;

  const titleText = shopName.toUpperCase();
  const titlePx = fitFontSizeToWidth(
    (px) => {
      ctx.font = `800 ${px}px Georgia, serif`;
      return ctx.measureText(titleText).width;
    },
    innerW,
    34,
    16,
  );
  ctx.fillStyle = '#f6e8c3';
  ctx.font = `800 ${titlePx}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleText, w / 2, 72);

  ctx.fillStyle = '#e0af4c';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('RATE CARD / MENU', w / 2, 112);

  ctx.strokeStyle = 'rgba(216, 183, 112, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin + 24, 138);
  ctx.lineTo(w - margin - 24, 138);
  ctx.stroke();

  let rowY = 192;
  const rowStep = 64;
  for (const item of MENU_ITEMS) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2e8d2';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(item.label, margin + 24, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5c762';
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.fillText(`Rs ${item.price}`, w - margin - 24, rowY);

    ctx.strokeStyle = 'rgba(242, 232, 210, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin + 24, rowY + 26);
    ctx.lineTo(w - margin - 24, rowY + 26);
    ctx.stroke();

    rowY += rowStep;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b9cbbd';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('Freshly brewed all day', w / 2, h - 46);
}

function buildBrushedSteelPlateTextures(maxAnisotropy: number) {
  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const rng = mulberry32(8421);

  rctx.fillStyle = '#4c4c4c';
  rctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = 64 + Math.round(rng() * 34);
    rctx.fillStyle = `rgb(${streak},${streak},${streak})`;
    rctx.fillRect(0, y, size, 1);
    const bVal = 122 + Math.round((rng() - 0.5) * 18);
    bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bctx.fillRect(0, y, size, 1);
  }

  bctx.fillStyle = 'rgba(92,92,92,0.28)';
  bctx.beginPath();
  bctx.ellipse(size * 0.42, size * 0.36, 18, 12, 0.25, 0, Math.PI * 2);
  bctx.fill();

  return {
    roughness: configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false, maxAnisotropy),
  };
}

function buildClothWeaveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(4321);

  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    const v = 222 + Math.round((rng() - 0.5) * 18);
    ctx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
    ctx.fillRect(0, y, size, 1.5);
  }
  for (let x = 0; x < size; x += 3) {
    const v = 216 + Math.round((rng() - 0.5) * 18);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 6}, 0.45)`;
    ctx.fillRect(x, 0, 1.5, size);
  }

  for (let i = 0; i < 6; i++) {
    const fx = (i + 0.5) * (size / 6);
    const grad = ctx.createLinearGradient(fx - 14, 0, fx + 14, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, 'rgba(38,32,26,0.14)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(fx - 14, 0, 28, size);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy, 2, 2);
}

function buildShopInteriorWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(9512);

  ctx.fillStyle = '#ebe5da';
  ctx.fillRect(0, 0, size, size);

  const dadoGrad = ctx.createLinearGradient(0, size * 0.58, 0, size);
  dadoGrad.addColorStop(0, 'rgba(72, 62, 50, 0)');
  dadoGrad.addColorStop(1, 'rgba(68, 56, 44, 0.34)');
  ctx.fillStyle = dadoGrad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 4 + rng() * 20;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(65,55,44,0.10)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(55, 58, 52, 0.25)';
  ctx.fillRect(0, Math.round(size * 0.62), size, 8);

  return configureTexture(new THREE.CanvasTexture(canvas), true, maxAnisotropy, 1, 1);
}

export function drawReceiptCanvas(
  canvas: HTMLCanvasElement,
  rawShopName: string,
  servedItems: ServedOrderEntry[] = [],
): void {
  const shopName = resolveShopName(rawShopName);
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f3ebd8';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#d3c5a6';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  const maxLineW = w - 56;
  const headerName = shopName.toUpperCase();
  const titleSize = fitFontSizeToWidth(
    (px) => {
      ctx.font = `bold ${px}px ui-monospace, monospace`;
      return ctx.measureText(headerName).width;
    },
    maxLineW,
    26,
    13,
  );

  ctx.fillStyle = '#1f1b16';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${titleSize}px ui-monospace, monospace`;
  ctx.fillText(headerName, w / 2, 52);

  ctx.font = '14px ui-monospace, monospace';
  ctx.fillStyle = '#4a4034';
  ctx.fillText('CHAI & SNACKS RECEIPT', w / 2, 84);
  ctx.fillText('LIVE COUNTER BILL', w / 2, 108);

  const drawDash = (y: number) => {
    ctx.strokeStyle = '#736553';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(26, y);
    ctx.lineTo(w - 26, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  drawDash(132);

  let total = 0;
  let y = 166;
  if (servedItems.length === 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6c5f4e';
    ctx.font = 'italic 16px ui-monospace, monospace';
    ctx.fillText('No orders served yet', w / 2, 224);
    ctx.font = '13px ui-monospace, monospace';
    ctx.fillText('Serve chai or samosa to bill', w / 2, 254);
  } else {
    const visibleItems = servedItems.slice(-5);
    for (const entry of visibleItems) {
      total += entry.total;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#25201a';
      ctx.font = '600 16px ui-monospace, monospace';
      ctx.fillText(`${entry.qty}x ${entry.label}`, 28, y);
      ctx.textAlign = 'right';
      ctx.fillText(`Rs ${entry.total.toFixed(2)}`, w - 28, y);
      y += 34;
    }
    if (servedItems.length > 5) {
      total = servedItems.reduce((acc, e) => acc + e.total, 0);
    }
  }

  drawDash(348);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#16120e';
  ctx.font = 'bold 21px ui-monospace, monospace';
  ctx.fillText('TOTAL', 28, 386);
  ctx.textAlign = 'right';
  ctx.fillText(`Rs ${total.toFixed(2)}`, w - 28, 386);

  drawDash(420);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a4034';
  ctx.font = '15px ui-monospace, monospace';
  ctx.fillText('DHANYAWAD • VISIT AGAIN', w / 2, 456);
}

