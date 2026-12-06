import * as THREE from 'three';
import {
  buildBazaarAndCity,
  type CustomerRig,
} from './bazaarBuilder';
import type { TextureBundle } from './textures';
import {
  INTERACTABLES_CATALOG,
  STALL_DIMENSIONS,
  type CustomerAgent,
} from './worldLogic';

export interface CupVisualState {
  id: string;
  group: THREE.Group;
  chaiMesh: THREE.Mesh;
  hasChai: boolean;
}

export interface PlateVisualState {
  group: THREE.Group;
  items: THREE.Object3D[];
}

export interface BuiltStallWorld {
  root: THREE.Group;
  interactTargets: THREE.Object3D[];
  itemGroups: Map<string, THREE.Group>;
  cupStates: Map<string, CupVisualState>;
  jarLidGroups: THREE.Group[];
  biscuitPlateVisual: PlateVisualState;
  samosaPlateVisual: PlateVisualState;
  kettleGroup: THREE.Group;
  kettlePourStream: THREE.Mesh;
  switchRocker: THREE.Mesh;
  fanBlades: THREE.Group;
  flameGroup: THREE.Group;
  stovePointLight: THREE.PointLight;
  bulbPointLight: THREE.PointLight;
  bulbFilamentMat: THREE.MeshBasicMaterial;
  bulbGlobeMat: THREE.MeshStandardMaterial;
  stoveGlowMat: THREE.MeshStandardMaterial;
  counterGlowMat: THREE.MeshStandardMaterial;
  steamAnchors: THREE.Vector3[];
  customerRigs: Map<string, CustomerRig>;
  paymentPiles: Map<string, THREE.Group>;
  dispose: () => void;
}

