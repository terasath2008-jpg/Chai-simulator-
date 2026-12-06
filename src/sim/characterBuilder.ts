import * as THREE from 'three';
import type { TextureBundle } from './textures';
import type { CustomerAgent } from './worldLogic';

export interface CustomerRig {
  id: string;
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  leftWrist: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  rightWrist: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  rightAnkle: THREE.Group;
  heldCup: THREE.Group;
  heldRupee: THREE.Mesh;
  tagSprite: THREE.Sprite;
  tagCanvas: HTMLCanvasElement;
  tagTex: THREE.CanvasTexture;
  lastTagText: string;
  hitBox: THREE.Mesh;
  heightScale: number;
}

export interface CharacterAssets {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

export function buildRealisticCustomerRig(
  c: CustomerAgent,
  textures: TextureBundle,
  assets: CharacterAssets,
): CustomerRig {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    assets.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    assets.materials.push(m);
    return m;
  };

  const root = new THREE.Group();
  root.position.set(c.x, 0, c.z);
  root.rotation.y = c.yaw;
  root.scale.setScalar(c.heightScale);

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: c.skinTone,
      roughness: 0.66,
      metalness: 0.02,
    }),
  );
  const lipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(c.skinTone).lerp(new THREE.Color(0x6e2e2a), 0.45),
      roughness: 0.58,
    }),
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181310,
      roughness: 0.86,
      metalness: 0.04,
    }),
  );
  const scleraMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4f0ea, roughness: 0.35 }));
  const irisMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.25 }));
  const glassFrameMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b3329, metalness: 0.78, roughness: 0.28 }),
  );

  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: c.shirtColor,
      map: textures.clothWeaveAlbedo,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: c.pantsColor,
      map: textures.clothWeaveAlbedo,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: c.accentColor,
      map: textures.clothWeaveAlbedo,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: c.outfit === 'saree_dupatta' || c.outfit === 'salwar_kameez' ? 0x4b2f1f : 0x221b16,
      roughness: 0.76,
    }),
  );
  const cupSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9dee3, metalness: 0.88, roughness: 0.2 }),
  );
  const chaiMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa8642d, roughness: 0.22 }));
  const rupeeNoteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8db274, roughness: 0.78 }),
  );

  const isFemaleOutfit = c.outfit === 'saree_dupatta' || c.outfit === 'salwar_kameez';

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.88, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        isFemaleOutfit ? 0.145 : 0.138,
        isFemaleOutfit ? 0.16 : 0.145,
        0.15,
        14,
      ),
    ),
    pantsMat,
  );
  pelvisMesh.scale.set(1.12, 1, 0.78);
  pelvisMesh.position.y = 0.03;
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  if (c.outfit === 'saree_dupatta') {
    const skirtProfile = [
      new THREE.Vector2(0.175, -0.78),
      new THREE.Vector2(0.168, -0.45),
      new THREE.Vector2(0.158, -0.15),
      new THREE.Vector2(0.145, 0.07),
    ];
    const sareeSkirt = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(skirtProfile, 20)), shirtMat);
    sareeSkirt.scale.set(1.08, 1, 0.86);
    sareeSkirt.castShadow = true;
    pelvis.add(sareeSkirt);

    for (let p = -2; p <= 2; p++) {
      const pleat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.80, 0.018)), shirtMat);
      pleat.position.set(p * 0.024, -0.36, 0.135);
      pelvis.add(pleat);
    }
    const hemBorder = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.178, 0.180, 0.045, 20, 1, true)),
      accentMat,
    );
    hemBorder.scale.set(1.08, 1, 0.86);
    hemBorder.position.y = -0.75;
    pelvis.add(hemBorder);
  } else if (c.outfit === 'kurta_pyjama' || c.outfit === 'salwar_kameez') {
    const kurtaHemProfile = [
      new THREE.Vector2(0.168, -0.26),
      new THREE.Vector2(0.156, -0.10),
      new THREE.Vector2(0.146, 0.06),
    ];
    const kurtaHem = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(kurtaHemProfile, 18)), shirtMat);
    kurtaHem.scale.set(1.12, 1, 0.82);
    kurtaHem.castShadow = true;
    pelvis.add(kurtaHem);
  } else {
    const belt = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.144, 0.144, 0.036, 16)),
      accentMat,
    );
    belt.scale.set(1.12, 1, 0.78);
    belt.position.y = 0.085;
    pelvis.add(belt);
  }

  const spine = new THREE.Group();
  spine.position.set(0, 0.09, 0);
  pelvis.add(spine);

  const waistMesh = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        isFemaleOutfit ? 0.135 : 0.148,
        isFemaleOutfit ? 0.13 : 0.138,
        0.18,
        16,
      ),
    ),
    c.outfit === 'saree_dupatta' ? skinMat : shirtMat,
  );
  waistMesh.scale.set(1.12, 1, 0.76);
  waistMesh.position.y = 0.09;
  waistMesh.castShadow = true;
  spine.add(waistMesh);

  const chest = new THREE.Group();
  chest.position.set(0, 0.16, 0);
  spine.add(chest);

  const chestProfile = isFemaleOutfit
    ? [
        new THREE.Vector2(0.128, 0.0),
        new THREE.Vector2(0.150, 0.11),
        new THREE.Vector2(0.162, 0.21),
        new THREE.Vector2(0.115, 0.26),
      ]
    : [
        new THREE.Vector2(0.142, 0.0),
        new THREE.Vector2(0.168, 0.11),
        new THREE.Vector2(0.178, 0.22),
        new THREE.Vector2(0.122, 0.265),
      ];
  const chestMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(chestProfile, 18)), shirtMat);
  chestMesh.scale.set(1.12, 1, 0.74);
  chestMesh.castShadow = true;
  chest.add(chestMesh);

  if (c.outfit === 'shirt_trousers') {
    const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.072, 0.014, 8, 16)), shirtMat);
    collar.rotation.x = Math.PI / 2 + 0.12;
    collar.position.set(0, 0.26, 0.01);
    chest.add(collar);

    const placket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.026, 0.23, 0.012)), shirtMat);
    placket.position.set(0, 0.13, 0.124);
    chest.add(placket);
  } else if (c.outfit === 'kurta_pyjama') {
    const bandCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.072, 0.032, 14)),
      shirtMat,
    );
    bandCollar.position.set(0, 0.265, 0);
    chest.add(bandCollar);

    const kurtaTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.18, 0.012)), accentMat);
    kurtaTrim.position.set(0, 0.17, 0.128);
    chest.add(kurtaTrim);
  } else if (c.outfit === 'salwar_kameez') {
    const dupattaChest = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.24, 0.024)),
      accentMat,
    );
    dupattaChest.position.set(-0.02, 0.14, 0.122);
    dupattaChest.rotation.z = 0.28;
    chest.add(dupattaChest);

    const dupattaTail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.11, 0.48, 0.02)),
      accentMat,
    );
    dupattaTail.position.set(-0.13, -0.02, -0.105);
    dupattaTail.rotation.x = 0.06;
    chest.add(dupattaTail);
  } else if (c.outfit === 'saree_dupatta') {
    const palluFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.36, 0.025)), shirtMat);
    palluFront.position.set(-0.02, 0.13, 0.126);
    palluFront.rotation.z = -0.52;
    chest.add(palluFront);

    const palluZari = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.026, 0.36, 0.027)), accentMat);
    palluZari.position.set(-0.06, 0.15, 0.129);
    palluZari.rotation.z = -0.52;
    chest.add(palluZari);

    const palluBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.56, 0.024)), shirtMat);
    palluBack.position.set(-0.10, -0.02, -0.115);
    palluBack.rotation.z = 0.16;
    chest.add(palluBack);
  }

  const neck = new THREE.Group();
  neck.position.set(0, 0.26, 0);
  chest.add(neck);

  const neckCyl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.060, 0.095, 14)),
    skinMat,
  );
  neckCyl.position.y = 0.04;
  neck.add(neckCyl);

  const head = new THREE.Group();
  head.position.set(0, 0.085, 0.006);
  neck.add(head);

  const headProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.042, 0.012),
    new THREE.Vector2(0.072, 0.052),
    new THREE.Vector2(0.082, 0.105),
    new THREE.Vector2(0.086, 0.155),
    new THREE.Vector2(0.074, 0.205),
    new THREE.Vector2(0.040, 0.232),
    new THREE.Vector2(0.0, 0.240),
  ];
  const headMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(headProfile, 20)), skinMat);
  headMesh.scale.set(0.95, 1, 1.08);
  headMesh.castShadow = true;
  head.add(headMesh);

  const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.016, 0.042, 8)), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.108, 0.094);
  head.add(nose);

  const earGeo = trackGeo(new THREE.SphereGeometry(0.018, 8, 8));
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.scale.set(0.45, 1.3, 0.75);
    ear.position.set(side * 0.082, 0.112, -0.006);
    head.add(ear);
  }

  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.012, 10, 8));
  const pupilGeo = trackGeo(new THREE.SphereGeometry(0.007, 8, 6));
  const browGeo = trackGeo(new THREE.BoxGeometry(0.028, 0.006, 0.008));
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, scleraMat);
    eye.scale.set(1.15, 0.75, 0.55);
    eye.position.set(side * 0.029, 0.132, 0.078);
    head.add(eye);

    const iris = new THREE.Mesh(pupilGeo, irisMat);
    iris.position.set(side * 0.029, 0.132, 0.083);
    head.add(iris);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(side * 0.030, 0.148, 0.079);
    brow.rotation.z = side * -0.08;
    head.add(brow);
  }

  const lips = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.009, 0.012)), lipMat);
  lips.position.set(0, 0.062, 0.078);
  head.add(lips);

  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.090, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat,
  );
  hairCap.scale.set(0.96, 1.04, 1.10);
  hairCap.position.set(0, 0.148, -0.012);
  hairCap.rotation.x = -0.24;
  head.add(hairCap);

  if (isFemaleOutfit) {
    const hairBun = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 12, 10)), hairMat);
    hairBun.position.set(0, 0.115, -0.095);
    head.add(hairBun);
  }

  if (c.hasBeard) {
    const beard = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.078, 14, 10, 0, Math.PI, Math.PI * 0.45, Math.PI * 0.52)),
      hairMat,
    );
    beard.scale.set(0.92, 0.95, 0.98);
    beard.position.set(0, 0.068, 0.016);
    head.add(beard);

    const stache = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.042, 0.008, 0.012)), hairMat);
    stache.position.set(0, 0.074, 0.081);
    head.add(stache);
  }

  if (c.hasGlasses) {
    const rimGeo = trackGeo(new THREE.TorusGeometry(0.016, 0.0022, 6, 16));
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(rimGeo, glassFrameMat);
      rim.position.set(side * 0.029, 0.132, 0.091);
      head.add(rim);
    }
    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.003, 0.003)), glassFrameMat);
    bridge.position.set(0, 0.134, 0.091);
    head.add(bridge);
  }

  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (isFemaleOutfit ? 0.185 : 0.205), 0.215, 0);
    chest.add(shoulder);

    const shoulderCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 8)), shirtMat);
    shoulder.add(shoulderCap);

    const upperArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.044, 0.038, 0.25, 12)),
      shirtMat,
    );
    upperArm.position.y = -0.125;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.036, 10, 8)),
      c.outfit === 'saree_dupatta' ? skinMat : shirtMat,
    );
    elbow.add(elbowJoint);

    const forearmMat =
      c.outfit === 'saree_dupatta' || c.outfit === 'kurta_pyjama' ? skinMat : shirtMat;
    const forearm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.036, 0.028, 0.23, 12)),
      forearmMat,
    );
    forearm.position.y = -0.115;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wrist = new THREE.Group();
    wrist.position.set(0, -0.23, 0);
    elbow.add(wrist);

    const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.034, 0.072, 0.056)), skinMat);
    palm.position.y = -0.036;
    wrist.add(palm);

    return { shoulder, elbow, wrist };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const heldCup = new THREE.Group();
  heldCup.position.set(0, -0.055, 0.048);
  heldCup.rotation.x = Math.PI / 2;
  const cupMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.034, 0.026, 0.082, 12)),
    cupSteelMat,
  );
  heldCup.add(cupMesh);
  const cupTea = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.031, 0.031, 0.01, 12)),
    chaiMat,
  );
  cupTea.position.y = 0.032;
  heldCup.add(cupTea);
  heldCup.visible = false;
  rightArm.wrist.add(heldCup);

  const heldRupee = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.065, 0.005, 0.115)),
    rupeeNoteMat,
  );
  heldRupee.position.set(0, -0.05, 0.055);
  heldRupee.visible = false;
  rightArm.wrist.add(heldRupee);

  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, 0, 0);
    pelvis.add(hip);

    const hipJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 10, 8)), pantsMat);
    hip.add(hipJoint);

    const thigh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.054, 0.41, 12)),
      pantsMat,
    );
    thigh.position.y = -0.205;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    hip.add(knee);

    const kneeJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 10, 8)), pantsMat);
    knee.add(kneeJoint);

    const calf = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.052, 0.042, 0.40, 12)),
      pantsMat,
    );
    calf.position.y = -0.20;
    calf.castShadow = true;
    knee.add(calf);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.40, 0);
    knee.add(ankle);

    const ankleJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 8, 6)), skinMat);
    ankle.add(ankleJoint);

    const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.086, 0.056, 0.21)), shoeMat);
    shoe.position.set(0, -0.042, 0.045);
    shoe.castShadow = true;
    ankle.add(shoe);

    return { hip, knee, ankle };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const tagCanvas = document.createElement('canvas');
  tagCanvas.width = 256;
  tagCanvas.height = 64;
  const tagTex = new THREE.CanvasTexture(tagCanvas);
  tagTex.colorSpace = THREE.SRGBColorSpace;
  assets.textures.push(tagTex);

  const spriteMat = trackMat(
    new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthTest: true }),
  );
  const tagSprite = new THREE.Sprite(spriteMat);
  tagSprite.position.set(0, 1.94, 0);
  tagSprite.scale.set(0.68, 0.17, 1);
  tagSprite.visible = false;
  root.add(tagSprite);

  const hitMat = trackMat(
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  const hitBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 1.72, 0.54)), hitMat);
  hitBox.position.y = 0.86;
  hitBox.userData.customerId = c.id;
  root.add(hitBox);

  return {
    id: c.id,
    root,
    pelvis,
    spine,
    chest,
    neck,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    leftWrist: leftArm.wrist,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    rightWrist: rightArm.wrist,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    leftAnkle: leftLeg.ankle,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    rightAnkle: rightLeg.ankle,
    heldCup,
    heldRupee,
    tagSprite,
    tagCanvas,
    tagTex,
    lastTagText: '',
    hitBox,
    heightScale: c.heightScale,
  };
}

