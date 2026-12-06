import * as THREE from 'three';
import {
  buildRealisticCustomerRig,
  type CharacterAssets,
  type CustomerRig,
} from './characterBuilder';
import { buildEnterableStreetShops } from './shopBuilder';
import type { TextureBundle } from './textures';
import type { CustomerAgent } from './worldLogic';

export type { CustomerRig };

export interface BazaarEnvResult {
  root: THREE.Group;
  customerRigs: Map<string, CustomerRig>;
  paymentPiles: Map<string, THREE.Group>;
  customerTargets: THREE.Object3D[];
  shopInteractTargets: THREE.Object3D[];
  shopItemGroups: Map<string, THREE.Group>;
  dispose: () => void;
}

export function buildBazaarAndCity(
  textures: TextureBundle,
  customers: CustomerAgent[],
  isSoftwareGl: boolean,
): BazaarEnvResult {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const extraTextures: THREE.Texture[] = [];
  const customerTargets: THREE.Object3D[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const streetMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.streetAlbedo,
      bumpMap: isSoftwareGl ? null : textures.streetBump,
      bumpScale: 0.018,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const groundMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(80, 80)), streetMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  root.add(groundMesh);

  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.92, metalness: 0.02 }),
  );
  const roadStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 0.018, 4.1)), asphaltMat);
  roadStrip.position.set(0, 0.004, 6.2);
  roadStrip.receiveShadow = true;
  root.add(roadStrip);

  const curbMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.plinthAlbedo, roughness: 0.88 }),
  );
  for (const cz of [4.1, 8.25]) {
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 0.06, 0.22)), curbMat);
    curb.position.set(0, 0.02, cz);
    curb.receiveShadow = true;
    root.add(curb);
  }

  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(4.15, 0, 2.68);
  bikeGroup.rotation.y = 0.22;

  const tireMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.86 }));
  const alloyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcfd4da, metalness: 0.88, roughness: 0.2 }),
  );
  const darkIronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x26282c, metalness: 0.58, roughness: 0.56 }),
  );
  const tankMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1d3b61, metalness: 0.65, roughness: 0.22 }),
  );
  const seatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1a17, roughness: 0.78 }));
  const tailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb8221c, roughness: 0.3 }));

  const tireGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.046, 12, 26));
  const rimRingGeo = trackGeo(new THREE.TorusGeometry(0.185, 0.015, 8, 24));
  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.075, 14));
  const spokeGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.34, 0.012));
  const mudguardGeo = trackGeo(new THREE.TorusGeometry(0.295, 0.034, 8, 16, Math.PI * 0.82));

  for (const wx of [-0.62, 0.62]) {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, 0.286, 0);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rimRing = new THREE.Mesh(rimRingGeo, alloyMat);
    wheelGroup.add(rimRing);

    const hub = new THREE.Mesh(hubGeo, alloyMat);
    hub.rotation.x = Math.PI / 2;
    wheelGroup.add(hub);

    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(spokeGeo, alloyMat);
      spoke.rotation.z = (s * Math.PI) / 3;
      wheelGroup.add(spoke);
    }

    const mudguard = new THREE.Mesh(mudguardGeo, darkIronMat);
    mudguard.rotation.z = wx > 0 ? 0.14 : 0.42;
    wheelGroup.add(mudguard);

    bikeGroup.add(wheelGroup);
  }

  const engine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.26, 0.22)), darkIronMat);
  engine.position.set(0.02, 0.30, 0);
  engine.castShadow = true;
  bikeGroup.add(engine);

  const exhaust = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.038, 0.86, 12)),
    alloyMat,
  );
  exhaust.rotation.z = Math.PI / 2 - 0.06;
  exhaust.position.set(-0.28, 0.25, 0.13);
  bikeGroup.add(exhaust);

  const stand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.26, 6)),
    darkIronMat,
  );
  stand.position.set(-0.08, 0.12, 0.11);
  stand.rotation.x = 0.35;
  bikeGroup.add(stand);

  const frameSpine = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.88, 0.08, 0.12)),
    darkIronMat,
  );
  frameSpine.position.set(0.0, 0.50, 0);
  frameSpine.rotation.z = 0.12;
  bikeGroup.add(frameSpine);

  const tank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.40, 0.18, 0.23)), tankMat);
  tank.position.set(0.24, 0.62, 0);
  tank.castShadow = true;
  bikeGroup.add(tank);

  const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.10, 0.21)), seatMat);
  seat.position.set(-0.26, 0.59, 0);
  seat.castShadow = true;
  bikeGroup.add(seat);

  const tailLamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.12)), tailMat);
  tailLamp.position.set(-0.62, 0.56, 0);
  bikeGroup.add(tailLamp);

  for (const fz of [-0.065, 0.065]) {
    const fork = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.58, 10)),
      alloyMat,
    );
    fork.position.set(0.50, 0.55, fz);
    fork.rotation.z = 0.34;
    bikeGroup.add(fork);
  }
  const handlebar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.56, 8)),
    alloyMat,
  );
  handlebar.rotation.x = Math.PI / 2;
  handlebar.position.set(0.39, 0.85, 0);
  bikeGroup.add(handlebar);

  const headlight = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.055, 0.08, 12)),
    alloyMat,
  );
  headlight.rotation.z = Math.PI / 2;
  headlight.position.set(0.54, 0.74, 0);
  bikeGroup.add(headlight);

  root.add(bikeGroup);

  const autoGroup = new THREE.Group();
  autoGroup.position.set(-4.1, 0, 7.45);
  autoGroup.rotation.y = 0.08;

  const autoGreenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1c5c33, roughness: 0.45, metalness: 0.25 }),
  );
  const autoYellowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2a826, roughness: 0.48, metalness: 0.15 }),
  );
  const autoRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.85 }));

  const autoBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.15, 0.55, 1.18)),
    autoGreenMat,
  );
  autoBase.position.y = 0.48;
  autoBase.castShadow = true;
  autoGroup.add(autoBase);

  const autoUpper = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.45, 0.78, 1.14)),
    autoYellowMat,
  );
  autoUpper.position.set(-0.28, 1.10, 0);
  autoGroup.add(autoUpper);

  const autoCanopy = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.05, 0.12, 1.22)),
    autoRoofMat,
  );
  autoCanopy.position.set(-0.04, 1.54, 0);
  autoCanopy.castShadow = true;
  autoGroup.add(autoCanopy);

  const autoWheelGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.11, 14));
  for (const [wx, wz] of [
    [0.82, 0],
    [-0.78, -0.52],
    [-0.78, 0.52],
  ] as const) {
    const aw = new THREE.Mesh(autoWheelGeo, tireMat);
    aw.rotation.x = Math.PI / 2;
    aw.position.set(wx, 0.21, wz);
    autoGroup.add(aw);
  }
  root.add(autoGroup);

  const enterableShops = buildEnterableStreetShops(textures, isSoftwareGl);
  root.add(enterableShops.root);

  const shopInteriorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x241c15, roughness: 0.92 }));
  const shopShelfMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6f4a2b, roughness: 0.82 }));
  const shutterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x454d54, metalness: 0.55, roughness: 0.5 }),
  );
  const goodsMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd48e2a, roughness: 0.65 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xb53428, roughness: 0.65 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x2d6d47, roughness: 0.65 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xdfcf9a, roughness: 0.62 })),
  ];

  const addOppositeShop = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallHex: number,
    awnHex: number,
    signTex: THREE.CanvasTexture | null,
    stockIdx: number,
  ) => {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    const wMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.shopInteriorWallAlbedo,
        color: wallHex,
        roughness: 0.88,
      }),
    );
    const aMat = trackMat(new THREE.MeshStandardMaterial({ color: awnHex, roughness: 0.82 }));

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.14, 0.10, d + 0.14)), curbMat);
    plinth.position.y = 0.05;
    sg.add(plinth);

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wMat);
    body.position.y = h / 2 + 0.08;
    body.castShadow = true;
    body.receiveShadow = true;
    sg.add(body);

    const frontZ = -(d / 2 + 0.02);
    const bayW = w * 0.76;
    const bayH = h * 0.58;
    const bayBack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bayW, bayH, 0.06)),
      shopInteriorMat,
    );
    bayBack.position.set(0, bayH / 2 + 0.10, frontZ);
    sg.add(bayBack);

    const rolledShutter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bayW + 0.08, 0.34, 0.14)),
      shutterMat,
    );
    rolledShutter.position.set(0, bayH + 0.04, frontZ - 0.04);
    sg.add(rolledShutter);

    const shopCounter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bayW, 0.78, 0.38)),
      shopShelfMat,
    );
    shopCounter.position.set(0, 0.48, frontZ - 0.16);
    sg.add(shopCounter);

    for (let row = 0; row < 2; row++) {
      const sy = 1.12 + row * 0.46;
      const shelf = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bayW * 0.94, 0.05, 0.22)),
        shopShelfMat,
      );
      shelf.position.set(0, sy, frontZ - 0.07);
      sg.add(shelf);
      for (let col = 0; col < 5; col++) {
        const item = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.24, 0.26, 0.18)),
          goodsMats[(stockIdx + row + col) % goodsMats.length],
        );
        item.position.set(-bayW * 0.36 + col * (bayW * 0.18), sy + 0.15, frontZ - 0.09);
        sg.add(item);
      }
    }

    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.25, 0.08, 1.2)), aMat);
    awning.position.set(0, 2.38, -(d / 2 + 0.52));
    awning.rotation.x = -0.26;
    awning.castShadow = true;
    sg.add(awning);

    if (signTex) {
      const sMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 }));
      const signMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w * 0.84, 0.68)), sMat);
      signMesh.position.set(0, 2.84, -(d / 2 + 0.06));
      signMesh.rotation.y = Math.PI;
      sg.add(signMesh);
    }
    root.add(sg);
  };

  addOppositeShop(-7.5, 10.2, 4.8, 3.8, 3.4, 0x9b6e56, 0x8c3c24, textures.neighborSigns[1], 1);
  addOppositeShop(-2.2, 10.2, 4.8, 3.9, 3.4, 0x7c8e82, 0x26526d, textures.neighborSigns[0], 0);
  addOppositeShop(3.2, 10.2, 4.8, 3.7, 3.4, 0xa88f76, 0x2f603a, textures.neighborSigns[2], 2);
  addOppositeShop(8.6, 10.2, 4.8, 3.8, 3.4, 0x8e7266, 0x6b325c, textures.neighborSigns[3], 3);

  const sackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b7e58, roughness: 0.94 }));
  for (const [sx, sz, h] of [
    [-3.18, 1.62, 0.54],
    [-3.52, 1.65, 0.46],
    [-5.82, 1.60, 0.52],
  ] as const) {
    const sack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, h, 10)), sackMat);
    sack.position.set(sx, h / 2, sz);
    sack.castShadow = true;
    root.add(sack);
  }

  const crateWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x855d34, map: textures.benchAlbedo, roughness: 0.88 }),
  );
  const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.54, 0.94)), crateWoodMat);
  crate.position.set(2.90, 0.27, 1.05);
  crate.castShadow = true;
  root.add(crate);

  const orangeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe3771c, roughness: 0.55 }));
  const limeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6da62a, roughness: 0.52 }));
  const appleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc02820, roughness: 0.45 }));
  const fruitGeo = trackGeo(new THREE.SphereGeometry(0.052, 8, 6));
  const fruitMats = [orangeMat, limeMat, appleMat];
  for (let i = 0; i < 20; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const f = new THREE.Mesh(fruitGeo, fruitMats[row % 3]);
    f.position.set(2.64 + col * 0.17, 0.57 + (i % 2) * 0.012, 0.72 + row * 0.16);
    root.add(f);
  }

  const poleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c5852, roughness: 0.9 }));
  const wireMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.8 }));
  for (const px of [-7.05, 7.05]) {
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 6.2, 8)),
      poleMat,
    );
    pole.position.set(px, 3.1, 4.2);
    pole.castShadow = true;
    root.add(pole);

    const crossbar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.08, 0.08)), darkIronMat);
    crossbar.position.set(px, 5.75, 4.2);
    root.add(crossbar);
  }
  for (const wz of [4.0, 4.2, 4.4]) {
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.05, 5.75, wz),
      new THREE.Vector3(0, 5.25, wz),
      new THREE.Vector3(7.05, 5.75, wz),
    ]);
    const wire = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(wireCurve, 18, 0.012, 5, false)),
      wireMat,
    );
    root.add(wire);
  }

  const tankBlackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.65 }));
  const tankBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x224c78, roughness: 0.6 }));

  const cityBlocks: Array<[number, number, number, number, number, number]> = [
    [-17.2, -8.8, 7.6, 10.8, 5.8, 0xb8a38d],
    [-9.5, -8.8, 7.6, 9.8, 5.6, 0xcab59c],
    [-1.8, -9.2, 7.8, 11.4, 5.6, 0xb8a38d],
    [5.8, -8.9, 7.6, 10.4, 5.5, 0xc4b099],
    [13.4, -9.4, 7.6, 12.0, 5.6, 0xaa9683],
    [20.6, -8.5, 7.2, 10.6, 5.8, 0xbfa992],
    [-15.8, 1.5, 6.8, 8.8, 9.0, 0xb39f8c],
    [-16.2, 9.6, 7.0, 10.4, 7.5, 0xa89480],
    [15.8, 1.5, 6.8, 9.2, 9.0, 0xc2af97],
    [16.2, 9.6, 7.0, 10.2, 7.5, 0xb29e88],
    [-20.0, -18.5, 11.5, 16.0, 6.5, 0x998b7c],
    [-11.5, -18.0, 10.0, 15.5, 6.5, 0x9b8c7e],
    [-1.5, -19.5, 11.5, 17.2, 6.5, 0xa89787],
    [11.0, -18.5, 10.5, 16.0, 6.5, 0x998b7c],
    [20.5, -18.0, 11.0, 15.2, 6.5, 0xa39282],
    [-9.0, 17.5, 9.0, 12.8, 6.0, 0xaa9989],
    [1.0, 18.2, 9.5, 14.0, 6.0, 0xb5a492],
    [10.5, 17.8, 9.0, 12.2, 6.0, 0xa29180],
  ];

  for (let i = 0; i < cityBlocks.length; i++) {
    const [bx, bz, bw, bh, bd, tint] = cityBlocks[i];
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.cityFacadeAlbedo,
        color: tint,
        roughness: 0.9,
      }),
    );
    const bldg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bw, bh, bd)), bMat);
    bldg.position.set(bx, bh / 2, bz);
    root.add(bldg);

    const tank = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 1.15, 12)),
      i % 2 === 0 ? tankBlackMat : tankBlueMat,
    );
    tank.position.set(bx + (i % 2 === 0 ? -1.2 : 1.1), bh + 0.57, bz);
    root.add(tank);
  }

  const customerRigs = new Map<string, CustomerRig>();
  const paymentPiles = new Map<string, THREE.Group>();
  const charAssets: CharacterAssets = {
    geometries,
    materials,
    textures: extraTextures,
  };

  const rupeeNoteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8fb076, roughness: 0.78 }),
  );
  const rupeeCoinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9ad4a, metalness: 0.85, roughness: 0.25 }),
  );
  const hitMat = trackMat(
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );

  for (const c of customers) {
    const rig = buildRealisticCustomerRig(c, textures, charAssets);
    customerTargets.push(rig.hitBox);
    root.add(rig.root);
    customerRigs.set(c.id, rig);

    const payGroup = new THREE.Group();
    payGroup.visible = false;
    const note = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.008, 0.055)), rupeeNoteMat);
    note.position.y = 0.004;
    note.userData.paymentCustomerId = c.id;
    payGroup.add(note);
    for (const [cx, cz] of [
      [-0.03, 0.01],
      [0.025, -0.01],
    ] as const) {
      const coin = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.005, 10)),
        rupeeCoinMat,
      );
      coin.position.set(cx, 0.011, cz);
      coin.userData.paymentCustomerId = c.id;
      payGroup.add(coin);
    }
    const payHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.06, 0.14)), hitMat);
    payHit.position.y = 0.025;
    payHit.userData.paymentCustomerId = c.id;
    payGroup.add(payHit);
    customerTargets.push(payGroup);

    root.add(payGroup);
    paymentPiles.set(c.id, payGroup);
  }

  return {
    root,
    customerRigs,
    paymentPiles,
    customerTargets,
    shopInteractTargets: enterableShops.shopInteractTargets,
    shopItemGroups: enterableShops.shopItemGroups,
    dispose: () => {
      enterableShops.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of extraTextures) t.dispose();
    },
  };
}

export function drawCustomerOrderTag(
  canvas: HTMLCanvasElement,
  tex: THREE.CanvasTexture,
  text: string,
  accentHex: string,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(24, 16, 10, 0.86)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  tex.needsUpdate = true;
}
