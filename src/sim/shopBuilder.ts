import * as THREE from 'three';
import type { TextureBundle } from './textures';
import {
  INTERACTABLES_CATALOG,
  STALL_DIMENSIONS,
  STREET_SHOPS,
  type ShopInteriorDef,
} from './worldLogic';

export interface BuiltShopsResult {
  root: THREE.Group;
  shopInteractTargets: THREE.Object3D[];
  shopItemGroups: Map<string, THREE.Group>;
  dispose: () => void;
}

export function buildEnterableStreetShops(
  textures: TextureBundle,
  isSoftwareGl: boolean,
): BuiltShopsResult {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const shopInteractTargets: THREE.Object3D[] = [];
  const shopItemGroups = new Map<string, THREE.Group>();

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const registerTarget = (id: string, grp: THREE.Group, isMovable = false) => {
    grp.userData.interactId = id;
    grp.traverse((ch) => {
      ch.userData.interactId = id;
    });
    shopInteractTargets.push(grp);
    if (isMovable) {
      shopItemGroups.set(id, grp);
    }
  };

  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.plinthAlbedo,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.floorAlbedo,
      bumpMap: isSoftwareGl ? null : textures.floorBump,
      bumpScale: 0.012,
      roughness: 0.82,
      metalness: 0.04,
    }),
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.benchAlbedo,
      roughness: 0.78,
      metalness: 0.03,
    }),
  );
  const darkTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2718,
      map: textures.benchAlbedo,
      roughness: 0.82,
    }),
  );
  const shutterMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.tinRoofAlbedo,
      bumpMap: isSoftwareGl ? null : textures.tinRoofBump,
      bumpScale: 0.016,
      color: 0x626c75,
      metalness: 0.65,
      roughness: 0.44,
    }),
  );
  const bulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0c8,
      emissive: new THREE.Color(0xffb85c),
      emissiveIntensity: 0.75,
      roughness: 0.2,
    }),
  );
  const ceilingMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.tinRoofAlbedo,
      color: 0x9aa0a4,
      roughness: 0.68,
      metalness: 0.48,
      side: THREE.DoubleSide,
    }),
  );

  const PH = STALL_DIMENSIONS.plinthHeight;

  const buildShopShell = (shop: ShopInteriorDef, idx: number) => {
    const sg = new THREE.Group();
    const cx = shop.centerX;
    const cz = shop.centerZ;
    const hw = shop.width / 2;
    const hd = shop.depth / 2;
    const H = shop.height;
    const wallT = 0.14;
    const doorHalf = shop.doorWidth / 2;
    const doorH = 2.15;

    const extWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.shopInteriorWallAlbedo,
        color: shop.wallColor,
        roughness: 0.88,
        metalness: 0.02,
      }),
    );
    const intWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.shopInteriorWallAlbedo,
        color: shop.interiorWallColor,
        roughness: 0.86,
        metalness: 0.02,
      }),
    );
    const awningMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: shop.awningColor,
        roughness: 0.78,
      }),
    );

    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.width + 0.14, PH, shop.depth + 0.14)),
      plinthMat,
    );
    plinth.position.set(cx, PH / 2, cz);
    plinth.receiveShadow = true;
    sg.add(plinth);

    const step = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.doorWidth + 0.24, 0.045, 0.34)),
      plinthMat,
    );
    step.position.set(shop.doorX, 0.0225, cz + hd + 0.18);
    step.receiveShadow = true;
    sg.add(step);

    const intFloor = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(shop.width - 0.12, shop.depth - 0.12)),
      floorMat,
    );
    intFloor.rotation.x = -Math.PI / 2;
    intFloor.position.set(cx, PH + 0.004, cz);
    intFloor.receiveShadow = true;
    sg.add(intFloor);

    const backWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.width, H, wallT)),
      extWallMat,
    );
    backWall.position.set(cx, PH + H / 2, cz - hd + wallT / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    sg.add(backWall);

    const innerBack = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(shop.width - 0.24, H - 0.1)),
      intWallMat,
    );
    innerBack.position.set(cx, PH + H / 2, cz - hd + wallT + 0.005);
    sg.add(innerBack);

    for (const side of [-1, 1]) {
      const sideWall = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(wallT, H, shop.depth)),
        extWallMat,
      );
      sideWall.position.set(cx + side * (hw - wallT / 2), PH + H / 2, cz);
      sideWall.castShadow = true;
      sideWall.receiveShadow = true;
      sg.add(sideWall);

      const innerSide = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(shop.depth - 0.22, H - 0.1)),
        intWallMat,
      );
      innerSide.position.set(cx + side * (hw - wallT - 0.005), PH + H / 2, cz);
      innerSide.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      sg.add(innerSide);
    }

    const sideFrontW = hw - doorHalf;
    for (const side of [-1, 1]) {
      const lowFront = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(sideFrontW, 0.92, wallT)),
        extWallMat,
      );
      lowFront.position.set(cx + side * (doorHalf + sideFrontW / 2), PH + 0.46, cz + hd - wallT / 2);
      lowFront.castShadow = true;
      sg.add(lowFront);

      const topFront = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(sideFrontW, H - 2.15, wallT)),
        extWallMat,
      );
      topFront.position.set(
        cx + side * (doorHalf + sideFrontW / 2),
        PH + 2.15 + (H - 2.15) / 2,
        cz + hd - wallT / 2,
      );
      topFront.castShadow = true;
      sg.add(topFront);

      const winCounter = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(sideFrontW - 0.14, 0.06, 0.34)),
        woodMat,
      );
      winCounter.position.set(cx + side * (doorHalf + sideFrontW / 2), PH + 0.93, cz + hd - 0.04);
      sg.add(winCounter);

      const bayShutter = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(sideFrontW - 0.08, 0.42, 0.09)),
        shutterMat,
      );
      bayShutter.position.set(cx + side * (doorHalf + sideFrontW / 2), PH + 2.02, cz + hd + 0.02);
      sg.add(bayShutter);
    }

    const doorHeader = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.doorWidth + 0.08, H - doorH, wallT)),
      extWallMat,
    );
    doorHeader.position.set(shop.doorX, PH + doorH + (H - doorH) / 2, cz + hd - wallT / 2);
    sg.add(doorHeader);

    const doorShutter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.doorWidth + 0.06, 0.28, 0.11)),
      shutterMat,
    );
    doorShutter.position.set(shop.doorX, PH + doorH + 0.04, cz + hd + 0.03);
    sg.add(doorShutter);

    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, doorH, 0.18)),
        darkTrimMat,
      );
      jamb.position.set(shop.doorX + side * doorHalf, PH + doorH / 2, cz + hd - wallT / 2);
      sg.add(jamb);
    }
    const lintel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.doorWidth + 0.14, 0.08, 0.19)),
      darkTrimMat,
    );
    lintel.position.set(shop.doorX, PH + doorH, cz + hd - wallT / 2);
    sg.add(lintel);

    const roof = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.width + 0.16, 0.10, shop.depth + 0.24)),
      ceilingMat,
    );
    roof.position.set(cx, PH + H + 0.05, cz);
    roof.castShadow = true;
    sg.add(roof);

    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.width + 0.18, 0.07, 1.05)),
      awningMat,
    );
    awning.position.set(cx, PH + 2.38, cz + hd + 0.50);
    awning.rotation.x = 0.24;
    awning.castShadow = true;
    sg.add(awning);

    const signTex = textures.neighborSigns[idx % textures.neighborSigns.length];
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.62 }));
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(shop.width * 0.86, 0.66)),
      signMat,
    );
    signBoard.position.set(cx, PH + 2.92, cz + hd + 0.025);
    sg.add(signBoard);

    const intBulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 12, 10)), bulbMat);
    intBulb.position.set(cx, PH + H - 0.34, cz);
    sg.add(intBulb);

    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.34, 6)), darkTrimMat);
    cord.position.set(cx, PH + H - 0.17, cz);
    sg.add(cord);

    if (!isSoftwareGl) {
      const shopLight = new THREE.PointLight(0xffcb80, 1.45, 5.2, 1.8);
      shopLight.position.set(cx, PH + H - 0.42, cz + 0.1);
      sg.add(shopLight);
    }

    const counter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.width - 0.82, 0.82, 0.50)),
      woodMat,
    );
    counter.position.set(cx, PH + 0.41, cz - hd + 0.45);
    counter.castShadow = true;
    counter.receiveShadow = true;
    sg.add(counter);

    const counterTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.width - 0.76, 0.045, 0.56)),
      darkTrimMat,
    );
    counterTop.position.set(cx, PH + 0.84, cz - hd + 0.45);
    sg.add(counterTop);

    for (let tier = 0; tier < 3; tier++) {
      const sy = PH + 1.05 + tier * 0.48;
      const shelf = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(shop.width - 0.52, 0.04, 0.28)),
        woodMat,
      );
      shelf.position.set(cx, sy, cz - hd + 0.28);
      sg.add(shelf);
    }

    const sideShelf = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 0.04, 1.55)),
      woodMat,
    );
    sideShelf.position.set(cx - hw + 0.30, PH + 1.12, cz);
    sg.add(sideShelf);

    const stockPalette = [0xc9422c, 0xd89d34, 0x2f6d46, 0x2f537a, 0xe8d5a8];
    const stockMats = stockPalette.map((col) =>
      trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.62 })),
    );

    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const xOff = cx + side * (doorHalf + sideFrontW / 2) + (k - 1) * 0.32;
        const propMesh =
          shop.id === 'paan_shop'
            ? new THREE.Mesh(
                trackGeo(new THREE.CylinderGeometry(0.045, 0.048, 0.20, 10)),
                stockMats[k % stockMats.length],
              )
            : new THREE.Mesh(
                trackGeo(new THREE.BoxGeometry(0.18, 0.20, 0.14)),
                stockMats[(idx + k) % stockMats.length],
              );
        propMesh.position.set(xOff, PH + 1.06, cz + hd - 0.04);
        sg.add(propMesh);
      }
    }

    for (let tier = 0; tier < 3; tier++) {
      const sy = PH + 1.17 + tier * 0.48;
      for (let col = 0; col < 7; col++) {
        const px = cx - 1.35 + col * 0.45;
        const m = stockMats[(tier + col + idx) % stockMats.length];
        const mesh =
          shop.id === 'cloth_shop'
            ? new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.12, 0.22)), m)
            : shop.id === 'fruit_shop'
              ? new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.095, 1)), m)
              : new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.070, 0.20, 10)), m);
        mesh.position.set(px, sy, cz - hd + 0.28);
        sg.add(mesh);
      }
    }

    const doorHitMat = trackMat(
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    const doorTrigger = new THREE.Group();
    doorTrigger.position.set(shop.doorX, PH + 1.1, cz + hd + 0.05);
    const doorPad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(shop.doorWidth, 2.0, 0.35)),
      doorHitMat,
    );
    doorTrigger.add(doorPad);
    registerTarget(`door_${shop.id}`, doorTrigger, false);
    sg.add(doorTrigger);

    root.add(sg);
  };

  STREET_SHOPS.forEach((shop, idx) => buildShopShell(shop, idx));

  const itemWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b5d33, roughness: 0.8 }));
  const boxColors: Record<string, number> = {
    shop_kirana_tea: 0xb92b24,
    shop_kirana_elaichi: 0x2d7a47,
    shop_kirana_sugar: 0xe9e2d2,
    shop_cloth_saree: 0x992028,
    shop_cloth_gamcha: 0xd46a2c,
    shop_fruit_ginger: 0xd9a848,
    shop_fruit_oranges: 0xe87b1e,
    shop_paan_soda: 0x2e7540,
    shop_paan_mango: 0xe6a11c,
  };

  for (const item of INTERACTABLES_CATALOG) {
    if (item.kind !== 'shop_item') continue;
    const grp = new THREE.Group();
    grp.position.set(...item.homePos);
    const col = boxColors[item.id] ?? 0xc47e36;
    const mat = trackMat(
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.46, metalness: 0.06 }),
    );

    if (item.id.includes('soda') || item.id.includes('mango')) {
      const bottle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.046, 0.22, 14)), mat);
      bottle.position.y = 0.11;
      bottle.castShadow = true;
      grp.add(bottle);
      const cap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.022, 0.024, 0.04, 10)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 0.7 })),
      );
      cap.position.y = 0.24;
      grp.add(cap);
    } else if (item.id.includes('fruit')) {
      const basket = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.14, 0.10, 0.09, 12)),
        itemWoodMat,
      );
      basket.position.y = 0.045;
      grp.add(basket);
      const itemGeo = trackGeo(new THREE.SphereGeometry(0.042, 10, 8));
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2;
        const fruit = new THREE.Mesh(itemGeo, mat);
        fruit.position.set(Math.cos(ang) * 0.055, 0.105, Math.sin(ang) * 0.055);
        grp.add(fruit);
      }
    } else if (item.id.includes('elaichi')) {
      const jar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 14)), mat);
      jar.position.y = 0.08;
      jar.castShadow = true;
      grp.add(jar);
    } else {
      const pkg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.14, 0.16)), mat);
      pkg.position.y = 0.07;
      pkg.castShadow = true;
      grp.add(pkg);
      const ribbon = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.225, 0.03, 0.165)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xe6be5a, metalness: 0.4, roughness: 0.4 })),
      );
      ribbon.position.y = 0.075;
      grp.add(ribbon);
    }

    registerTarget(item.id, grp, true);
    root.add(grp);
  }

  return {
    root,
    shopInteractTargets,
    shopItemGroups,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
