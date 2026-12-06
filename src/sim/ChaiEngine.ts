import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { tapriAudio } from './audio';
import { drawCustomerOrderTag } from './bazaarBuilder';
import { buildChaiStallScene, type BuiltStallWorld } from './stallBuilder';
import { createTextureBundle, type TextureBundle } from './textures';
import {
  INITIAL_PLAYER_SPAWN,
  INTERACTABLES_CATALOG,
  PLAYER_EYE_HEIGHT,
  STALL_DIMENSIONS,
  applyInteractAction,
  canServeCustomerWithItem,
  collectPaymentFromCustomer,
  computeProximityGlow,
  createInitialCustomers,
  findPlacementSurfaceAt,
  getAreaInfo,
  getGroundHeightAt,
  resolvePlayerMovement,
  serveWaitingCustomer,
  stepCustomers,
  type CustomerAgent,
  type InteractableDef,
} from './worldLogic';

export interface EngineHudState {
  areaName: string;
  promptText: string | null;
  heldItemName: string | null;
  earnings: number;
  inspectedItem: {
    id?: string;
    title: string;
    description: string;
    isReceipt?: boolean;
    isMenu?: boolean;
    isSamosaCase?: boolean;
  } | null;
  pointerLocked: boolean;
  toastText: string | null;
}

export interface EngineCallbacks {
  onHudChange: (state: EngineHudState) => void;
}

const STEAM_COUNT = 64;