export function updateCustomerSkeletonPose(
  rig: CustomerRig,
  c: CustomerAgent,
  dt: number,
  elapsedSec: number,
): void {
  const isWalking =
    c.state === 'strolling' ||
    c.state === 'approaching_stall' ||
    c.state === 'walking_to_seat' ||
    c.state === 'leaving';

  let pelvisY = 0.88;
  let spinePitch = 0;
  let chestPitch = 0;
  let headPitch = 0;
  let headYaw = 0;

  let lHipX = 0;
  let rHipX = 0;
  let lKneeX = 0;
  let rKneeX = 0;
  let lAnkleX = 0;
  let rAnkleX = 0;

  let lShX = 0;
  let rShX = 0;
  let lElbX = -0.15;
  let rElbX = -0.15;
  let rWristX = 0;

  if (c.state === 'seated') {
    pelvisY = 0.46;
    spinePitch = 0.06;
    chestPitch = -0.04;
    lHipX = -Math.PI / 2 + 0.06;
    rHipX = -Math.PI / 2 + 0.06;
    lKneeX = Math.PI / 2 - 0.06;
    rKneeX = Math.PI / 2 - 0.06;
    lShX = -0.18;
    lElbX = -0.62;
    rShX = -0.45 + Math.sin(elapsedSec * 1.4 + c.walkCycle) * 0.08;
    rElbX = -0.82 + Math.sin(elapsedSec * 1.4 + c.walkCycle) * 0.10;
    rWristX = -0.18;
    headPitch = Math.sin(elapsedSec * 0.9 + c.walkCycle) * 0.04;
    headYaw = Math.sin(elapsedSec * 0.55 + c.walkCycle) * 0.14;
    rig.heldCup.visible = true;
    rig.heldRupee.visible = false;
  } else if (isWalking) {
    const ph = c.walkCycle;
    const stride = Math.sin(ph) * 0.44;
    pelvisY = 0.875 + Math.abs(Math.cos(ph)) * 0.022;
    spinePitch = 0.04;
    headPitch = -0.02 + Math.sin(ph * 2) * 0.022;

    lHipX = stride;
    rHipX = -stride;
    lKneeX = Math.max(0.06, -stride * 0.72 + Math.cos(ph) * 0.12);
    rKneeX = Math.max(0.06, stride * 0.72 - Math.cos(ph) * 0.12);
    lAnkleX = -(lHipX + lKneeX) * 0.65;
    rAnkleX = -(rHipX + rKneeX) * 0.65;

    lShX = -stride * 0.62;
    rShX = stride * 0.62;
    lElbX = -0.22 - Math.max(0, -stride * 0.25);
    rElbX = -0.22 - Math.max(0, stride * 0.25);

    rig.heldCup.visible = false;
    rig.heldRupee.visible = false;
  } else if (c.state === 'paying') {
    pelvisY = 0.88;
    spinePitch = 0.08;
    chestPitch = 0.05;
    rShX = -0.78;
    rElbX = -0.35;
    rWristX = 0.12;
    lShX = 0.05;
    lElbX = -0.18;
    headPitch = 0.06;
    rig.heldCup.visible = false;
    rig.heldRupee.visible = true;
  } else {
    const breath = Math.sin(elapsedSec * 1.8 + c.walkCycle);
    pelvisY = 0.88;
    spinePitch = breath * 0.015;
    headPitch = breath * 0.025;
    headYaw = Math.sin(elapsedSec * 0.7 + c.walkCycle) * 0.12;
    lShX = 0.04;
    rShX = 0.04;
    lElbX = -0.20;
    rElbX = c.state === 'waiting_order' ? -0.38 : -0.20;
    rig.heldCup.visible = false;
    rig.heldRupee.visible = false;
  }

  const lambda = dt > 0 ? 16 : 1000;
  const d = (cur: number, target: number) =>
    dt > 0 ? THREE.MathUtils.damp(cur, target, lambda, dt) : target;

  rig.root.position.set(c.x, 0, c.z);
  rig.root.rotation.y = c.yaw;

  rig.pelvis.position.y = d(rig.pelvis.position.y, pelvisY);
  rig.spine.rotation.x = d(rig.spine.rotation.x, spinePitch);
  rig.chest.rotation.x = d(rig.chest.rotation.x, chestPitch);
  rig.head.rotation.x = d(rig.head.rotation.x, headPitch);
  rig.head.rotation.y = d(rig.head.rotation.y, headYaw);

  rig.leftHip.rotation.x = d(rig.leftHip.rotation.x, lHipX);
  rig.rightHip.rotation.x = d(rig.rightHip.rotation.x, rHipX);
  rig.leftKnee.rotation.x = d(rig.leftKnee.rotation.x, lKneeX);
  rig.rightKnee.rotation.x = d(rig.rightKnee.rotation.x, rKneeX);
  rig.leftAnkle.rotation.x = d(rig.leftAnkle.rotation.x, lAnkleX);
  rig.rightAnkle.rotation.x = d(rig.rightAnkle.rotation.x, rAnkleX);

  rig.leftShoulder.rotation.x = d(rig.leftShoulder.rotation.x, lShX);
  rig.rightShoulder.rotation.x = d(rig.rightShoulder.rotation.x, rShX);
  rig.leftElbow.rotation.x = d(rig.leftElbow.rotation.x, lElbX);
  rig.rightElbow.rotation.x = d(rig.rightElbow.rotation.x, rElbX);
  rig.rightWrist.rotation.x = d(rig.rightWrist.rotation.x, rWristX);
}