export function buildChaiStallScene(
  textures: TextureBundle,
  customers: CustomerAgent[],
  isSoftwareGl: boolean,
): BuiltStallWorld {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const interactTargets: THREE.Object3D[] = [];
  const itemGroups = new Map<string, THREE.Group>();
  const cupStates = new Map<string, CupVisualState>();
  const steamAnchors: THREE.Vector3[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const registerInteractable = (id: string, group: THREE.Group, isMovable = false) => {
    group.userData.interactId = id;
    group.traverse((child) => {
      child.userData.interactId = id;
    });
    interactTargets.push(group);
    if (isMovable) {
      itemGroups.set(id, group);
    }
  };

  // Beveled slab helper with normalized box-projected UVs (no mid-wall seams)
  const createBeveledSlab = (w: number, h: number, d: number, bevel = 0.012): THREE.ExtrudeGeometry => {
    const hw = Math.max(0.01, w / 2 - bevel);
    const hd = Math.max(0.01, d / 2 - bevel);
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, h - bevel * 2),
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, bevel, 0);

    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    if (posAttr && normAttr && uvAttr) {
      const uvScaleXZ = 0.58;
      const uvScaleY = 0.35;
      for (let i = 0; i < posAttr.count; i++) {
        const nx = Math.abs(normAttr.getX(i));
        const ny = Math.abs(normAttr.getY(i));
        const nz = Math.abs(normAttr.getZ(i));
        const px = posAttr.getX(i);
        const py = posAttr.getY(i);
        const pz = posAttr.getZ(i);
        if (ny >= nx && ny >= nz) {
          uvAttr.setXY(i, px * uvScaleXZ + 0.5, pz * uvScaleXZ + 0.5);
        } else if (nx >= nz) {
          uvAttr.setXY(i, pz * uvScaleXZ + 0.5, py * uvScaleY);
        } else {
          uvAttr.setXY(i, px * uvScaleXZ + 0.5, py * uvScaleY);
        }
      }
      uvAttr.needsUpdate = true;
    }

    return trackGeo(geo);
  };

  // =========================================================
  // SHARED PBR MATERIALS
  // =========================================================
  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.wallAlbedo,
      bumpMap: isSoftwareGl ? null : textures.wallBump,
      bumpScale: 0.018,
      roughnessMap: isSoftwareGl ? null : textures.wallRoughness,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const wallTilesMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.wallTilesAlbedo,
      roughness: 0.34,
      metalness: 0.06,
    }),
  );

  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.plinthAlbedo,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );

  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b311e,
      map: textures.benchAlbedo,
      bumpMap: isSoftwareGl ? null : textures.counterBump,
      bumpScale: 0.012,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );

  const benchWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.benchAlbedo,
      bumpMap: isSoftwareGl ? null : textures.counterBump,
      bumpScale: 0.012,
      roughness: 0.74,
      metalness: 0.03,
    }),
  );

  const counterGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.counterAlbedo,
      bumpMap: isSoftwareGl ? null : textures.counterBump,
      bumpScale: 0.012,
      roughnessMap: isSoftwareGl ? null : textures.counterRoughness,
      roughness: 0.68,
      metalness: 0.04,
      emissive: new THREE.Color(0xff9b3d),
      emissiveIntensity: 0,
    }),
  );

  const kitchenCounterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c2018,
      map: textures.benchAlbedo,
      bumpMap: isSoftwareGl ? null : textures.counterBump,
      bumpScale: 0.015,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );

  const stoveGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x676d73,
      metalness: 0.84,
      roughness: 0.34,
      emissive: new THREE.Color(0xff7722),
      emissiveIntensity: 0,
    }),
  );

  const steelPolishedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9dee3,
      metalness: 0.92,
      roughness: 0.16,
    }),
  );

  const steelBrushedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb4bbc2,
      metalness: 0.84,
      roughness: 0.34,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4a442,
      metalness: 0.88,
      roughness: 0.24,
    }),
  );

  const castIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262628,
      metalness: 0.52,
      roughness: 0.72,
    }),
  );

  const glassMat = trackMat(
    isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xe6f4f6,
          transparent: true,
          opacity: 0.28,
          roughness: 0.08,
          metalness: 0.08,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xeaf6f8,
          transparent: true,
          opacity: 0.26,
          roughness: 0.06,
          metalness: 0.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          ior: 1.5,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
  );

  const matkaClayMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.matkaAlbedo,
      bumpMap: isSoftwareGl ? null : textures.wallBump,
      bumpScale: 0.01,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const strawMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb5914a, roughness: 0.94, metalness: 0.0 }),
  );

  const tinRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.tinRoofAlbedo,
      bumpMap: isSoftwareGl ? null : textures.tinRoofBump,
      bumpScale: 0.022,
      roughnessMap: isSoftwareGl ? null : textures.tinRoofRoughness,
      roughness: 0.56,
      metalness: 0.72,
      side: THREE.DoubleSide,
    }),
  );

  const samosaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.samosaAlbedo,
      bumpMap: isSoftwareGl ? null : textures.wallBump,
      bumpScale: 0.01,
      roughness: 0.62,
      metalness: 0.02,
    }),
  );

  const biscuitMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.biscuitAlbedo,
      roughness: 0.76,
      metalness: 0.0,
    }),
  );

  const chaiLiquidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa8642d,
      roughness: 0.20,
      metalness: 0.05,
    }),
  );

  const chutneyMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.chutneyAlbedo,
      roughness: 0.28,
      metalness: 0.02,
    }),
  );

  // =========================================================
  // 1. BAZAAR STREET, SHOPS, CITY SKYLINE, BIKE & CUSTOMERS
  // =========================================================
  const bazaar = buildBazaarAndCity(textures, customers, isSoftwareGl);
  root.add(bazaar.root);
  for (const ct of bazaar.customerTargets) {
    interactTargets.push(ct);
  }

  // =========================================================
  // 2. REALISTIC STALL PLINTH, STEP & WORN FLOOR TILES (12 x 10 ft)
  // =========================================================
  const PH = STALL_DIMENSIONS.plinthHeight; // 0.08m
  const H = STALL_DIMENSIONS.wallHeight; // 2.75m
  const halfW = STALL_DIMENSIONS.halfW; // 1.83m
  const halfD = STALL_DIMENSIONS.halfD; // 1.525m

  // Concrete & brick masonry plinth base
  const plinthSlab = new THREE.Mesh(
    createBeveledSlab(STALL_DIMENSIONS.widthMeters + 0.24, PH, STALL_DIMENSIONS.depthMeters + 0.22, 0.01),
    plinthMat,
  );
  plinthSlab.position.set(0, 0, 0);
  plinthSlab.receiveShadow = true;
  root.add(plinthSlab);

  // Entrance concrete step slab at open doorway (x: +0.76..+1.82, z: +1.64)
  const entranceStep = new THREE.Mesh(
    createBeveledSlab(1.08, 0.042, 0.28, 0.008),
    plinthMat,
  );
  entranceStep.position.set(1.28, 0, halfD + 0.14);
  entranceStep.receiveShadow = true;
  root.add(entranceStep);

  // Worn mosaic/kota floor tiles with ONE distinct old cracked patch (1x1 non-repeating UV)
  const stallFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.floorAlbedo,
      bumpMap: isSoftwareGl ? null : textures.floorBump,
      bumpScale: 0.015,
      roughness: 0.85,
      metalness: 0.04,
    }),
  );
  const floorTilePlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(STALL_DIMENSIONS.widthMeters + 0.06, STALL_DIMENSIONS.depthMeters + 0.06)),
    stallFloorMat,
  );
  floorTilePlane.rotation.x = -Math.PI / 2;
  floorTilePlane.position.set(0, PH + 0.004, 0);
  floorTilePlane.receiveShadow = true;
  root.add(floorTilePlane);

  // =========================================================
  // 3. FINISHED CLOSED WALLS, INTERIOR CERAMIC TILES, REALISTIC POSTS & WINDOW GLASS
  // =========================================================
  // Back wall (peeling sea-green timber)
  const backWall = new THREE.Mesh(
    createBeveledSlab(STALL_DIMENSIONS.widthMeters + 0.14, H, 0.11, 0.01),
    wallMat,
  );
  backWall.position.set(0, PH, -halfD - 0.04);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  // Left wall (closed top to bottom)
  const leftWall = new THREE.Mesh(
    createBeveledSlab(0.11, H, STALL_DIMENSIONS.depthMeters + 0.12, 0.01),
    wallMat,
  );
  leftWall.position.set(-halfW - 0.04, PH, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);

  // Right wall with glazed window frame (closed on all sides)
  const rightWallLower = new THREE.Mesh(
    createBeveledSlab(0.11, 1.05, STALL_DIMENSIONS.depthMeters + 0.12, 0.01),
    wallMat,
  );
  rightWallLower.position.set(halfW + 0.04, PH, 0);
  rightWallLower.castShadow = true;
  rightWallLower.receiveShadow = true;
  root.add(rightWallLower);

  const rightWallTop = new THREE.Mesh(
    createBeveledSlab(0.11, 0.66, STALL_DIMENSIONS.depthMeters + 0.12, 0.01),
    wallMat,
  );
  rightWallTop.position.set(halfW + 0.04, PH + 2.09, 0);
  rightWallTop.castShadow = true;
  root.add(rightWallTop);

  const rightWallBackPillar = new THREE.Mesh(
    createBeveledSlab(0.11, 1.12, 1.08, 0.008),
    wallMat,
  );
  rightWallBackPillar.position.set(halfW + 0.04, PH + 1.01, -1.01);
  rightWallBackPillar.castShadow = true;
  root.add(rightWallBackPillar);

  const rightWallFrontPillar = new THREE.Mesh(
    createBeveledSlab(0.11, 1.12, 0.70, 0.008),
    wallMat,
  );
  rightWallFrontPillar.position.set(halfW + 0.04, PH + 1.01, 1.21);
  rightWallFrontPillar.castShadow = true;
  root.add(rightWallFrontPillar);

  // Glazed Ceramic Interior Dado Wall Tiles along Left, Back & Right Inner Walls (finished side tiles!)
  const backDadoTiles = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(STALL_DIMENSIONS.widthMeters - 0.04, 1.32)),
    wallTilesMat,
  );
  backDadoTiles.position.set(0, PH + 0.66, -halfD + 0.022);
  root.add(backDadoTiles);

  const leftDadoTiles = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(STALL_DIMENSIONS.depthMeters - 0.04, 1.32)),
    wallTilesMat,
  );
  leftDadoTiles.rotation.y = Math.PI / 2;
  leftDadoTiles.position.set(-halfW + 0.022, PH + 0.66, 0);
  root.add(leftDadoTiles);

  const rightDadoTiles = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(STALL_DIMENSIONS.depthMeters - 0.04, 1.02)),
    wallTilesMat,
  );
  rightDadoTiles.rotation.y = -Math.PI / 2;
  rightDadoTiles.position.set(halfW - 0.022, PH + 0.51, 0);
  root.add(rightDadoTiles);

  // Top Eave Filler Beams along Left, Right & Back walls so zero roof-wall gap exists anywhere!
  const createSlopeFiller = () => {
    const shape = new THREE.Shape();
    shape.moveTo(-halfD - 0.08, 0);
    shape.lineTo(halfD + 0.08, 0);
    shape.lineTo(halfD + 0.08, 0.24);
    shape.lineTo(-halfD - 0.08, 0.02);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: false });
    g.rotateY(-Math.PI / 2);
    g.translate(0.055, 0, 0);
    return trackGeo(g);
  };
  const slopeFillerGeo = createSlopeFiller();
  for (const sx of [-halfW - 0.04, halfW + 0.04]) {
    const filler = new THREE.Mesh(slopeFillerGeo, wallMat);
    filler.position.set(sx, PH + H - 0.04, 0);
    root.add(filler);
  }

  // Right Wall Window Frame Mullions + Real Reflective Window Glass Panes (Change #14!)
  const winFrameGeoV = createBeveledSlab(0.055, 1.08, 0.045, 0.005);
  const winFrameGeoH = createBeveledSlab(0.055, 0.045, 1.36, 0.005);
  for (const wz of [-0.08, 0.42]) {
    const mullion = new THREE.Mesh(winFrameGeoV, darkWoodMat);
    mullion.position.set(halfW + 0.04, PH + 1.03, wz);
    mullion.castShadow = true;
    root.add(mullion);
  }
  const midCross = new THREE.Mesh(winFrameGeoH, darkWoodMat);
  midCross.position.set(halfW + 0.04, PH + 1.56, 0.18);
  midCross.castShadow = true;
  root.add(midCross);

  const windowSill = new THREE.Mesh(createBeveledSlab(0.16, 0.04, 1.38, 0.006), darkWoodMat);
  windowSill.position.set(halfW + 0.04, PH + 1.03, 0.18);
  root.add(windowSill);

  // Window Glass Panes with visible specular sky glint so the glass reads unmistakably!
  const windowGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdaf0f7,
      transparent: true,
      opacity: 0.32,
      roughness: 0.06,
      metalness: 0.18,
      emissive: new THREE.Color(0x88b8cc),
      emissiveIntensity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const windowGlassPane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.34, 1.04)), windowGlassMat);
  windowGlassPane.rotation.y = -Math.PI / 2;
  windowGlassPane.position.set(halfW + 0.04, PH + 1.57, 0.19);
  windowGlassPane.renderOrder = 2;
  root.add(windowGlassPane);

  // Subtle diagonal glass highlight streak
  const glintMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const windowGlint = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.12, 0.92)), glintMat);
  windowGlint.rotation.set(0, -Math.PI / 2, 0.38);
  windowGlint.position.set(halfW + 0.041, PH + 1.58, 0.12);
  windowGlint.renderOrder = 3;
  root.add(windowGlint);

  // Realistic Hardwood Corner Timber Posts with Cast-Iron Base Shoes & Lintel Knee Braces (Change #6!)
  const postGeo = createBeveledSlab(0.15, H + 0.12, 0.15, 0.016);
  const shoeGeo = createBeveledSlab(0.185, 0.14, 0.185, 0.008);
  const braceGeo = createBeveledSlab(0.08, 0.38, 0.08, 0.006);

  const postPositions: [number, number][] = [
    [-halfW - 0.03, halfD],
    [halfW + 0.03, halfD],
    [-halfW - 0.03, -halfD],
    [halfW + 0.03, -halfD],
  ];
  for (const [px, pz] of postPositions) {
    const post = new THREE.Mesh(postGeo, wallMat);
    post.position.set(px, PH, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    root.add(post);

    const ironShoe = new THREE.Mesh(shoeGeo, castIronMat);
    ironShoe.position.set(px, PH, pz);
    root.add(ironShoe);
  }

  // Front lintel knee braces connecting corner posts to top lintel beam
  for (const bx of [-halfW + 0.16, halfW - 0.16]) {
    const brace = new THREE.Mesh(braceGeo, darkWoodMat);
    brace.position.set(bx, PH + 2.02, halfD);
    brace.rotation.z = bx < 0 ? -0.68 : 0.68;
    root.add(brace);
  }

  const frontBeam = new THREE.Mesh(
    createBeveledSlab(STALL_DIMENSIONS.widthMeters + 0.24, 0.16, 0.16, 0.01),
    darkWoodMat,
  );
  frontBeam.position.set(0, PH + 2.15, halfD);
  frontBeam.castShadow = true;
  root.add(frontBeam);

  // =========================================================
  // 4. CORRUGATED INDIAN TIN ROOF + CEILING FAN (Keep Fan As-Is)
  // =========================================================
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, PH + H + 0.04, 0.08);
  roofGroup.rotation.x = -0.065;

  const rafterGeo = createBeveledSlab(0.08, 0.09, STALL_DIMENSIONS.depthMeters + 1.05, 0.008);
  for (const rx of [-1.75, -0.6, 0.6, 1.75]) {
    const rafter = new THREE.Mesh(rafterGeo, darkWoodMat);
    rafter.position.set(rx, -0.04, 0.15);
    rafter.castShadow = true;
    roofGroup.add(rafter);
  }

  const createCorrugatedSheet = (width: number, length: number, waves: number) => {
    const shape = new THREE.Shape();
    const thickness = 0.008;
    const amp = 0.024;
    const segs = waves * 8;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = -width / 2 + t * width;
      const y = Math.sin(t * waves * Math.PI * 2) * amp;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const x = -width / 2 + t * width;
      const y = Math.sin(t * waves * Math.PI * 2) * amp - thickness;
      shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: length,
      bevelEnabled: false,
      steps: 1,
    });
    geo.translate(0, 0, -length / 2);
    return trackGeo(geo);
  };

  const sheetGeo = createCorrugatedSheet(1.48, STALL_DIMENSIONS.depthMeters + 1.15, 11);
  for (let s = -1; s <= 1; s++) {
    const sheet = new THREE.Mesh(sheetGeo, tinRoofMat);
    sheet.position.set(s * 1.32, 0.06 + (s === 0 ? 0.012 : 0), 0.18);
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    roofGroup.add(sheet);
  }
  root.add(roofGroup);

  // Ceiling fan (kept as-is per user instruction #12)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-0.15, PH + H - 0.05, -0.05);

  const fanMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2c24, metalness: 0.55, roughness: 0.42 }),
  );
  const fanCanopy = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.06, 16)), fanMat);
  fanCanopy.position.y = 0.02;
  fanGroup.add(fanCanopy);

  const downrod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.28, 12)), steelBrushedMat);
  downrod.position.y = -0.14;
  fanGroup.add(downrod);

  const motorProfile = [
    new THREE.Vector2(0.0, -0.04),
    new THREE.Vector2(0.08, -0.035),
    new THREE.Vector2(0.115, 0.0),
    new THREE.Vector2(0.095, 0.035),
    new THREE.Vector2(0.0, 0.045),
  ];
  const motorHousing = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(motorProfile, 20)), fanMat);
  motorHousing.position.y = -0.29;
  motorHousing.castShadow = true;
  fanGroup.add(motorHousing);

  const fanBlades = new THREE.Group();
  fanBlades.position.y = -0.29;
  const bladeGeo = createBeveledSlab(0.54, 0.008, 0.11, 0.003);
  const bracketGeo = createBeveledSlab(0.11, 0.01, 0.03, 0.003);

  for (let b = 0; b < 4; b++) {
    const arm = new THREE.Group();
    arm.rotation.y = (b * Math.PI) / 2;

    const bracket = new THREE.Mesh(bracketGeo, brassMat);
    bracket.position.set(0.14, 0, 0);
    arm.add(bracket);

    const blade = new THREE.Mesh(bladeGeo, fanMat);
    blade.position.set(0.42, -0.005, 0);
    blade.rotation.x = 0.18;
    blade.castShadow = true;
    arm.add(blade);

    fanBlades.add(arm);
  }
  fanGroup.add(fanBlades);
  root.add(fanGroup);

  // =========================================================
  // 5. SIGNBOARD, MENU BOARD, BOLLYWOOD POSTERS, BARE BULB & WALL LIGHT SWITCH (#13)
  // =========================================================
  const signGroup = new THREE.Group();
  signGroup.position.set(0, PH + 2.38, halfD + 0.14);

  const signBackFrame = new THREE.Mesh(createBeveledSlab(3.32, 0.66, 0.06, 0.015), darkWoodMat);
  signBackFrame.position.set(0, -0.33, 0);
  signBackFrame.castShadow = true;
  signGroup.add(signBackFrame);

  const signFaceMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.signboard, roughness: 0.66, metalness: 0.04 }),
  );
  const signFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.16, 0.56)), signFaceMat);
  signFace.position.set(0, 0, 0.036);
  signGroup.add(signFace);
  root.add(signGroup);

  const menuGroup = new THREE.Group();
  menuGroup.position.set(-halfW + 0.04, PH + 1.66, 0.02);
  menuGroup.rotation.y = Math.PI / 2;

  const menuFrame = new THREE.Mesh(createBeveledSlab(0.84, 1.02, 0.04, 0.012), darkWoodMat);
  menuFrame.position.set(0, -0.51, 0);
  menuGroup.add(menuFrame);

  const menuFaceMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.menuBoard, roughness: 0.72, metalness: 0.02 }),
  );
  const menuFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.74, 0.92)), menuFaceMat);
  menuFace.position.set(0, 0, 0.026);
  menuGroup.add(menuFace);
  registerInteractable('menu_board', menuGroup);
  root.add(menuGroup);

  const posterMat1 = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.posterPrimary, roughness: 0.85 }),
  );
  const poster1 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.74, 0.98)), posterMat1);
  poster1.position.set(-0.56, PH + 1.82, -halfD + 0.028);
  poster1.rotation.z = 0.02;
  root.add(poster1);

  const posterMat2 = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.posterSecondary, roughness: 0.88 }),
  );
  const poster2 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.48, 0.64)), posterMat2);
  poster2.position.set(1.28, PH + 1.80, -halfD + 0.028);
  poster2.rotation.z = -0.025;
  root.add(poster2);

  // Hanging Bare Bulb over Counter
  const bulbGroup = new THREE.Group();
  bulbGroup.position.set(-0.34, PH + 1.90, 1.22);

  const cordMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 }));
  const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.86, 8)), cordMat);
  cord.position.y = 0.43;
  bulbGroup.add(cord);

  const socket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 12)), brassMat);
  socket.position.y = 0.03;
  bulbGroup.add(socket);

  const bulbGlobeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0c4,
      emissive: new THREE.Color(0xffaa33),
      emissiveIntensity: 0.85,
      roughness: 0.18,
      transparent: true,
      opacity: 0.9,
    }),
  );
  const globe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 16, 12)), bulbGlobeMat);
  globe.position.y = -0.028;
  bulbGroup.add(globe);

  const bulbFilamentMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffebb0 }));
  const filament = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.012, 0.0025, 6, 12)), bulbFilamentMat);
  filament.position.y = -0.028;
  bulbGroup.add(filament);

  const bulbPointLight = new THREE.PointLight(0xffb44c, 3.2, 7.2, 1.5);
  bulbPointLight.position.set(0, -0.06, 0);
  bulbGroup.add(bulbPointLight);

  registerInteractable('hanging_bulb', bulbGroup);
  root.add(bulbGroup);

  // Wall Light Switch (#13) on left inner wall near front counter
  const switchGroup = new THREE.Group();
  switchGroup.position.set(-halfW + 0.045, PH + 1.38, 0.86);
  switchGroup.rotation.y = Math.PI / 2;

  const switchPlateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.42 }));
  const switchPlate = new THREE.Mesh(createBeveledSlab(0.11, 0.14, 0.024, 0.004), switchPlateMat);
  switchPlate.position.set(0, -0.07, 0);
  switchGroup.add(switchPlate);

  const switchRocker = new THREE.Mesh(createBeveledSlab(0.032, 0.052, 0.022, 0.003), switchPlateMat);
  switchRocker.position.set(0, -0.026, 0.016);
  switchRocker.rotation.x = -0.26; // ON tilt
  switchGroup.add(switchRocker);

  // Wire conduit running up wall to bulb feed
  const conduit = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 1.32, 6)), cordMat);
  conduit.position.set(0, 0.72, 0.0);
  switchGroup.add(conduit);

  registerInteractable('wall_switch', switchGroup);
  root.add(switchGroup);

  // =========================================================
  // 6. FRONT WOODEN COUNTER & PROPS (Samosa Case, 3 Openable Biscuit Jars, Kettle + Pour Stream, Plates, 12 Cups, Chutney, Receipt)
  // =========================================================
  const frontCounterGroup = new THREE.Group();

  const counterBase = new THREE.Mesh(createBeveledSlab(2.54, 0.86, 0.50, 0.01), wallMat);
  counterBase.position.set(-0.52, PH, 1.26);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  frontCounterGroup.add(counterBase);

  const counterTop = new THREE.Mesh(createBeveledSlab(2.64, 0.08, 0.62, 0.016), counterGlowMat);
  counterTop.position.set(-0.52, PH + 0.86, 1.26);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  frontCounterGroup.add(counterTop);

  const paperScrapMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xebe3cf, roughness: 0.92, side: THREE.DoubleSide }),
  );
  for (const [sx, sz, rot] of [
    [-0.64, 1.44, 0.35],
    [-0.12, 1.46, -0.4],
  ] as const) {
    const scrap = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.075, 0.065)), paperScrapMat);
    scrap.rotation.x = -Math.PI / 2;
    scrap.rotation.z = rot;
    scrap.position.set(sx, PH + 0.943, sz);
    frontCounterGroup.add(scrap);
  }
  root.add(frontCounterGroup);

  // A. Samosa Warmer
  const warmerGroup = new THREE.Group();
  warmerGroup.position.set(-1.25, PH + 0.94, 1.24);

  const warmerBase = new THREE.Mesh(createBeveledSlab(0.84, 0.06, 0.44, 0.008), steelBrushedMat);
  warmerBase.castShadow = true;
  warmerGroup.add(warmerBase);

  const warmerTop = new THREE.Mesh(createBeveledSlab(0.84, 0.04, 0.32, 0.006), steelBrushedMat);
  warmerTop.position.set(0, 0.42, -0.06);
  warmerGroup.add(warmerTop);

  const warmerBack = new THREE.Mesh(createBeveledSlab(0.82, 0.42, 0.025, 0.004), steelPolishedMat);
  warmerBack.position.set(0, 0.04, -0.20);
  warmerGroup.add(warmerBack);

  for (const cx of [-0.405, 0.405]) {
    const frontPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.44, 8)), steelPolishedMat);
    frontPost.position.set(cx, 0.24, 0.14);
    frontPost.rotation.x = -0.26;
    warmerGroup.add(frontPost);

    const backPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 8)), steelPolishedMat);
    backPost.position.set(cx, 0.25, -0.20);
    warmerGroup.add(backPost);
  }

  const midShelf = new THREE.Mesh(createBeveledSlab(0.76, 0.012, 0.28, 0.003), steelBrushedMat);
  midShelf.position.set(0, 0.21, -0.03);
  warmerGroup.add(midShelf);

  const warmerBulb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.022, 10, 8)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xffbb55 })),
  );
  warmerBulb.position.set(0, 0.39, -0.05);
  warmerGroup.add(warmerBulb);

  const frontGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.80, 0.42)), glassMat);
  frontGlass.position.set(0, 0.24, 0.145);
  frontGlass.rotation.x = -0.26;
  frontGlass.renderOrder = 2;
  warmerGroup.add(frontGlass);

  for (const sx of [-0.41, 0.41]) {
    const sideGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.34, 0.38)), glassMat);
    sideGlass.position.set(sx, 0.24, -0.02);
    sideGlass.rotation.y = Math.PI / 2;
    sideGlass.renderOrder = 2;
    warmerGroup.add(sideGlass);
  }

  const createFoldedSamosa = (scale = 1) => {
    const sg = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.052 * scale, 0.088 * scale, 3)), samosaMat);
    body.position.y = 0.044 * scale;
    body.rotation.y = Math.PI / 6;
    sg.add(body);

    const flange = new THREE.Mesh(
      createBeveledSlab(0.095 * scale, 0.012 * scale, 0.022 * scale, 0.004 * scale),
      samosaMat,
    );
    flange.position.set(0, 0.005 * scale, 0.026 * scale);
    flange.rotation.y = 0.08;
    sg.add(flange);
    return sg;
  };

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const sam = createFoldedSamosa();
      sam.position.set(-0.28 + col * 0.14, 0.062, -0.08 + row * 0.15);
      sam.rotation.y = (col - 2) * 0.12 + row * 0.2;
      warmerGroup.add(sam);
    }
  }
  for (let col = 0; col < 4; col++) {
    const sam = createFoldedSamosa();
    sam.position.set(-0.21 + col * 0.14, 0.222, -0.04);
    sam.rotation.y = (col - 1.5) * 0.18;
    warmerGroup.add(sam);
  }

  const plateProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.075, 0.0),
    new THREE.Vector2(0.105, 0.012),
    new THREE.Vector2(0.108, 0.015),
  ];
  const plateGeo = trackGeo(new THREE.LatheGeometry(plateProfile, 22));
  for (let p = 0; p < 5; p++) {
    const plate = new THREE.Mesh(plateGeo, steelPolishedMat);
    plate.position.set(-0.18, 0.46 + p * 0.009, -0.06);
    warmerGroup.add(plate);
  }

  registerInteractable('samosa_warmer', warmerGroup);
  root.add(warmerGroup);

  // B. 3 Openable Glass Biscuit Jars (#10) with separate Lids
  const jarLidGroups: THREE.Group[] = [];
  const jarDefs: Array<[string, string, [number, number, number], number, number]> = [
    ['jar_biscuit_1', 'jar_lid_1', [0.18, PH + 0.94, 1.22], 0.24, 6],
    ['jar_biscuit_2', 'jar_lid_2', [0.38, PH + 0.94, 1.24], 0.26, 7],
    ['jar_biscuit_3', 'jar_lid_3', [0.57, PH + 0.94, 1.20], 0.21, 5],
  ];
  const bGeo = trackGeo(new THREE.CylinderGeometry(0.027, 0.027, 0.011, 14));

  for (const [jarId, lidId, pos, height, rows] of jarDefs) {
    const jg = new THREE.Group();
    jg.position.set(...pos);

    const glassBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.072, 0.074, height, 18, 1, true)),
      glassMat,
    );
    glassBody.position.y = height / 2 + 0.008;
    glassBody.renderOrder = 2;
    jg.add(glassBody);

    const glassBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.074, 0.074, 0.012, 18)),
      glassMat,
    );
    glassBase.position.y = 0.006;
    jg.add(glassBase);

    for (let r = 0; r < rows; r++) {
      for (const offset of [-0.028, 0.028]) {
        const biscuit = new THREE.Mesh(bGeo, biscuitMat);
        biscuit.rotation.x = Math.PI / 2;
        biscuit.position.set(offset, 0.032 + r * 0.028, r % 2 === 0 ? 0.006 : -0.006);
        jg.add(biscuit);
      }
    }

    registerInteractable(jarId, jg, false);
    root.add(jg);

    // Separate Lid Group so opening sets lid down beside the jar
    const lidGroup = new THREE.Group();
    lidGroup.position.set(pos[0], pos[1] + height + 0.02, pos[2]);

    const lid = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.070, 0.026, 18)),
      steelBrushedMat,
    );
    lidGroup.add(lid);

    const lidKnob = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.014, 10, 8)), brassMat);
    lidKnob.position.y = 0.018;
    lidGroup.add(lidKnob);

    registerInteractable(lidId, lidGroup, false);
    root.add(lidGroup);
    jarLidGroups.push(lidGroup);
  }

  // Serving Plates for Biscuits & Samosas (#10 & Customer Service)
  const biscuitPlateGroup = new THREE.Group();
  biscuitPlateGroup.position.set(0.02, PH + 0.942, 1.12);
  biscuitPlateGroup.add(new THREE.Mesh(plateGeo, steelPolishedMat));
  const biscuitItems: THREE.Object3D[] = [];
  for (let b = 0; b < 4; b++) {
    const bm = new THREE.Mesh(bGeo, biscuitMat);
    bm.position.set((b % 2 === 0 ? -0.025 : 0.025), 0.014 + Math.floor(b / 2) * 0.012, b < 2 ? -0.015 : 0.018);
    bm.visible = false;
    biscuitPlateGroup.add(bm);
    biscuitItems.push(bm);
  }
  registerInteractable('biscuit_plate', biscuitPlateGroup, true);
  root.add(biscuitPlateGroup);

  const samosaPlateGroup = new THREE.Group();
  samosaPlateGroup.position.set(-0.74, PH + 0.942, 1.38);
  samosaPlateGroup.add(new THREE.Mesh(plateGeo, steelPolishedMat));
  const samosaItems: THREE.Object3D[] = [];
  for (let s = 0; s < 2; s++) {
    const sm = createFoldedSamosa(0.76);
    sm.position.set(s === 0 ? -0.025 : 0.025, 0.012, 0);
    sm.rotation.y = s === 0 ? 0.25 : -0.35;
    sm.visible = false;
    samosaPlateGroup.add(sm);
    samosaItems.push(sm);
  }
  registerInteractable('samosa_plate', samosaPlateGroup, true);
  root.add(samosaPlateGroup);

  // C. Brass Kettle + Pouring Stream Mesh (#9)
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(-0.46, PH + 0.94, 1.26);

  const kettleProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.115, 0.06),
    new THREE.Vector2(0.108, 0.13),
    new THREE.Vector2(0.072, 0.17),
    new THREE.Vector2(0.078, 0.182),
    new THREE.Vector2(0.068, 0.182),
  ];
  const kettleBody = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(kettleProfile, 24)), brassMat);
  kettleBody.castShadow = true;
  kettleGroup.add(kettleBody);

  const kettleLid = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.068, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45)),
    brassMat,
  );
  kettleLid.position.y = 0.165;
  kettleGroup.add(kettleLid);

  const kettleKnob = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.015, 10, 8)), brassMat);
  kettleKnob.position.y = 0.238;
  kettleGroup.add(kettleKnob);

  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.095, 0.07, 0),
    new THREE.Vector3(0.155, 0.11, 0),
    new THREE.Vector3(0.175, 0.175, 0),
    new THREE.Vector3(0.195, 0.195, 0),
  ]);
  const spout = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(spoutCurve, 12, 0.014, 10, false)), brassMat);
  kettleGroup.add(spout);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.082, 0.14, 0),
    new THREE.Vector3(-0.065, 0.255, 0),
    new THREE.Vector3(0.0, 0.285, 0),
    new THREE.Vector3(0.065, 0.255, 0),
    new THREE.Vector3(0.082, 0.14, 0),
  ]);
  const kettleHandle = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(handleCurve, 16, 0.008, 8, false)), castIronMat);
  kettleGroup.add(kettleHandle);

  // Curved glowing chai pour stream emanating from kettle spout when pouring
  const pourCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.198, 0.194, 0),
    new THREE.Vector3(0.245, 0.14, 0),
    new THREE.Vector3(0.270, 0.01, 0),
    new THREE.Vector3(0.278, -0.14, 0),
  ]);
  const kettlePourStream = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(pourCurve, 14, 0.0085, 8, false)),
    chaiLiquidMat,
  );
  kettlePourStream.visible = false;
  kettleGroup.add(kettlePourStream);

  registerInteractable('brass_kettle', kettleGroup, true);
  root.add(kettleGroup);

  // D. Counter Stack of Steel Plates + Spoon Tumbler
  const platesGroup = new THREE.Group();
  platesGroup.position.set(-0.74, PH + 0.94, 1.18);
  for (let p = 0; p < 7; p++) {
    const plate = new THREE.Mesh(plateGeo, steelPolishedMat);
    plate.position.y = p * 0.009;
    platesGroup.add(plate);
  }
  registerInteractable('steel_plates', platesGroup, true);
  root.add(platesGroup);

  const spoonHolder = new THREE.Group();
  spoonHolder.position.set(-0.60, PH + 0.94, 1.15);
  const holderCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.034, 0.11, 16)), steelPolishedMat);
  holderCup.position.y = 0.055;
  spoonHolder.add(holderCup);
  for (let sp = 0; sp < 5; sp++) {
    const spoon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6)), steelPolishedMat);
    spoon.position.set(Math.cos(sp * 1.2) * 0.015, 0.10, Math.sin(sp * 1.2) * 0.015);
    spoon.rotation.z = (sp - 2) * 0.08;
    spoonHolder.add(spoon);
  }
  root.add(spoonHolder);

  // E. 12 Steel & Cutting Glass Chai Cups across Counter & Kitchen Wall Shelf (#11)
  const tumblerProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.028, 0.0),
    new THREE.Vector2(0.038, 0.095),
    new THREE.Vector2(0.041, 0.102),
    new THREE.Vector2(0.036, 0.102),
    new THREE.Vector2(0.027, 0.01),
    new THREE.Vector2(0.0, 0.01),
  ];
  const steelCupGeo = trackGeo(new THREE.LatheGeometry(tumblerProfile, 18));
  const glassCupGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.027, 0.092, 12, 1, true));
  const chaiFillGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.030, 0.018, 16));

  const createChaiCup = (
    id: string,
    pos: [number, number, number],
    startsWithChai: boolean,
    isGlass: boolean,
  ) => {
    const tg = new THREE.Group();
    tg.position.set(...pos);

    const cup = new THREE.Mesh(isGlass ? glassCupGeo : steelCupGeo, isGlass ? glassMat : steelPolishedMat);
    if (isGlass) cup.position.y = 0.046;
    cup.castShadow = !isGlass;
    tg.add(cup);

    const chaiTop = new THREE.Mesh(chaiFillGeo, chaiLiquidMat);
    chaiTop.position.y = 0.078;
    chaiTop.visible = startsWithChai;
    tg.add(chaiTop);

    if (startsWithChai) {
      steamAnchors.push(new THREE.Vector3(pos[0], pos[1] + 0.11, pos[2]));
    }
    registerInteractable(id, tg, true);
    root.add(tg);
    cupStates.set(id, { id, group: tg, chaiMesh: chaiTop, hasChai: startsWithChai });
  };

  for (const item of INTERACTABLES_CATALOG) {
    if (item.isCup) {
      const isGlass = item.name.toLowerCase().includes('glass');
      createChaiCup(item.id, item.homePos, Boolean(item.startsWithChai), isGlass);
    }
  }

  // Kitchen Wooden Wall Cup Shelf (#11) holding the 6 clean shelf cups
  const wallShelfGroup = new THREE.Group();
  wallShelfGroup.position.set(0.48, PH + 1.43, -1.32);
  const shelfPlank = new THREE.Mesh(createBeveledSlab(1.18, 0.032, 0.24, 0.006), benchWoodMat);
  shelfPlank.castShadow = true;
  wallShelfGroup.add(shelfPlank);
  for (const bx of [-0.46, 0.46]) {
    const bracket = new THREE.Mesh(createBeveledSlab(0.035, 0.14, 0.20, 0.004), castIronMat);
    bracket.position.set(bx, -0.14, -0.02);
    wallShelfGroup.add(bracket);
  }
  root.add(wallShelfGroup);

  // F. Realistic Green Chutney Bowl + Sculpted Spoon (#10)
  const chutneyGroup = new THREE.Group();
  chutneyGroup.position.set(-0.30, PH + 0.94, 1.15);

  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.038, 0.0),
    new THREE.Vector2(0.064, 0.044),
    new THREE.Vector2(0.068, 0.048),
    new THREE.Vector2(0.060, 0.048),
    new THREE.Vector2(0.036, 0.008),
    new THREE.Vector2(0.0, 0.008),
  ];
  const bowl = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(bowlProfile, 18)), steelPolishedMat);
  bowl.castShadow = true;
  chutneyGroup.add(bowl);

  const chutneyFill = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.056, 0.042, 0.015, 18)),
    chutneyMat,
  );
  chutneyFill.position.y = 0.036;
  chutneyGroup.add(chutneyFill);

  // Sculpted spoon bowl + thin flat stem
  const spoonGroup = new THREE.Group();
  spoonGroup.position.set(0.02, 0.042, 0);
  spoonGroup.rotation.z = -0.62;
  const spoonHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.013, 10, 6)), steelPolishedMat);
  spoonHead.scale.set(1.2, 0.35, 0.85);
  spoonHead.position.y = -0.01;
  spoonGroup.add(spoonHead);
  const spoonStem = new THREE.Mesh(createBeveledSlab(0.008, 0.085, 0.004, 0.001), steelPolishedMat);
  spoonStem.position.y = 0.0;
  spoonGroup.add(spoonStem);
  chutneyGroup.add(spoonGroup);

  registerInteractable('chutney_bowl', chutneyGroup, true);
  root.add(chutneyGroup);

  // G. Printed Paper Receipt on Counter
  const receiptGroup = new THREE.Group();
  receiptGroup.position.set(0.64, PH + 0.943, 1.38);
  receiptGroup.rotation.y = -0.22;

  const receiptMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.receipt,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  const receiptPaper = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.15, 0.20)), receiptMat);
  receiptPaper.rotation.x = -Math.PI / 2;
  receiptGroup.add(receiptPaper);

  const receiptHitMat = trackMat(
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  const receiptHitPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.03, 0.23)), receiptHitMat);
  receiptHitPad.position.y = 0.012;
  receiptGroup.add(receiptHitPad);

  registerInteractable('receipt_slip', receiptGroup);
  root.add(receiptGroup);

  // =========================================================
  // 7. KITCHEN CORNER (Stove, Kadhai, Patila, Canister, Dirty Sink, Realistic Matka Pots)
  // =========================================================
  const kitchenBase = new THREE.Mesh(createBeveledSlab(3.52, 0.80, 0.56, 0.01), wallMat);
  kitchenBase.position.set(0, PH, -1.18);
  kitchenBase.castShadow = true;
  kitchenBase.receiveShadow = true;
  root.add(kitchenBase);

  const kitchenTop = new THREE.Mesh(createBeveledSlab(3.56, 0.06, 0.62, 0.012), kitchenCounterMat);
  kitchenTop.position.set(0, PH + 0.80, -1.18);
  kitchenTop.castShadow = true;
  kitchenTop.receiveShadow = true;
  root.add(kitchenTop);

  // Gas Stove
  const stoveGroup = new THREE.Group();
  stoveGroup.position.set(-1.18, PH + 0.86, -1.16);

  const stoveBody = new THREE.Mesh(createBeveledSlab(0.84, 0.09, 0.44, 0.008), stoveGlowMat);
  stoveBody.castShadow = true;
  stoveGroup.add(stoveBody);

  for (const bx of [-0.24, 0.24]) {
    const burnerBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.022, 16)), castIronMat);
    burnerBase.position.set(bx, 0.096, 0);
    stoveGroup.add(burnerBase);

    for (let arm = 0; arm < 4; arm++) {
      const grateArm = new THREE.Mesh(createBeveledSlab(0.19, 0.016, 0.018, 0.003), castIronMat);
      grateArm.position.set(bx, 0.11, 0);
      grateArm.rotation.y = (arm * Math.PI) / 4;
      stoveGroup.add(grateArm);
    }
  }

  const knobMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb8221c, roughness: 0.45 }));
  for (const kx of [-0.24, 0.24]) {
    const knob = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.022, 0.022, 12)), knobMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, 0.045, 0.228);
    stoveGroup.add(knob);
  }

  const flameGroup = new THREE.Group();
  const flameOuterMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x3596ff, transparent: true, opacity: 0.88, side: THREE.DoubleSide }),
  );
  const flameInnerMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xff7c24, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
  );
  for (const bx of [-0.24, 0.24]) {
    const blueRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.105, 0.082, 0.042, 18, 1, true)),
      flameOuterMat,
    );
    blueRing.position.set(bx, 0.126, 0);
    flameGroup.add(blueRing);

    const orangeCore = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.072, 0.054, 12, 1, true)),
      flameInnerMat,
    );
    orangeCore.position.set(bx, 0.132, 0);
    flameGroup.add(orangeCore);
  }
  stoveGroup.add(flameGroup);

  const stovePointLight = new THREE.PointLight(0xff7a2e, isSoftwareGl ? 0 : 1.4, 3.6, 1.8);
  stovePointLight.position.set(0, 0.25, 0.18);
  if (!isSoftwareGl) stoveGroup.add(stovePointLight);

  registerInteractable('gas_stove', stoveGroup);
  root.add(stoveGroup);

  // Iron Kadhai
  const kadhaiGroup = new THREE.Group();
  kadhaiGroup.position.set(-1.42, PH + 0.985, -1.16);
  const kadhaiProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.09, 0.01),
    new THREE.Vector2(0.165, 0.065),
    new THREE.Vector2(0.195, 0.125),
    new THREE.Vector2(0.188, 0.128),
    new THREE.Vector2(0.155, 0.068),
    new THREE.Vector2(0.085, 0.018),
    new THREE.Vector2(0.0, 0.015),
  ];
  const kadhaiBowl = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(kadhaiProfile, 24)), castIronMat);
  kadhaiBowl.castShadow = true;
  kadhaiGroup.add(kadhaiBowl);
  for (const side of [-1, 1]) {
    const hLoop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.036, 0.007, 8, 14, Math.PI)), castIronMat);
    hLoop.position.set(side * 0.195, 0.118, 0);
    hLoop.rotation.z = side * -Math.PI / 2;
    kadhaiGroup.add(hLoop);
  }
  const oilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc27a1a, roughness: 0.12, metalness: 0.1 }));
  const oilDisk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.152, 0.11, 0.014, 20)), oilMat);
  oilDisk.position.y = 0.072;
  kadhaiGroup.add(oilDisk);
  for (let s = 0; s < 4; s++) {
    const ang = (s / 4) * Math.PI * 2 + 0.4;
    const frySamosa = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.038, 0.062, 3)), samosaMat);
    frySamosa.position.set(Math.cos(ang) * 0.065, 0.084, Math.sin(ang) * 0.065);
    frySamosa.rotation.set(0.4, ang, 0.25);
    kadhaiGroup.add(frySamosa);
  }
  steamAnchors.push(new THREE.Vector3(-1.42, PH + 1.12, -1.16));
  registerInteractable('kadhai', kadhaiGroup);
  root.add(kadhaiGroup);

  // Chai Patila
  const patilaGroup = new THREE.Group();
  patilaGroup.position.set(-0.94, PH + 0.985, -1.16);
  const patilaProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.105, 0.0),
    new THREE.Vector2(0.115, 0.135),
    new THREE.Vector2(0.125, 0.145),
    new THREE.Vector2(0.118, 0.145),
    new THREE.Vector2(0.108, 0.132),
    new THREE.Vector2(0.10, 0.01),
    new THREE.Vector2(0.0, 0.01),
  ];
  const patilaPot = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(patilaProfile, 22)), steelBrushedMat);
  patilaPot.castShadow = true;
  patilaGroup.add(patilaPot);
  const patilaHandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.014, 0.16, 10)), castIronMat);
  patilaHandle.rotation.z = Math.PI / 2 - 0.18;
  patilaHandle.position.set(0.18, 0.115, 0);
  patilaGroup.add(patilaHandle);
  const patilaChai = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.108, 0.105, 0.02, 20)), chaiLiquidMat);
  patilaChai.position.y = 0.115;
  patilaGroup.add(patilaChai);
  steamAnchors.push(new THREE.Vector3(-0.94, PH + 1.16, -1.16));
  registerInteractable('chai_patila', patilaGroup, true);
  root.add(patilaGroup);

  // Spice Tin & Mirror-Polished Steel Canister
  const spiceTinGroup = new THREE.Group();
  spiceTinGroup.position.set(-0.28, PH + 0.86, -1.18);
  const tinBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 18)), brassMat);
  tinBody.position.y = 0.07;
  spiceTinGroup.add(tinBody);
  const tinLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.022, 18)), steelPolishedMat);
  tinLid.position.y = 0.145;
  spiceTinGroup.add(tinLid);
  registerInteractable('tea_tin', spiceTinGroup, true);
  root.add(spiceTinGroup);

  const canisterGroup = new THREE.Group();
  canisterGroup.position.set(0.12, PH + 0.86, -1.16);
  const canProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.105, 0.0),
    new THREE.Vector2(0.11, 0.015),
    new THREE.Vector2(0.108, 0.27),
    new THREE.Vector2(0.114, 0.28),
    new THREE.Vector2(0.105, 0.285),
    new THREE.Vector2(0.0, 0.285),
  ];
  const canisterBody = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(canProfile, 28)), steelPolishedMat);
  canisterBody.castShadow = true;
  canisterGroup.add(canisterBody);
  const canLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.116, 0.116, 0.032, 28)), steelPolishedMat);
  canLid.position.y = 0.292;
  canisterGroup.add(canLid);
  const canHandle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.028, 0.0055, 8, 14, Math.PI)), steelPolishedMat);
  canHandle.position.y = 0.308;
  canisterGroup.add(canHandle);
  registerInteractable('steel_canister', canisterGroup, true);
  root.add(canisterGroup);

  // Dirty Steel Sink
  const sinkGroup = new THREE.Group();
  sinkGroup.position.set(0.85, PH + 0.86, -1.18);
  const sinkMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.dirtySinkAlbedo, metalness: 0.72, roughness: 0.42 }),
  );
  sinkGroup.add(new THREE.Mesh(createBeveledSlab(0.62, 0.035, 0.48, 0.008), steelBrushedMat));
  const sinkBasin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.50, 0.015, 0.36)), sinkMat);
  sinkBasin.position.y = 0.026;
  sinkGroup.add(sinkBasin);
  const sinkDrain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 14)), castIronMat);
  sinkDrain.position.set(0, 0.032, 0);
  sinkGroup.add(sinkDrain);
  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.035, -0.19),
    new THREE.Vector3(0, 0.22, -0.19),
    new THREE.Vector3(0, 0.26, -0.10),
    new THREE.Vector3(0, 0.20, -0.04),
  ]);
  sinkGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(faucetCurve, 14, 0.012, 10, false)), brassMat));
  registerInteractable('steel_sink', sinkGroup);
  root.add(sinkGroup);

  // Realistic Clay Matka Pots (#6) with woven straw ring stands, brass spigot tap & inverted steel lota
  const matkaGroup = new THREE.Group();
  matkaGroup.position.set(1.46, PH + 0.86, -1.20);

  const createRealisticMatka = (scale: number, hasTap: boolean) => {
    const mg = new THREE.Group();

    // Woven straw/bamboo cushion ring stand
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.092 * scale, 0.018 * scale, 8, 18)), strawMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.016 * scale;
    mg.add(ring);

    const matkaProfile = [
      new THREE.Vector2(0.0, 0.01 * scale),
      new THREE.Vector2(0.072 * scale, 0.012 * scale),
      new THREE.Vector2(0.155 * scale, 0.115 * scale),
      new THREE.Vector2(0.142 * scale, 0.195 * scale),
      new THREE.Vector2(0.068 * scale, 0.255 * scale),
      new THREE.Vector2(0.090 * scale, 0.278 * scale),
      new THREE.Vector2(0.080 * scale, 0.282 * scale),
    ];
    const pot = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(matkaProfile, 24)), matkaClayMat);
    pot.castShadow = true;
    mg.add(pot);

    // Wooden/clay lid + inverted steel drinking lota cup on top
    const lid = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.086 * scale, 0.072 * scale, 0.018 * scale, 16)),
      darkWoodMat,
    );
    lid.position.y = 0.284 * scale;
    mg.add(lid);

    if (hasTap) {
      const lota = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.032, 0.042, 0.065, 14)),
        steelPolishedMat,
      );
      lota.position.y = 0.284 * scale + 0.04;
      mg.add(lota);

      const tapStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.045, 8)), brassMat);
      tapStem.rotation.x = Math.PI / 2;
      tapStem.position.set(0, 0.085 * scale, 0.155 * scale);
      mg.add(tapStem);

      const tapSpout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.025, 8)), brassMat);
      tapSpout.position.set(0, 0.074 * scale, 0.175 * scale);
      mg.add(tapSpout);
    }
    return mg;
  };

  const matka1 = createRealisticMatka(1.04, true);
  matka1.position.set(-0.11, 0, 0.03);
  matkaGroup.add(matka1);

  const matka2 = createRealisticMatka(0.84, false);
  matka2.position.set(0.15, 0, -0.04);
  matkaGroup.add(matka2);

  registerInteractable('matka_pots', matkaGroup);
  root.add(matkaGroup);

  // =========================================================
  // 8. FOUR OUTSIDE WOODEN BENCHES + TWO CUSTOMER TABLES (#3)
  // =========================================================
  const createWoodenBench = (id: string, pos: [number, number, number], w: number, d: number, rotY = 0) => {
    const bg = new THREE.Group();
    bg.position.set(...pos);
    bg.rotation.y = rotY;

    const topPlank = new THREE.Mesh(createBeveledSlab(w, 0.055, d, 0.01), benchWoodMat);
    topPlank.position.y = 0.42;
    topPlank.castShadow = true;
    topPlank.receiveShadow = true;
    bg.add(topPlank);

    const apron = new THREE.Mesh(createBeveledSlab(w - 0.14, 0.06, d - 0.08, 0.006), darkWoodMat);
    apron.position.y = 0.36;
    bg.add(apron);

    const legGeo = createBeveledSlab(0.065, 0.42, 0.065, 0.008);
    for (const lx of [-w / 2 + 0.11, w / 2 - 0.11]) {
      for (const lz of [-d / 2 + 0.08, d / 2 - 0.08]) {
        const leg = new THREE.Mesh(legGeo, darkWoodMat);
        leg.position.set(lx, 0, lz);
        leg.castShadow = true;
        bg.add(leg);
      }
    }

    registerInteractable(id, bg);
    root.add(bg);
  };

  createWoodenBench('bench_left_1', [-1.40, 0, 2.23], 1.12, 0.42, 0.02);
  createWoodenBench('bench_left_2', [-2.70, 0, 2.23], 1.08, 0.42, -0.02);
  createWoodenBench('bench_front', [-1.40, 0, 3.39], 1.12, 0.42, 0.01);
  createWoodenBench('bench_right', [2.30, 0, 2.55], 0.44, 1.24, 0.02);

  const createCustomerTable = (id: string, pos: [number, number, number]) => {
    const tg = new THREE.Group();
    tg.position.set(...pos);

    const top = new THREE.Mesh(createBeveledSlab(0.66, 0.05, 0.54, 0.012), benchWoodMat);
    top.position.y = 0.61;
    top.castShadow = true;
    top.receiveShadow = true;
    tg.add(top);

    const legGeo = createBeveledSlab(0.055, 0.61, 0.055, 0.007);
    for (const lx of [-0.26, 0.26]) {
      for (const lz of [-0.20, 0.20]) {
        const leg = new THREE.Mesh(legGeo, darkWoodMat);
        leg.position.set(lx, 0, lz);
        leg.castShadow = true;
        tg.add(leg);
      }
    }
    registerInteractable(id, tg);
    root.add(tg);
  };

  createCustomerTable('customer_table_1', [-0.27, 0, 2.40]);
  createCustomerTable('customer_table_2', [-1.40, 0, 2.81]);

  // Terracotta marigold flower pots flanking the plinth steps
  const marigoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf58216, roughness: 0.7 }));
  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f5e24, roughness: 0.8 }));
  const createMarigoldPot = (px: number, pz: number) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.10, 0.24, 14)), matkaClayMat);
    pot.position.y = 0.12;
    pot.castShadow = true;
    pg.add(pot);

    const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.15, 1)), leafMat);
    bush.position.y = 0.28;
    pg.add(bush);

    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2;
      const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 8, 8)), marigoldMat);
      bloom.position.set(Math.cos(ang) * 0.10, 0.34 + (f % 2) * 0.04, Math.sin(ang) * 0.10);
      pg.add(bloom);
    }
    root.add(pg);
  };
  createMarigoldPot(-2.06, 1.75);
  createMarigoldPot(2.04, 1.52);

  return {
    root,
    interactTargets,
    itemGroups,
    cupStates,
    jarLidGroups,
    biscuitPlateVisual: { group: biscuitPlateGroup, items: biscuitItems },
    samosaPlateVisual: { group: samosaPlateGroup, items: samosaItems },
    kettleGroup,
    kettlePourStream,
    switchRocker,
    fanBlades,
    flameGroup,
    stovePointLight,
    bulbPointLight,
    bulbFilamentMat,
    bulbGlobeMat,
    stoveGlowMat,
    counterGlowMat,
    steamAnchors,
    customerRigs: bazaar.customerRigs,
    paymentPiles: bazaar.paymentPiles,
    dispose: () => {
      bazaar.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