export class ChaiEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private textures: TextureBundle;
  private world: BuiltStallWorld;
  private isSoftwareGl = false;

  // Player state
  private active = false;
  private playerX = INITIAL_PLAYER_SPAWN.x;
  private playerZ = INITIAL_PLAYER_SPAWN.z;
  private currentGroundY = 0;
  private yaw = INITIAL_PLAYER_SPAWN.yaw;
  private pitch = INITIAL_PLAYER_SPAWN.pitch;
  private walkDistanceAccum = 0;
  private headBobPhase = 0;

  // Input state
  private keys = new Set<string>();
  private joystickVec = { x: 0, y: 0 };
  private isDraggingLook = false;
  private lastDragPos = { x: 0, y: 0 };
  private pointerLocked = false;

  // Interaction & simulation state
  private heldItemId: string | null = null;
  private hoveredDef: InteractableDef | null = null;
  private hoveredCustomerId: string | null = null;
  private hoveredPaymentCustomerId: string | null = null;
  private aimedSurface: ReturnType<typeof findPlacementSurfaceAt> = null;
  private inspectedItem: EngineHudState['inspectedItem'] = null;
  private stoveOn = true;
  private bulbOn = true;
  private earnings = 0;

  // Jar & plate & pour state
  private jarOpen = [false, false, false];
  private plateContents = { samosas: 1, biscuits: 0 };
  private pourTimer = 0;
  private pourTargetCupId: string | null = null;

  // Customers
  private customers: CustomerAgent[] = createInitialCustomers();
  private custSeed = 7;

  private toastText: string | null = null;
  private toastTimer = 0;
  private lastHudSignature = '';

  // Steam particle buffers
  private steamPoints: THREE.Points;
  private steamPositions: Float32Array;
  private steamAges: Float32Array;
  private steamSeeds: Float32Array;
  private steamGeo: THREE.BufferGeometry;
  private steamMat: THREE.PointsMaterial;

  // Sky dome
  private skyMesh: THREE.Mesh;
  private skyGeo: THREE.SphereGeometry;
  private skyMat: THREE.ShaderMaterial;

  // Scratch vectors (zero per-frame allocations)
  private readonly raycaster = new THREE.Raycaster();
  private readonly rayNdc = new THREE.Vector2(0, 0);
  private readonly forwardVec = new THREE.Vector3();
  private readonly rightVec = new THREE.Vector3();
  private readonly heldTargetPos = new THREE.Vector3();
  private readonly heldOffset = new THREE.Vector3(0.24, -0.22, -0.44);
  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ');

  // Loop timing
  private disposed = false;
  private rafId = 0;
  private timeoutId: number | null = null;
  private lastFrameMs = performance.now();
  private elapsedSec = 0;
  private resizeObserver: ResizeObserver;

  private readonly interactMap = new Map<string, InteractableDef>(
    INTERACTABLES_CATALOG.map((item) => [item.id, item]),
  );

  constructor(
    container: HTMLElement,
    initialShopName: string,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    let rendererString = '';
    if (probeGl) {
      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        rendererString = String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      }
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    this.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererString,
    );

    const width = Math.max(320, container.clientWidth || window.innerWidth);
    const height = Math.max(320, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: this.isSoftwareGl,
    });
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 0.75 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.dataset.testid = 'chai-webgl-canvas';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd8a068);
    this.scene.fog = new THREE.FogExp2(0xd8a068, 0.015);

    const aspect = width / height;
    const fov = aspect < 1 ? Math.min(82, 64 / Math.pow(aspect, 0.28)) : 64;
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.08, 95);
    this.syncCameraTransform(0);

    // PMREM RoomEnvironment so brass/steel/glass reflect realistically on all devices
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = this.pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();

    // Golden-Hour Sky Gradient Dome
    this.skyGeo = new THREE.SphereGeometry(65, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x527598) },
        midColor: { value: new THREE.Color(0xe6a15c) },
        bottomColor: { value: new THREE.Color(0xc98a55) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(bottomColor, midColor, smoothstep(-0.08, 0.16, h));
          col = mix(col, topColor, smoothstep(0.16, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(this.skyGeo, this.skyMat);
    this.scene.add(this.skyMesh);

    const hemiLight = new THREE.HemisphereLight(0x9fc2e6, 0x5c3e26, 0.76);
    this.scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffb868, 2.55);
    sunLight.position.set(6.5, 5.4, 8.8);
    sunLight.target.position.set(0, 0.9, 0);
    this.scene.add(sunLight.target);
    if (!this.isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 28;
      sunLight.shadow.camera.left = -8.5;
      sunLight.shadow.camera.right = 8.5;
      sunLight.shadow.camera.top = 6.5;
      sunLight.shadow.camera.bottom = -5.5;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    this.scene.add(sunLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createTextureBundle(initialShopName, maxAniso);
    this.world = buildChaiStallScene(this.textures, this.customers, this.isSoftwareGl);
    this.scene.add(this.world.root);

    // Reveal initial samosa on serving plate
    this.syncPlateVisuals();
    this.syncCustomerVisuals(0);

    // Steam Particle System
    this.steamPositions = new Float32Array(STEAM_COUNT * 3);
    this.steamAges = new Float32Array(STEAM_COUNT);
    this.steamSeeds = new Float32Array(STEAM_COUNT);
    for (let i = 0; i < STEAM_COUNT; i++) {
      this.steamAges[i] = Math.random();
      this.steamSeeds[i] = Math.random() * Math.PI * 2;
      this.resetSteamParticle(i);
    }
    this.steamGeo = new THREE.BufferGeometry();
    this.steamGeo.setAttribute('position', new THREE.BufferAttribute(this.steamPositions, 3));
    this.steamMat = new THREE.PointsMaterial({
      map: this.textures.steamSprite,
      color: 0xfff5e4,
      size: 0.17,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    this.steamPoints = new THREE.Points(this.steamGeo, this.steamMat);
    this.steamPoints.frustumCulled = false;
    this.scene.add(this.steamPoints);

    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.24,
        0.40,
        0.86,
      );
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    this.emitHudState(true);
    this.scheduleNextFrame();
  }

  private resetSteamParticle(index: number): void {
    const anchors = this.world.steamAnchors;
    if (anchors.length === 0) return;
    const anchor = anchors[index % anchors.length];
    const spread = 0.032;
    this.steamPositions[index * 3] = anchor.x + (Math.random() - 0.5) * spread;
    this.steamPositions[index * 3 + 1] = anchor.y;
    this.steamPositions[index * 3 + 2] = anchor.z + (Math.random() - 0.5) * spread;
  }

  setShopName(name: string): void {
    this.textures.updateShopText(name);
  }

  setActive(active: boolean): void {
    this.active = active;
    if (!active) {
      this.keys.clear();
      this.joystickVec.x = 0;
      this.joystickVec.y = 0;
      this.isDraggingLook = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
    }
    this.emitHudState(true);
  }

  setJoystick(x: number, y: number): void {
    this.joystickVec.x = Math.max(-1, Math.min(1, x));
    this.joystickVec.y = Math.max(-1, Math.min(1, y));
  }

  applyTouchLookDelta(dx: number, dy: number): void {
    if (!this.active) return;
    this.yaw -= dx * 0.0045;
    this.pitch = Math.max(-1.18, Math.min(1.18, this.pitch - dy * 0.0038));
  }

  dismissInspection(): void {
    if (this.inspectedItem) {
      this.inspectedItem = null;
      this.emitHudState(true);
    }
  }

  takeSamosaOntoPlate(): void {
    if (this.plateContents.samosas < 2) {
      this.plateContents.samosas += 1;
      this.syncPlateVisuals();
      tapriAudio.playPlace();
      this.showToast('Added Hot Samosa onto Samosa Plate');
    } else {
      this.showToast('Samosa Plate already has 2 hot samosas');
    }
    this.inspectedItem = null;
    this.emitHudState(true);
  }

  private syncPlateVisuals(): void {
    this.world.samosaPlateVisual.items.forEach((m, idx) => {
      m.visible = idx < this.plateContents.samosas;
    });
    this.world.biscuitPlateVisual.items.forEach((m, idx) => {
      m.visible = idx < this.plateContents.biscuits;
    });
  }

  private syncJarLidPosition(idx: number): void {
    const lidGroup = this.world.jarLidGroups[idx];
    const def = this.interactMap.get(`jar_lid_${idx + 1}`);
    if (!lidGroup || !def) return;
    if (this.jarOpen[idx]) {
      // Rest lid cleanly beside jar on counter
      lidGroup.position.set(
        def.homePos[0] + 0.085,
        STALL_DIMENSIONS.plinthHeight + 0.955,
        def.homePos[2] + 0.14,
      );
      lidGroup.rotation.set(0.06, 0.3, 0);
    } else {
      lidGroup.position.set(def.homePos[0], def.homePos[1], def.homePos[2]);
      lidGroup.rotation.set(0, 0, 0);
    }
  }

  private getHeldCupHasChai(): boolean {
    if (!this.heldItemId) return false;
    return this.world.cupStates.get(this.heldItemId)?.hasChai ?? false;
  }

  triggerInteract(): void {
    if (!this.active) return;

    if (this.inspectedItem) {
      this.inspectedItem = null;
      this.emitHudState(true);
      return;
    }

    // 1. Collect payment pile if aiming directly at counter rupees
    if (this.hoveredPaymentCustomerId) {
      const cust = this.customers.find((c) => c.id === this.hoveredPaymentCustomerId);
      if (cust && cust.state === 'paying') {
        const amt = collectPaymentFromCustomer(cust, this.customers, this.custSeed++);
        this.earnings += amt;
        tapriAudio.playCoinCollect();
        this.showToast(`Collected Rs ${amt} from ${cust.name}`);
        this.emitHudState(true);
        return;
      }
    }

    // 2. Customer interaction (Serve ordered item OR collect payment)
    if (this.hoveredCustomerId) {
      const cust = this.customers.find((c) => c.id === this.hoveredCustomerId);
      if (cust) {
        if (cust.state === 'paying') {
          const amt = collectPaymentFromCustomer(cust, this.customers, this.custSeed++);
          this.earnings += amt;
          tapriAudio.playCoinCollect();
          this.showToast(`Collected Rs ${amt} from ${cust.name}`);
          this.emitHudState(true);
          return;
        }
        if (
          cust.state === 'waiting_order' &&
          canServeCustomerWithItem(cust, this.heldItemId, this.getHeldCupHasChai(), this.plateContents)
        ) {
          serveWaitingCustomer(cust);
          // Reset served cup or plate back to home cleanly so utensils remain reusable
          if (this.heldItemId) {
            const cup = this.world.cupStates.get(this.heldItemId);
            if (cup) {
              cup.hasChai = false;
              cup.chaiMesh.visible = false;
            }
            if (this.heldItemId === 'samosa_plate') {
              this.plateContents.samosas = Math.max(0, this.plateContents.samosas - 1);
              this.syncPlateVisuals();
            } else if (this.heldItemId === 'biscuit_plate') {
              this.plateContents.biscuits = 0;
              this.syncPlateVisuals();
            }
            const def = this.interactMap.get(this.heldItemId);
            const grp = this.world.itemGroups.get(this.heldItemId);
            if (def && grp) {
              grp.position.set(def.homePos[0], def.homePos[1], def.homePos[2]);
              grp.rotation.set(0, 0, 0);
            }
            this.heldItemId = null;
          }
          tapriAudio.playServe();
          this.showToast(`Served ${cust.orderLabel}! Collect Rs ${cust.orderPrice} on counter`);
          this.emitHudState(true);
          return;
        }
        if (cust.state === 'waiting_order') {
          this.showToast(`${cust.name} ordered ${cust.orderLabel} (Rs ${cust.orderPrice})`);
          this.emitHudState(true);
          return;
        }
      }
    }

    // 3. Holding Brass Kettle -> Pour chai into any aimed empty cup!
    if (this.heldItemId === 'brass_kettle' && this.hoveredDef?.isCup) {
      const cupState = this.world.cupStates.get(this.hoveredDef.id);
      if (cupState && !cupState.hasChai) {
        cupState.hasChai = true;
        cupState.chaiMesh.visible = true;
        this.pourTimer = 0.85;
        this.pourTargetCupId = cupState.id;
        this.world.kettlePourStream.visible = true;
        const cupPos = cupState.group.position;
        this.world.steamAnchors.push(new THREE.Vector3(cupPos.x, cupPos.y + 0.11, cupPos.z));
        tapriAudio.playPourChai();
        this.showToast(`Poured hot chai into ${this.hoveredDef.name}`);
        this.emitHudState(true);
        return;
      }
    }

    // 4. Holding Samosa Plate -> Aiming at Samosa Case adds a fresh samosa!
    if (this.heldItemId === 'samosa_plate' && this.hoveredDef?.id === 'samosa_warmer') {
      if (this.plateContents.samosas < 2) {
        this.plateContents.samosas += 1;
        this.syncPlateVisuals();
        tapriAudio.playPlace();
        this.showToast('Added Hot Samosa to your plate');
      } else {
        this.showToast('Plate already holds 2 samosas');
      }
      this.emitHudState(true);
      return;
    }

    // 5. Open Biscuit Jar or Lid actions (works empty-handed or holding Biscuit Plate!)
    if (this.hoveredDef?.kind === 'jar_biscuit' && this.hoveredDef.jarIndex !== undefined) {
      const idx = this.hoveredDef.jarIndex;
      if (!this.jarOpen[idx]) {
        this.jarOpen[idx] = true;
        this.syncJarLidPosition(idx);
        tapriAudio.playJarOpen();
        this.showToast(`Opened ${this.hoveredDef.name}`);
      } else {
        if (this.plateContents.biscuits < 4) {
          this.plateContents.biscuits += 1;
          this.syncPlateVisuals();
          tapriAudio.playPlace();
          this.showToast('Put biscuit onto Biscuit Plate');
        } else {
          this.showToast('Biscuit Plate is full (4 biscuits)');
        }
      }
      this.emitHudState(true);
      return;
    }

    if (this.hoveredDef?.kind === 'jar_lid' && this.hoveredDef.jarIndex !== undefined) {
      const idx = this.hoveredDef.jarIndex;
      this.jarOpen[idx] = !this.jarOpen[idx];
      this.syncJarLidPosition(idx);
      tapriAudio.playJarOpen();
      this.showToast(this.jarOpen[idx] ? 'Opened jar lid' : 'Closed biscuit jar');
      this.emitHudState(true);
      return;
    }

    // 6. Standard pickup / place / toggle / inspect
    const res = applyInteractAction(
      { heldItemId: this.heldItemId },
      this.hoveredDef,
      this.aimedSurface,
    );

    if (res.action === 'none') return;

    this.heldItemId = res.nextState.heldItemId;

    if (res.action === 'picked' && res.itemId) {
      tapriAudio.playPickup();
      this.showToast(res.message);
    } else if (res.action === 'placed_surface' && res.itemId) {
      const meshGroup = this.world.itemGroups.get(res.itemId);
      const surface = this.aimedSurface;
      if (meshGroup && surface) {
        const hitPt = this.getAimPointOnSurface(surface.y);
        if (hitPt) {
          const clampedX = Math.max(surface.minX + 0.08, Math.min(surface.maxX - 0.08, hitPt.x));
          const clampedZ = Math.max(surface.minZ + 0.08, Math.min(surface.maxZ - 0.08, hitPt.z));
          meshGroup.position.set(clampedX, surface.y, clampedZ);
          meshGroup.rotation.set(0, this.yaw, 0);
        }
      }
      tapriAudio.playPlace();
      this.showToast(res.message);
    } else if (res.action === 'placed_home' && res.itemId) {
      const def = this.interactMap.get(res.itemId);
      const meshGroup = this.world.itemGroups.get(res.itemId);
      if (def && meshGroup) {
        meshGroup.position.set(def.homePos[0], def.homePos[1], def.homePos[2]);
        meshGroup.rotation.set(0, 0, 0);
      }
      tapriAudio.playPlace();
      this.showToast(res.message);
    } else if (res.action === 'toggled_stove') {
      this.stoveOn = !this.stoveOn;
      this.world.flameGroup.visible = this.stoveOn;
      this.world.stovePointLight.intensity = !this.isSoftwareGl && this.stoveOn ? 1.4 : 0;
      tapriAudio.playStoveToggle(this.stoveOn);
      this.showToast(this.stoveOn ? 'Gas burner lit' : 'Gas burner turned off');
    } else if (res.action === 'toggled_bulb') {
      this.bulbOn = !this.bulbOn;
      this.world.bulbPointLight.intensity = this.bulbOn ? 3.2 : 0;
      this.world.bulbGlobeMat.emissiveIntensity = this.bulbOn ? 0.85 : 0;
      this.world.bulbFilamentMat.color.setHex(this.bulbOn ? 0xffebb0 : 0x554c3b);
      this.world.switchRocker.rotation.x = this.bulbOn ? -0.26 : 0.26;
      tapriAudio.playSwitchClick();
      this.showToast(this.bulbOn ? 'Counter bulb switched ON' : 'Counter bulb switched OFF');
    } else if (res.action === 'inspected' && this.hoveredDef) {
      tapriAudio.playInspect();
      this.inspectedItem = {
        id: this.hoveredDef.id,
        title: this.hoveredDef.name,
        description: this.hoveredDef.description,
        isReceipt: this.hoveredDef.id === 'receipt_slip',
        isMenu: this.hoveredDef.id === 'menu_board',
        isSamosaCase: this.hoveredDef.id === 'samosa_warmer',
      };
    }

    this.emitHudState(true);
  }

  private getAimPointOnSurface(surfaceY: number): THREE.Vector3 | null {
    this.camera.getWorldDirection(this.forwardVec);
    if (this.forwardVec.y >= -0.05) return null;
    const t = (surfaceY - this.camera.position.y) / this.forwardVec.y;
    if (t <= 0.1 || t > 2.8) return null;
    return new THREE.Vector3(
      this.camera.position.x + this.forwardVec.x * t,
      surfaceY,
      this.camera.position.z + this.forwardVec.z * t,
    );
  }

  private showToast(msg: string): void {
    this.toastText = msg;
    this.toastTimer = 2.2;
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('click', this.onCanvasClick);
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
  }

  private onCanvasClick = (): void => {
    if (!this.active) return;
    tapriAudio.unlock();
    if (!this.isSoftwareGl && document.pointerLockElement !== this.renderer.domElement) {
      this.renderer.domElement.requestPointerLock?.();
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (!this.active) return;
    if (e.pointerType === 'mouse' && e.button === 0) {
      this.isDraggingLook = true;
      this.lastDragPos.x = e.clientX;
      this.lastDragPos.y = e.clientY;
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.active) return;
    if (this.pointerLocked) {
      this.yaw -= e.movementX * 0.0024;
      this.pitch = Math.max(-1.18, Math.min(1.18, this.pitch - e.movementY * 0.0022));
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastDragPos.x;
      const dy = e.clientY - this.lastDragPos.y;
      this.lastDragPos.x = e.clientX;
      this.lastDragPos.y = e.clientY;
      this.yaw -= dx * 0.0035;
      this.pitch = Math.max(-1.18, Math.min(1.18, this.pitch - dy * 0.003));
    }
  };

  private onPointerUp = (): void => {
    this.isDraggingLook = false;
  };

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHudState(true);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.active) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      return;
    }
    this.keys.add(e.code);
    if (e.code === 'KeyE') {
      e.preventDefault();
      tapriAudio.unlock();
      this.triggerInteract();
    } else if (e.code === 'Escape' && this.inspectedItem) {
      this.inspectedItem = null;
      this.emitHudState(true);
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onWindowBlur = (): void => {
    this.keys.clear();
    this.isDraggingLook = false;
    this.joystickVec.x = 0;
    this.joystickVec.y = 0;
  };

  handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(320, this.container.clientWidth || window.innerWidth);
    const height = Math.max(320, this.container.clientHeight || window.innerHeight);
    const aspect = width / height;
    this.camera.fov = aspect < 1 ? Math.min(82, 64 / Math.pow(aspect, 0.28)) : 64;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 0.75 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    if (this.composer && this.bloomPass) {
      this.composer.setSize(width, height);
      this.bloomPass.resolution.set(width, height);
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(fn: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const deadline = performance.now() + 500;
      const poll = () => {
        if (this.disposed) return;
        const status = sync ? gl.clientWaitSync(sync, 0, 0) : gl.ALREADY_SIGNALED;
        if (status === gl.WAIT_FAILED || performance.now() >= deadline) {
          if (sync) gl.deleteSync(sync);
          this.timeoutId = window.setTimeout(fn, this.active ? 360 : 440);
        } else if (status === gl.TIMEOUT_EXPIRED) {
          this.timeoutId = window.setTimeout(poll, 24);
        } else {
          if (sync) gl.deleteSync(sync);
          this.timeoutId = window.setTimeout(fn, this.active ? 360 : 440);
        }
      };
      this.timeoutId = window.setTimeout(poll, 24);
    } else {
      this.timeoutId = window.setTimeout(fn, this.active ? 360 : 440);
    }
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const maxDt = this.isSoftwareGl ? 0.25 : 0.05;
    const dt = Math.min(maxDt, Math.max(0.001, (now - this.lastFrameMs) / 1000));
    this.lastFrameMs = now;
    this.elapsedSec += dt;

    // 1. Animate Ceiling Fan, Gas Flame, Steam Particles, Pouring Animation & Customers
    this.world.fanBlades.rotation.y += dt * 2.1;

    if (this.stoveOn) {
      const flicker =
        0.88 + Math.sin(this.elapsedSec * 21) * 0.08 + Math.cos(this.elapsedSec * 33) * 0.04;
      this.world.flameGroup.scale.set(1, flicker, 1);
      this.world.stovePointLight.intensity =
        !this.isSoftwareGl ? 1.25 + Math.sin(this.elapsedSec * 16) * 0.16 : 0;
    }

    if (this.pourTimer > 0) {
      this.pourTimer -= dt;
      if (this.pourTimer <= 0) {
        this.pourTimer = 0;
        this.pourTargetCupId = null;
        this.world.kettlePourStream.visible = false;
      }
    }

    this.updateSteam(dt);

    // Step customer AI & update 3D rigs
    const stepRes = stepCustomers(this.customers, dt, this.custSeed);
    this.custSeed = stepRes.seedCounter;
    this.syncCustomerVisuals(dt);

    // 2. Player Movement, Held Item, Raycast & Proximity Glow
    if (this.active) {
      this.updatePlayerMovement(dt);
      this.updateHeldItemTransform();
      this.updateRaycastTarget();
      this.updateProximityHighlights();
      tapriAudio.updateAmbientProximity(
        this.stoveOn,
        Math.hypot(this.playerX - -1.18, this.playerZ - -1.18),
      );
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastText = null;
          this.emitHudState(false);
        }
      }
      this.emitHudState(false);
    } else {
      const idleYaw = INITIAL_PLAYER_SPAWN.yaw + Math.sin(this.elapsedSec * 0.35) * 0.04;
      this.camera.position.set(
        INITIAL_PLAYER_SPAWN.x + Math.sin(this.elapsedSec * 0.35) * 0.06,
        PLAYER_EYE_HEIGHT,
        INITIAL_PLAYER_SPAWN.z,
      );
      this.euler.set(INITIAL_PLAYER_SPAWN.pitch, idleYaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(this.euler);
    }

    // 3. Render
    if (this.composer && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    this.scheduleNextFrame();
  }

  private syncCustomerVisuals(_dt: number): void {
    const PH = STALL_DIMENSIONS.plinthHeight;
    for (const c of this.customers) {
      const rig = this.world.customerRigs.get(c.id);
      const pile = this.world.paymentPiles.get(c.id);
      if (!rig) continue;

      rig.root.position.set(c.x, 0, c.z);
      rig.root.rotation.y = c.yaw;

      const isWalking =
        c.state === 'strolling' ||
        c.state === 'approaching_stall' ||
        c.state === 'walking_to_seat' ||
        c.state === 'leaving';

      if (c.state === 'seated') {
        // Sit realistically on bench plank (bench height ~ 0.44m) with knees bent 90 deg downward
        rig.torsoGroup.position.y = 0.44;
        rig.leftLeg.position.y = 0.44;
        rig.rightLeg.position.y = 0.44;
        rig.leftLeg.rotation.x = -Math.PI / 2;
        rig.rightLeg.rotation.x = -Math.PI / 2;
        rig.leftKnee.rotation.x = Math.PI / 2;
        rig.rightKnee.rotation.x = Math.PI / 2;
        rig.leftArm.rotation.x = -0.25;
        rig.rightArm.rotation.x = -0.65; // Holding chai/snack
        rig.heldCup.visible = true;
      } else {
        rig.torsoGroup.position.y = 0.76;
        rig.leftLeg.position.y = 0.76;
        rig.rightLeg.position.y = 0.76;
        rig.heldCup.visible = false;
        if (isWalking) {
          const swing = Math.sin(c.walkCycle) * 0.46;
          rig.leftLeg.rotation.x = swing;
          rig.rightLeg.rotation.x = -swing;
          rig.leftKnee.rotation.x = Math.max(0, -swing * 0.5);
          rig.rightKnee.rotation.x = Math.max(0, swing * 0.5);
          rig.leftArm.rotation.x = -swing * 0.7;
          rig.rightArm.rotation.x = swing * 0.7;
        } else {
          rig.leftLeg.rotation.x = 0;
          rig.rightLeg.rotation.x = 0;
          rig.leftKnee.rotation.x = 0;
          rig.rightKnee.rotation.x = 0;
          rig.leftArm.rotation.x = 0;
          rig.rightArm.rotation.x = c.state === 'paying' ? -0.45 : 0;
        }
      }

      // Update floating order / payment tag when waiting or paying nearby
      const distToPlayer = Math.hypot(c.x - this.playerX, c.z - this.playerZ);
      let tagText = '';
      let tagColor = '#f0ba56';
      if (c.state === 'waiting_order' && distToPlayer < 7.0) {
        tagText = `${c.orderLabel} · Rs ${c.orderPrice}`;
        tagColor = '#f0ba56';
      } else if (c.state === 'paying' && distToPlayer < 7.5) {
        tagText = `Take Rs ${c.paidAmount}`;
        tagColor = '#6be07d';
      }

      if (tagText) {
        rig.tagSprite.visible = true;
        if (rig.lastTagText !== tagText) {
          rig.lastTagText = tagText;
          drawCustomerOrderTag(rig.tagCanvas, rig.tagTex, tagText, tagColor);
        }
      } else {
        rig.tagSprite.visible = false;
      }

      // Show counter payment rupees when customer is paying
      if (pile) {
        if (c.state === 'paying') {
          pile.visible = true;
          pile.position.set(c.x, PH + 0.945, 1.46);
        } else {
          pile.visible = false;
        }
      }
    }
  }

  private updateSteam(dt: number): void {
    const anchors = this.world.steamAnchors;
    if (anchors.length === 0) return;

    for (let i = 0; i < STEAM_COUNT; i++) {
      this.steamAges[i] += dt * 0.55;
      if (this.steamAges[i] >= 1) {
        this.steamAges[i] = 0;
        this.resetSteamParticle(i);
      } else {
        const idx3 = i * 3;
        this.steamPositions[idx3 + 1] += dt * 0.28;
        this.steamPositions[idx3] += Math.sin(this.elapsedSec * 2.2 + this.steamSeeds[i]) * dt * 0.035;
        this.steamPositions[idx3 + 2] += Math.cos(this.elapsedSec * 1.9 + this.steamSeeds[i]) * dt * 0.025;
      }
    }
    this.steamGeo.attributes.position.needsUpdate = true;
  }

  private updatePlayerMovement(dt: number): void {
    const moveFwd =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) -
      this.joystickVec.y;
    const moveRight =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      this.joystickVec.x;

    const mag = Math.hypot(moveFwd, moveRight);
    let bobOffset = 0;

    if (mag > 0.05) {
      const normFwd = moveFwd / Math.max(1, mag);
      const normRight = moveRight / Math.max(1, mag);
      const speed = 2.45;

      this.forwardVec.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      this.rightVec.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      const desiredX =
        this.playerX + (this.forwardVec.x * normFwd + this.rightVec.x * normRight) * speed * dt;
      const desiredZ =
        this.playerZ + (this.forwardVec.z * normFwd + this.rightVec.z * normRight) * speed * dt;

      const resolved = resolvePlayerMovement(this.playerX, this.playerZ, desiredX, desiredZ);
      const movedDist = Math.hypot(resolved.x - this.playerX, resolved.z - this.playerZ);
      this.playerX = resolved.x;
      this.playerZ = resolved.z;

      if (movedDist > 0.001) {
        this.walkDistanceAccum += movedDist;
        this.headBobPhase += movedDist * 6.5;
        bobOffset = Math.sin(this.headBobPhase) * 0.016;
        if (this.walkDistanceAccum >= 0.48) {
          this.walkDistanceAccum = 0;
          tapriAudio.playFootstep();
        }
      }
    }

    const targetGround = getGroundHeightAt(this.playerX, this.playerZ);
    this.currentGroundY = THREE.MathUtils.damp(this.currentGroundY, targetGround, 14, dt);
    this.syncCameraTransform(bobOffset);
  }

  private syncCameraTransform(bobOffset: number): void {
    this.camera.position.set(
      this.playerX,
      this.currentGroundY + PLAYER_EYE_HEIGHT + bobOffset,
      this.playerZ,
    );
    this.euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this.euler);
  }

  private updateHeldItemTransform(): void {
    if (!this.heldItemId) return;
    const group = this.world.itemGroups.get(this.heldItemId);
    if (!group) return;

    // If actively pouring kettle into a cup, tilt kettle toward cup!
    if (this.heldItemId === 'brass_kettle' && this.pourTimer > 0 && this.pourTargetCupId) {
      const cup = this.world.cupStates.get(this.pourTargetCupId);
      if (cup) {
        group.position.set(cup.group.position.x - 0.25, cup.group.position.y + 0.23, cup.group.position.z);
        group.rotation.set(0, 0, -0.45);
        return;
      }
    }

    this.heldTargetPos
      .copy(this.heldOffset)
      .applyQuaternion(this.camera.quaternion)
      .add(this.camera.position);
    group.position.copy(this.heldTargetPos);
    group.rotation.set(0.08, this.yaw + 0.35, 0);
  }

  private updateRaycastTarget(): void {
    this.raycaster.setFromCamera(this.rayNdc, this.camera);
    this.raycaster.far = 2.85;

    const hits = this.raycaster.intersectObjects(this.world.interactTargets, true);
    let hitDef: InteractableDef | null = null;
    let hitCustomerId: string | null = null;
    let hitPaymentCustomerId: string | null = null;

    for (const hit of hits) {
      const payCust = hit.object.userData.paymentCustomerId as string | undefined;
      if (payCust) {
        const c = this.customers.find((cust) => cust.id === payCust);
        if (c && c.state === 'paying') {
          hitPaymentCustomerId = payCust;
          break;
        }
      }
      const custId = hit.object.userData.customerId as string | undefined;
      if (custId) {
        hitCustomerId = custId;
        break;
      }
      const id = hit.object.userData.interactId as string | undefined;
      if (id && this.interactMap.has(id)) {
        hitDef = this.interactMap.get(id) ?? null;
        break;
      }
    }

    this.hoveredCustomerId = hitCustomerId;
    this.hoveredPaymentCustomerId = hitPaymentCustomerId;
    this.hoveredDef = hitDef;

    if (this.heldItemId) {
      this.camera.getWorldDirection(this.forwardVec);
      let foundSurface: ReturnType<typeof findPlacementSurfaceAt> = null;
      const PH = STALL_DIMENSIONS.plinthHeight;
      for (const sY of [PH + 1.46, PH + 0.94, PH + 0.88, 0.66]) {
        const pt = this.getAimPointOnSurface(sY);
        if (pt) {
          const match = findPlacementSurfaceAt(pt.x, pt.z, sY);
          if (match && Math.abs(match.y - sY) < 0.03) {
            foundSurface = match;
            break;
          }
        }
      }
      this.aimedSurface = foundSurface;
    } else {
      this.aimedSurface = null;
    }
  }

  private updateProximityHighlights(): void {
    const { stoveGlow, counterGlow } = computeProximityGlow(this.playerX, this.playerZ);
    const pulse = 0.72 + Math.sin(this.elapsedSec * 3.4) * 0.28;
    this.world.stoveGlowMat.emissiveIntensity = stoveGlow * 0.22 * pulse;
    this.world.counterGlowMat.emissiveIntensity = counterGlow * 0.14 * pulse;
  }

  private emitHudState(force: boolean): void {
    const areaName = getAreaInfo(this.playerX, this.playerZ).name;
    const heldDef = this.heldItemId ? this.interactMap.get(this.heldItemId) : null;

    let promptText: string | null = null;

    if (this.hoveredPaymentCustomerId) {
      const c = this.customers.find((cust) => cust.id === this.hoveredPaymentCustomerId);
      if (c && c.state === 'paying') {
        promptText = `E to take Rs ${c.paidAmount} payment`;
      }
    } else if (this.hoveredCustomerId) {
      const c = this.customers.find((cust) => cust.id === this.hoveredCustomerId);
      if (c) {
        if (c.state === 'paying') {
          promptText = `E to take Rs ${c.paidAmount} from ${c.name}`;
        } else if (
          c.state === 'waiting_order' &&
          canServeCustomerWithItem(c, this.heldItemId, this.getHeldCupHasChai(), this.plateContents)
        ) {
          promptText = `E to serve ${c.orderLabel} to ${c.name}`;
        } else if (c.state === 'waiting_order') {
          promptText = `${c.name} wants ${c.orderLabel} (Rs ${c.orderPrice})`;
        }
      }
    }

    if (!promptText && this.heldItemId && heldDef) {
      if (this.heldItemId === 'brass_kettle' && this.hoveredDef?.isCup) {
        const cup = this.world.cupStates.get(this.hoveredDef.id);
        if (cup && !cup.hasChai) {
          promptText = `E to pour Chai into ${this.hoveredDef.name}`;
        }
      } else if (this.heldItemId === 'samosa_plate' && this.hoveredDef?.id === 'samosa_warmer') {
        promptText = 'E to put Hot Samosa on Plate';
      } else if (
        this.hoveredDef?.kind === 'jar_biscuit' &&
        this.hoveredDef.jarIndex !== undefined
      ) {
        promptText = this.jarOpen[this.hoveredDef.jarIndex]
          ? 'E to put Biscuit on Plate'
          : `E to open ${this.hoveredDef.name}`;
      }
      if (!promptText) {
        promptText = this.aimedSurface
          ? `E to place ${heldDef.name} on ${this.aimedSurface.label}`
          : `E to put down ${heldDef.name}`;
      }
    } else if (!promptText && this.hoveredDef) {
      if (
        this.hoveredDef.kind === 'jar_biscuit' &&
        this.hoveredDef.jarIndex !== undefined
      ) {
        promptText = this.jarOpen[this.hoveredDef.jarIndex]
          ? 'E to put Biscuit on Plate'
          : `E to open ${this.hoveredDef.name}`;
      } else if (
        this.hoveredDef.kind === 'jar_lid' &&
        this.hoveredDef.jarIndex !== undefined
      ) {
        promptText = this.jarOpen[this.hoveredDef.jarIndex]
          ? `E to close ${this.hoveredDef.name.replace(' Lid', '')}`
          : `E to open ${this.hoveredDef.name.replace(' Lid', '')}`;
      } else {
        promptText = this.hoveredDef.promptInspect;
      }
    }

    let heldDisplay: string | null = heldDef?.name ?? null;
    if (this.heldItemId === 'samosa_plate') {
      heldDisplay = `Samosa Plate (${this.plateContents.samosas})`;
    } else if (this.heldItemId === 'biscuit_plate') {
      heldDisplay = `Biscuit Plate (${this.plateContents.biscuits})`;
    } else if (heldDef?.isCup) {
      const hasChai = this.world.cupStates.get(heldDef.id)?.hasChai;
      heldDisplay = hasChai ? `${heldDef.name} (Hot Chai)` : `${heldDef.name} (Empty)`;
    }

    const sig = `${areaName}|${promptText ?? ''}|${heldDisplay ?? ''}|${this.earnings}|${this.inspectedItem?.title ?? ''}|${this.pointerLocked}|${this.toastText ?? ''}`;
    if (!force && sig === this.lastHudSignature) return;
    this.lastHudSignature = sig;

    this.callbacks.onHudChange({
      areaName,
      promptText,
      heldItemName: heldDisplay,
      earnings: this.earnings,
      inspectedItem: this.inspectedItem,
      pointerLocked: this.pointerLocked,
      toastText: this.toastText,
    });
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
    }
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('click', this.onCanvasClick);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);

    this.steamGeo.dispose();
    this.steamMat.dispose();
    this.skyGeo.dispose();
    this.skyMat.dispose();
    this.world.dispose();
    this.textures.dispose();
    this.envRenderTarget.dispose();
    this.pmremGenerator.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
