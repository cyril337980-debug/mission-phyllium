import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type TerrariumEngineEntityId =
  | 'femelle'
  | 'male'
  | 'jeune'
  | 'oeuf'
  | 'ronce'
  | 'substrat';

export type TerrariumEngineCameraPreset =
  | 'overview'
  | 'branch'
  | 'top'
  | 'femelle'
  | 'male'
  | 'jeune'
  | 'oeuf';

export type TerrariumEngineLifecyclePhase = 'ponte' | 'eclosion' | 'mue' | 'equilibre';

export interface TerrariumModelUrls {
  femelle: string;
  male: string;
  jeune: string;
  oeuf: string;
}

export interface ProjectedTerrariumEntity {
  id: TerrariumEngineEntityId;
  x: number;
  y: number;
  visible: boolean;
}

export interface TerrariumEngineCallbacks {
  onReady?: () => void;
  onError?: (reason: string) => void;
  onSelectEntity?: (id: TerrariumEngineEntityId) => void;
  onProjectEntities?: (projected: readonly ProjectedTerrariumEntity[]) => void;
  onContextLost?: () => void;
}

interface CameraPresetDef {
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<TerrariumEngineCameraPreset, CameraPresetDef> = {
  overview: { position: [2.25, 1.72, 2.72], target: [0, 0.72, 0] },
  branch: { position: [-0.28, 1.12, 1.42], target: [-0.14, 0.84, 0.08] },
  top: { position: [0.05, 3.05, 0.72], target: [0, 0.65, 0] },
  femelle: { position: [-0.72, 1.16, 1.06], target: [-0.34, 0.86, 0.14] },
  male: { position: [0.88, 1.44, 0.94], target: [0.4, 1.14, -0.06] },
  jeune: { position: [0.46, 0.84, 1.04], target: [0.12, 0.58, 0.22] },
  oeuf: { position: [-0.12, 0.64, 1.12], target: [-0.32, 0.12, 0.36] },
};

function createGreenhouseEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xefeae0);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(10, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xeee9dc, side: THREE.BackSide }),
  );
  envScene.add(dome);

  // Verrière zénithale douce (serre naturaliste)
  const skylight = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ color: 0xfffdf5, side: THREE.DoubleSide }),
  );
  skylight.position.set(0, 5.5, 0);
  skylight.rotation.x = Math.PI / 2;
  envScene.add(skylight);

  // Lumière du jour latérale tempérée
  const daylightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 5),
    new THREE.MeshBasicMaterial({ color: 0xe7f4ea, side: THREE.DoubleSide }),
  );
  daylightPanel.position.set(5.2, 2.2, 2.6);
  daylightPanel.lookAt(0, 0, 0);
  envScene.add(daylightPanel);

  // Rebond chaud parchemin
  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 5),
    new THREE.MeshBasicMaterial({ color: 0xf7ecd8, side: THREE.DoubleSide }),
  );
  warmPanel.position.set(-5.0, 1.6, -2.0);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  // Rebond végétal doux par le bas
  const foliageBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ color: 0x9ab878, side: THREE.DoubleSide }),
  );
  foliageBounce.position.set(0, -4.0, 0);
  foliageBounce.rotation.x = -Math.PI / 2;
  envScene.add(foliageBounce);

  const envTex = pmrem.fromScene(envScene, 0.04).texture;

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  pmrem.dispose();

  return envTex;
}

function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7e6347';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const wave = Math.sin(y * 0.11) * 10 + Math.cos(y * 0.27) * 5;
      const shade = Math.round(wave);
      ctx.fillStyle = `rgb(${120 + shade}, ${94 + Math.round(shade * 0.8)}, ${67 + Math.round(shade * 0.6)})`;
      ctx.fillRect(0, y, 256, 2);
    }
    ctx.strokeStyle = 'rgba(58, 40, 24, 0.22)';
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      const y = (i * 7.3) % 256;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + Math.sin(i) * 4, 170, y - Math.cos(i) * 4, 256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSubstrateTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#4e3a28';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#7a7a7a';
    bctx.fillRect(0, 0, size, size);

    // Fibres de coco déterministes (sans aléatoire instable)
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.5 + rand() * 5.5;
      const tone = rand();
      if (tone < 0.45) {
        cctx.fillStyle = 'rgba(62, 43, 28, 0.72)';
      } else if (tone < 0.78) {
        cctx.fillStyle = 'rgba(99, 73, 49, 0.58)';
      } else {
        cctx.fillStyle = 'rgba(128, 97, 68, 0.45)';
      }
      cctx.beginPath();
      cctx.ellipse(x, y, r * 1.4, r * 0.65, rand() * Math.PI, 0, Math.PI * 2);
      cctx.fill();

      const bVal = Math.round(90 + rand() * 130);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.beginPath();
      bctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      bctx.fill();
    }

    // Plaques de mousse naturelle verte
    const mossCenters = [
      [110, 140, 82],
      [380, 120, 72],
      [250, 340, 96],
      [410, 390, 74],
      [125, 395, 68],
    ];
    for (const [mx, my, mr] of mossCenters) {
      const grad = cctx.createRadialGradient(mx!, my!, 6, mx!, my!, mr!);
      grad.addColorStop(0, 'rgba(72, 110, 52, 0.88)');
      grad.addColorStop(0.65, 'rgba(84, 118, 56, 0.62)');
      grad.addColorStop(1, 'rgba(78, 58, 40, 0)');
      cctx.fillStyle = grad;
      cctx.beginPath();
      cctx.arc(mx!, my!, mr!, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createBrambleLeafTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (ctx && bctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#5a8c3c');
    grad.addColorStop(0.55, '#46732d');
    grad.addColorStop(1, '#375c24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    // Nervure centrale
    ctx.strokeStyle = 'rgba(138, 178, 92, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size);
    ctx.lineTo(size * 0.5, 10);
    ctx.stroke();

    bctx.strokeStyle = '#d8d8d8';
    bctx.lineWidth = 5;
    bctx.beginPath();
    bctx.moveTo(size * 0.5, size);
    bctx.lineTo(size * 0.5, 10);
    bctx.stroke();

    // Nervures latérales pennées
    for (let i = 1; i <= 7; i++) {
      const y = size * (0.9 - i * 0.11);
      const spread = size * (0.42 - Math.abs(i - 3.5) * 0.05);
      for (const side of [-1, 1]) {
        ctx.strokeStyle = 'rgba(128, 168, 86, 0.58)';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(size * 0.5, y);
        ctx.quadraticCurveTo(
          size * 0.5 + side * spread * 0.5,
          y - 8,
          size * 0.5 + side * spread,
          y - 24,
        );
        ctx.stroke();

        bctx.strokeStyle = '#b4b4b4';
        bctx.lineWidth = 2.4;
        bctx.beginPath();
        bctx.moveTo(size * 0.5, y);
        bctx.quadraticCurveTo(
          size * 0.5 + side * spread * 0.5,
          y - 8,
          size * 0.5 + side * spread,
          y - 24,
        );
        bctx.stroke();
      }
    }

    // Petites taches naturelles discrètes (imitation foliaire)
    ctx.fillStyle = 'rgba(116, 90, 48, 0.25)';
    ctx.beginPath();
    ctx.arc(size * 0.34, size * 0.42, 6, 0, Math.PI * 2);
    ctx.arc(size * 0.68, size * 0.64, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

function createDropletTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(26, 22, 3, 32, 32, 28);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.45, 'rgba(205, 236, 245, 0.72)');
    grad.addColorStop(1, 'rgba(180, 222, 235, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSerratedLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  // Bord droit dentelé (ronce Rubus)
  const rightPts: [number, number][] = [
    [0.05, 0.04],
    [0.11, 0.09],
    [0.095, 0.13],
    [0.13, 0.18],
    [0.105, 0.22],
    [0.118, 0.27],
    [0.085, 0.31],
    [0.068, 0.36],
    [0.032, 0.4],
    [0, 0.44],
  ];
  for (const [x, y] of rightPts) {
    shape.lineTo(x, y);
  }
  // Bord gauche symétrique
  for (let i = rightPts.length - 2; i >= 0; i--) {
    const [x, y] = rightPts[i]!;
    shape.lineTo(-x, y);
  }
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 3);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = THREE.MathUtils.clamp((x + 0.14) / 0.28, 0, 1);
    const v = THREE.MathUtils.clamp(y / 0.44, 0, 1);
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = 1 - v;

    // Courbure botanique naturelle (arceau longitudinal + légère gouttière transversale)
    const archZ = -Math.pow(v, 1.7) * 0.065 + Math.abs(x) * 0.14;
    pos.setZ(i, archZ);
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function tagEntitySubtree(root: THREE.Object3D, entityId: TerrariumEngineEntityId): void {
  root.userData.entityId = entityId;
  root.traverse((obj) => {
    obj.userData.entityId = entityId;
  });
}

function disposeObjectSubtree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) && !(obj instanceof THREE.Points)) return;
    obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat) continue;
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture) {
          value.dispose();
        }
      }
      mat.dispose();
    }
  });
}

interface DropletState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

/**
 * Moteur Three.js PBR hors-ligne pour le Terrarium 3D vivant (Jalon 7).
 * - Vivarium verre & bois naturel avec accès 360° + dessus
 * - Substrat coco/mousse, rameaux de ronce 3D, brume d'humidité & pulvérisateur
 * - 4 modèles `.glb` organiques (femelle, mâle, jeune, œuf) animés
 * - Mode Camouflage naturel vs Mode Révélation (surbrillance douce)
 */
export class TerrariumEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: TerrariumEngineCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly fog: THREE.FogExp2;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly loader: GLTFLoader;
  private readonly envTexture: THREE.Texture;

  private readonly rootGroup = new THREE.Group();
  private readonly brambleLeaves: THREE.Mesh[] = [];
  private readonly brambleLeafMat: THREE.MeshPhysicalMaterial;
  private readonly dewdropGroup = new THREE.Group();

  private readonly clickableRoots: THREE.Object3D[] = [];
  private readonly entityAnchors = new Map<TerrariumEngineEntityId, THREE.Object3D>();
  private readonly insectGroups = new Map<
    'femelle' | 'male' | 'jeune' | 'oeuf',
    THREE.Group
  >();
  private readonly insectMaterials = new Map<
    'femelle' | 'male' | 'jeune' | 'oeuf',
    { mat: THREE.MeshPhysicalMaterial; baseEmissive: THREE.Color; baseIntensity: number }[]
  >();
  private readonly revealRings = new Map<'femelle' | 'male' | 'jeune' | 'oeuf', THREE.Mesh>();

  private readonly maleCurve: THREE.CatmullRomCurve3;
  private readonly nymphCurve: THREE.CatmullRomCurve3;
  private fallingEggMesh: THREE.Mesh | null = null;
  private extraLaidEggGroup: THREE.Group | null = null;
  private fallingEggProgress = -1;

  // Système de gouttelettes de pulvérisation
  private readonly dropletCount = 120;
  private readonly droplets: DropletState[] = [];
  private readonly dropletPositions: Float32Array;
  private readonly dropletGeometry: THREE.BufferGeometry;
  private readonly dropletPoints: THREE.Points;
  private mistTimer = 0;

  // Paramètres écologiques vivants
  private humidity = 72;
  private foliageFreshness = 84;
  private temperature = 24;
  private lifecyclePhase: TerrariumEngineLifecyclePhase = 'equilibre';
  private revealMode = false;
  private reducedMotion = false;
  private disposed = false;

  private modelsLoaded = false;
  private readyReported = false;
  private framesAfterLoad = 0;
  private rafId: number | null = null;
  private elapsedSec = 0;
  private lastTickMs = 0;

  // Animation de caméra
  private cameraAnim: {
    startMs: number;
    durationMs: number;
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
  } | null = null;

  // Picking clic vs drag
  private pointerDownPos: { x: number; y: number } | null = null;
  private readonly raycaster = new THREE.Raycaster();
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpSpherical = new THREE.Spherical();
  private readonly tmpColorFresh = new THREE.Color(0xffffff);
  private readonly tmpColorNibbled = new THREE.Color(0xcbd095);
  private readonly tmpColorReveal = new THREE.Color(0xe6b84c);

  private readonly handleContextLostEvent: (e: Event) => void;
  private readonly handleControlsStart: () => void;
  private readonly handlePointerDown: (e: PointerEvent) => void;
  private readonly handlePointerUp: (e: PointerEvent) => void;

  constructor(canvas: HTMLCanvasElement, callbacks: TerrariumEngineCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeee8da);
    this.fog = new THREE.FogExp2(0xe4ecde, 0.028);
    this.scene.fog = this.fog;

    this.envTexture = createGreenhouseEnvironment(this.renderer);
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.68;

    const width = Math.max(1, canvas.clientWidth || 720);
    const height = Math.max(1, canvas.clientHeight || 500);
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.08, 30);
    this.renderer.setSize(width, height, false);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = false;
    this.controls.minDistance = 0.95;
    this.controls.maxDistance = 4.9;
    this.controls.minPolarAngle = 0.12;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.9;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };

    this.handleControlsStart = () => {
      this.cameraAnim = null;
    };
    this.controls.addEventListener('start', this.handleControlsStart);

    // Éclairage naturel de serre / muséum
    const hemi = new THREE.HemisphereLight(0xfffef8, 0x8ea378, 0.84);
    this.scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.5);
    sunLight.position.set(2.4, 4.2, 2.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 0.8;
    sunLight.shadow.camera.far = 11;
    sunLight.shadow.camera.left = -1.9;
    sunLight.shadow.camera.right = 1.9;
    sunLight.shadow.camera.top = 1.9;
    sunLight.shadow.camera.bottom = -1.9;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.015;
    sunLight.shadow.radius = 3.5;
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xe5f4ea, 0.52);
    fillLight.position.set(-2.6, 2.0, -1.8);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xd4ebb3, 0.45);
    rimLight.position.set(0.2, 1.4, -2.5);
    this.scene.add(rimLight);

    this.scene.add(this.rootGroup);

    // Matériau foliaire de ronce partagé (réactif à la fraîcheur)
    const leafTex = createBrambleLeafTextures();
    this.brambleLeafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex.map,
      bumpMap: leafTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.0,
      sheen: 0.36,
      sheenColor: new THREE.Color(0x88b85a),
      sheenRoughness: 0.72,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
      emissive: new THREE.Color(0x1f3612),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    });

    // Courbes de tiges pour déplacement organique du mâle et du jeune
    this.maleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.2, -0.08),
      new THREE.Vector3(0.28, 0.68, -0.14),
      new THREE.Vector3(0.42, 1.14, -0.06),
      new THREE.Vector3(0.58, 1.44, 0.08),
    ]);
    this.nymphCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.16, 0.06),
      new THREE.Vector3(0.08, 0.46, 0.2),
      new THREE.Vector3(0.18, 0.76, 0.26),
      new THREE.Vector3(0.32, 0.96, 0.32),
    ]);

    this.buildVivariumEnclosure();
    this.buildSubstrateAndMoss();
    this.buildBrambleBranches();
    this.buildMistNozzle();

    // Particules de gouttelettes d'eau
    this.dropletPositions = new Float32Array(this.dropletCount * 3);
    for (let i = 0; i < this.dropletCount; i++) {
      this.droplets.push({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1 });
      this.dropletPositions[i * 3 + 1] = -10;
    }
    this.dropletGeometry = new THREE.BufferGeometry();
    this.dropletGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.dropletPositions, 3),
    );
    const dropletMat = new THREE.PointsMaterial({
      map: createDropletTexture(),
      size: 0.065,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: 0xeaf8ff,
    });
    this.dropletPoints = new THREE.Points(this.dropletGeometry, dropletMat);
    this.dropletPoints.frustumCulled = false;
    this.rootGroup.add(this.dropletPoints);

    this.rootGroup.add(this.dewdropGroup);
    this.dewdropGroup.visible = false;

    this.loader = new GLTFLoader();

    this.handleContextLostEvent = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };
    this.canvas.addEventListener('webglcontextlost', this.handleContextLostEvent);

    this.handlePointerDown = (e: PointerEvent) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    this.handlePointerUp = (e: PointerEvent) => {
      if (!this.pointerDownPos) return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      this.pointerDownPos = null;
      if (Math.hypot(dx, dy) > 7) return;
      this.pickAtClientPoint(e.clientX, e.clientY);
    };
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);

    this.applyCameraPresetImmediate('overview');
    this.startLoop();
  }

  private buildVivariumEnclosure(): void {
    const woodTex = createWoodTexture();
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.78,
      metalness: 0.04,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x523e2c,
      roughness: 0.82,
      metalness: 0.05,
    });

    // Ombre douce sous le terrarium
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.ShadowMaterial({ color: 0x263522, opacity: 0.18 }),
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.14;
    shadowFloor.receiveShadow = true;
    this.rootGroup.add(shadowFloor);

    // Socle en bois naturel
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.14, 1.68), woodMat);
    baseMesh.position.y = -0.07;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.rootGroup.add(baseMesh);

    // 4 montants d'angle fins en bois
    const postGeo = new THREE.BoxGeometry(0.055, 1.76, 0.055);
    const corners: [number, number][] = [
      [-1.12, -0.79],
      [1.12, -0.79],
      [-1.12, 0.79],
      [1.12, 0.79],
    ];
    for (const [cx, cz] of corners) {
      const post = new THREE.Mesh(postGeo, darkWoodMat);
      post.position.set(cx, 0.88, cz);
      post.castShadow = true;
      this.rootGroup.add(post);
    }

    // Cadre supérieur ajouré (accès libre par le dessus)
    const topBarLong = new THREE.BoxGeometry(2.3, 0.05, 0.055);
    const topBarShort = new THREE.BoxGeometry(0.055, 0.05, 1.64);
    for (const tz of [-0.79, 0.79]) {
      const bar = new THREE.Mesh(topBarLong, darkWoodMat);
      bar.position.set(0, 1.75, tz);
      this.rootGroup.add(bar);
    }
    for (const tx of [-1.12, 1.12]) {
      const bar = new THREE.Mesh(topBarShort, darkWoodMat);
      bar.position.set(tx, 1.75, 0);
      this.rootGroup.add(bar);
    }

    // 4 parois vitrées avec reflets subtils (FrontSide pour ne jamais voiler l'intérieur)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef7f2,
      transparent: true,
      opacity: 0.13,
      roughness: 0.06,
      metalness: 0.04,
      reflectivity: 0.88,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.7), glassMat);
    frontGlass.position.set(0, 0.87, 0.79);
    this.rootGroup.add(frontGlass);

    const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.7), glassMat);
    backGlass.position.set(0, 0.87, -0.79);
    backGlass.rotation.y = Math.PI;
    this.rootGroup.add(backGlass);

    const rightGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.7), glassMat);
    rightGlass.position.set(1.12, 0.87, 0);
    rightGlass.rotation.y = Math.PI / 2;
    this.rootGroup.add(rightGlass);

    const leftGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.7), glassMat);
    leftGlass.position.set(-1.12, 0.87, 0);
    leftGlass.rotation.y = -Math.PI / 2;
    this.rootGroup.add(leftGlass);
  }

  private buildSubstrateAndMoss(): void {
    const substrateGroup = new THREE.Group();
    const { map, bumpMap } = createSubstrateTextures();

    const groundGeo = new THREE.PlaneGeometry(2.16, 1.5, 28, 20);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const mound =
        0.045 +
        Math.sin(x * 2.4 + 0.6) * 0.022 +
        Math.cos(z * 3.1 - 0.4) * 0.018 +
        Math.sin((x + z) * 4.2) * 0.008;
      pos.setY(i, mound);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.024,
      roughness: 0.94,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    substrateGroup.add(groundMesh);

    // Bordure terre visible derrière la vitre basse
    const soilSlab = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.075, 1.49),
      new THREE.MeshStandardMaterial({ color: 0x433122, roughness: 0.96 }),
    );
    soilSlab.position.y = 0.032;
    substrateGroup.add(soilSlab);

    // Coussins de mousse 3D organiques
    const mossMat = new THREE.MeshPhysicalMaterial({
      color: 0x527a39,
      roughness: 0.92,
      sheen: 0.55,
      sheenColor: new THREE.Color(0x88b55d),
      sheenRoughness: 0.85,
    });
    const mossSpecs: [number, number, number, number, number][] = [
      [-0.64, 0.06, -0.32, 0.28, 0.07],
      [-0.32, 0.06, 0.36, 0.24, 0.06],
      [0.54, 0.06, 0.38, 0.26, 0.065],
      [0.68, 0.06, -0.28, 0.22, 0.06],
      [0.05, 0.06, -0.44, 0.25, 0.055],
    ];
    for (const [mx, my, mz, r, h] of mossSpecs) {
      const mMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), mossMat);
      mMesh.scale.set(1.15, h / r, 0.92);
      mMesh.position.set(mx, my, mz);
      mMesh.receiveShadow = true;
      substrateGroup.add(mMesh);
    }

    // Petits galets naturels & écorce décorative
    const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x877b6e, roughness: 0.84 });
    const pebbles: [number, number, number, number][] = [
      [0.34, 0.065, 0.42, 0.065],
      [-0.74, 0.065, 0.22, 0.055],
      [0.78, 0.06, 0.14, 0.05],
    ];
    for (const [px, py, pz, pr] of pebbles) {
      const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 1), pebbleMat);
      pebble.scale.set(1.3, 0.58, 0.95);
      pebble.position.set(px, py, pz);
      pebble.castShadow = true;
      pebble.receiveShadow = true;
      substrateGroup.add(pebble);
    }

    // Petit pot d'hydratation en terre cuite maintenant les rameaux frais
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9c6d4e, roughness: 0.78 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.22, 20), potMat);
    pot.position.set(0.02, 0.14, -0.05);
    pot.castShadow = true;
    pot.receiveShadow = true;
    substrateGroup.add(pot);

    tagEntitySubtree(substrateGroup, 'substrat');
    this.rootGroup.add(substrateGroup);
    this.clickableRoots.push(substrateGroup);

    const substratAnchor = new THREE.Object3D();
    substratAnchor.position.set(0.42, 0.12, 0.4);
    this.rootGroup.add(substratAnchor);
    this.entityAnchors.set('substrat', substratAnchor);
  }

  private buildBrambleBranches(): void {
    const brambleGroup = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x526138,
      roughness: 0.82,
      metalness: 0.02,
    });
    const thornMat = new THREE.MeshStandardMaterial({ color: 0x6f4f38, roughness: 0.8 });
    const leafGeo = createSerratedLeafGeometry();

    // 4 tiges arquées de ronce (Rubus)
    const curves: THREE.CatmullRomCurve3[] = [
      // Tige principale gauche (accueille la femelle)
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 0.18, -0.04),
        new THREE.Vector3(-0.22, 0.62, 0.08),
        new THREE.Vector3(-0.46, 0.96, 0.16),
        new THREE.Vector3(-0.74, 1.24, 0.06),
      ]),
      // Tige haute droite (accueille le mâle)
      this.maleCurve,
      // Pousse basse centrale (accueille le jeune)
      this.nymphCurve,
      // Tige arrière équilibrant la profondeur 360°
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.18, -0.08),
        new THREE.Vector3(-0.18, 0.58, -0.32),
        new THREE.Vector3(0.08, 1.06, -0.42),
        new THREE.Vector3(0.32, 1.38, -0.34),
      ]),
    ];

    const dewMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaf8ff,
      transparent: true,
      opacity: 0.78,
      roughness: 0.05,
      clearcoat: 1.0,
    });
    const dewGeo = new THREE.SphereGeometry(0.012, 8, 8);

    curves.forEach((curve, curveIdx) => {
      const tubeGeo = new THREE.TubeGeometry(curve, 24, curveIdx === 2 ? 0.015 : 0.02, 8, false);
      const stemMesh = new THREE.Mesh(tubeGeo, stemMat);
      stemMesh.castShadow = true;
      stemMesh.receiveShadow = true;
      brambleGroup.add(stemMesh);

      // Petites épines typiques de la ronce
      for (let k = 1; k <= 5; k++) {
        const t = k * 0.17;
        const p = curve.getPointAt(t);
        const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.022, 5), thornMat);
        thorn.position.copy(p);
        thorn.rotation.set(k * 1.1, curveIdx * 1.4, (k % 2 === 0 ? 1 : -1) * 1.2);
        brambleGroup.add(thorn);
      }

      // Feuilles composées de ronce (triplets ou paires alternées)
      const leafStops = curveIdx === 2 ? [0.34, 0.56, 0.76, 0.94] : [0.28, 0.46, 0.64, 0.8, 0.95];
      leafStops.forEach((t, idx) => {
        const pt = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t);
        const sideSign = idx % 2 === 0 ? 1 : -1;

        const leafCountAtNode = idx >= 2 ? 2 : 1;
        for (let sub = 0; sub < leafCountAtNode; sub++) {
          const leaf = new THREE.Mesh(leafGeo, this.brambleLeafMat);
          const scale = (0.76 + ((idx + curveIdx + sub) % 3) * 0.16) * (curveIdx === 2 ? 0.82 : 1.0);
          leaf.scale.setScalar(scale);
          leaf.position.copy(pt);
          leaf.rotation.set(
            0.78 + (sub * 0.25 - 0.12),
            Math.atan2(tangent.x, tangent.z) + sideSign * (0.9 + sub * 0.65),
            sideSign * (0.28 + sub * 0.15),
          );
          leaf.castShadow = true;
          leaf.receiveShadow = true;
          leaf.userData.baseRotZ = leaf.rotation.z;
          leaf.userData.phase = curveIdx * 1.7 + idx * 0.9 + sub * 0.6;
          brambleGroup.add(leaf);
          this.brambleLeaves.push(leaf);

          // Petite gouttelette de rosée (visible après brumisation)
          if ((idx + sub) % 2 === 0) {
            const dew = new THREE.Mesh(dewGeo, dewMat);
            dew.position.copy(pt).add(new THREE.Vector3(sideSign * 0.07, 0.05, 0.03));
            this.dewdropGroup.add(dew);
          }
        }
      });
    });

    tagEntitySubtree(brambleGroup, 'ronce');
    this.rootGroup.add(brambleGroup);
    this.clickableRoots.push(brambleGroup);

    const ronceAnchor = new THREE.Object3D();
    ronceAnchor.position.set(-0.56, 1.14, 0.08);
    this.rootGroup.add(ronceAnchor);
    this.entityAnchors.set('ronce', ronceAnchor);
  }

  private buildMistNozzle(): void {
    const nozzleGroup = new THREE.Group();
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0x9b865c,
      roughness: 0.35,
      metalness: 0.65,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.11, 12), brassMat);
    nozzleGroup.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.035, 10), brassMat);
    tip.position.y = -0.07;
    tip.rotation.x = Math.PI;
    nozzleGroup.add(tip);

    nozzleGroup.position.set(0.95, 1.62, 0.56);
    nozzleGroup.rotation.set(0.45, 0, -0.78);
    this.rootGroup.add(nozzleGroup);
  }

  private createRevealRing(radius: number): THREE.Mesh {
    const ringGeo = new THREE.TorusGeometry(radius, 0.011, 12, 42);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4c44e,
      transparent: true,
      opacity: 0.85,
      depthTest: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.visible = false;
    ring.renderOrder = 20;
    return ring;
  }

  private upgradeGlbMaterials(
    root: THREE.Object3D,
    foliage: boolean,
  ): { mat: THREE.MeshPhysicalMaterial; baseEmissive: THREE.Color; baseIntensity: number }[] {
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const tracked: {
      mat: THREE.MeshPhysicalMaterial;
      baseEmissive: THREE.Color;
      baseIntensity: number;
    }[] = [];

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const upgrade = (src: THREE.Material): THREE.Material => {
        if (!(src instanceof THREE.MeshStandardMaterial)) return src;
        let mat: THREE.MeshPhysicalMaterial;
        if (src instanceof THREE.MeshPhysicalMaterial) {
          mat = src;
        } else {
          mat = new THREE.MeshPhysicalMaterial();
          THREE.MeshStandardMaterial.prototype.copy.call(mat, src);
          src.dispose();
        }
        for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.aoMap]) {
          if (tex) {
            tex.anisotropy = maxAniso;
            tex.needsUpdate = true;
          }
        }
        if (foliage) {
          mat.envMapIntensity = 0.65;
          mat.sheen = 0.36;
          mat.sheenColor = new THREE.Color(0x80aa4d);
          mat.sheenRoughness = 0.7;
          mat.clearcoat = 0.06;
          if (!mat.roughnessMap) mat.roughness = Math.max(mat.roughness, 0.6);
          if (mat.map) {
            mat.emissiveMap = mat.map;
            mat.emissive = new THREE.Color(0x284315);
            mat.emissiveIntensity = 0.1;
          }
        } else {
          mat.envMapIntensity = 0.5;
          mat.sheen = 0.2;
          mat.sheenColor = new THREE.Color(0x5c3a20);
          if (!mat.roughnessMap) mat.roughness = Math.max(mat.roughness, 0.72);
        }
        mat.needsUpdate = true;
        tracked.push({
          mat,
          baseEmissive: mat.emissive.clone(),
          baseIntensity: mat.emissiveIntensity,
        });
        return mat;
      };

      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map(upgrade);
      } else if (obj.material) {
        obj.material = upgrade(obj.material);
      }
    });

    return tracked;
  }

  private normalizeGlbToLength(root: THREE.Object3D, targetLength: number): void {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
    const s = targetLength / maxDim;
    root.scale.multiplyScalar(s);
    root.position.set(-center.x * s, -center.y * s, -center.z * s);
  }

  public async loadModels(urls: TerrariumModelUrls): Promise<void> {
    try {
      const [femelleGltf, maleGltf, jeuneGltf, oeufGltf] = await Promise.all([
        this.loader.loadAsync(urls.femelle),
        this.loader.loadAsync(urls.male),
        this.loader.loadAsync(urls.jeune),
        this.loader.loadAsync(urls.oeuf),
      ]);

      if (this.disposed) {
        disposeObjectSubtree(femelleGltf.scene);
        disposeObjectSubtree(maleGltf.scene);
        disposeObjectSubtree(jeuneGltf.scene);
        disposeObjectSubtree(oeufGltf.scene);
        return;
      }

      // 1. Femelle adulte (camouflée sur la branche gauche)
      const femelleGroup = new THREE.Group();
      const femelleRoot = femelleGltf.scene;
      this.normalizeGlbToLength(femelleRoot, 0.44);
      const femelleMats = this.upgradeGlbMaterials(femelleRoot, true);
      femelleGroup.add(femelleRoot);
      femelleGroup.position.set(-0.34, 0.86, 0.14);
      femelleGroup.rotation.set(0.62, 0.55, -0.35);
      const femelleRing = this.createRevealRing(0.24);
      femelleGroup.add(femelleRing);
      tagEntitySubtree(femelleGroup, 'femelle');
      this.rootGroup.add(femelleGroup);
      this.clickableRoots.push(femelleGroup);
      this.insectGroups.set('femelle', femelleGroup);
      this.insectMaterials.set('femelle', femelleMats);
      this.revealRings.set('femelle', femelleRing);
      this.entityAnchors.set('femelle', femelleGroup);

      // 2. Mâle adulte ailé (sur la haute tige droite)
      const maleGroup = new THREE.Group();
      const maleRoot = maleGltf.scene;
      this.normalizeGlbToLength(maleRoot, 0.36);
      const maleMats = this.upgradeGlbMaterials(maleRoot, true);
      maleGroup.add(maleRoot);
      maleGroup.position.copy(this.maleCurve.getPointAt(0.66));
      maleGroup.rotation.set(0.48, -0.72, 0.25);
      const maleRing = this.createRevealRing(0.2);
      maleGroup.add(maleRing);
      tagEntitySubtree(maleGroup, 'male');
      this.rootGroup.add(maleGroup);
      this.clickableRoots.push(maleGroup);
      this.insectGroups.set('male', maleGroup);
      this.insectMaterials.set('male', maleMats);
      this.revealRings.set('male', maleRing);
      this.entityAnchors.set('male', maleGroup);

      // 3. Jeune phasme / nymphe (sur la pousse tendre centrale)
      const jeuneGroup = new THREE.Group();
      const jeuneRoot = jeuneGltf.scene;
      this.normalizeGlbToLength(jeuneRoot, 0.24);
      const jeuneMats = this.upgradeGlbMaterials(jeuneRoot, true);
      jeuneGroup.add(jeuneRoot);
      jeuneGroup.position.copy(this.nymphCurve.getPointAt(0.45));
      jeuneGroup.rotation.set(0.55, 0.28, 0.18);
      const jeuneRing = this.createRevealRing(0.15);
      jeuneGroup.add(jeuneRing);
      tagEntitySubtree(jeuneGroup, 'jeune');
      this.rootGroup.add(jeuneGroup);
      this.clickableRoots.push(jeuneGroup);
      this.insectGroups.set('jeune', jeuneGroup);
      this.insectMaterials.set('jeune', jeuneMats);
      this.revealRings.set('jeune', jeuneRing);
      this.entityAnchors.set('jeune', jeuneGroup);

      // 4. Œufs sur le substrat coco/mousse (grappe de 3 œufs + 1 œuf pondu en phase ponte)
      const oeufGroup = new THREE.Group();
      oeufGroup.position.set(-0.32, 0.1, 0.36);
      const oeufRoot = oeufGltf.scene;
      this.normalizeGlbToLength(oeufRoot, 0.11);
      const oeufMats = this.upgradeGlbMaterials(oeufRoot, false);

      const eggOffsets: [number, number, number, number][] = [
        [0, 0.015, 0, 0.2],
        [0.11, 0.008, 0.07, 1.4],
        [-0.09, 0.012, 0.08, -0.9],
      ];
      eggOffsets.forEach(([ex, ey, ez, rotY], i) => {
        const eggInstance = i === 0 ? oeufRoot : oeufRoot.clone(true);
        eggInstance.position.set(ex, ey, ez);
        eggInstance.rotation.set(0.45 + i * 0.2, rotY, 0.3);
        oeufGroup.add(eggInstance);
      });

      // 4e œuf qui apparaît lors de la ponte
      const extraEgg = oeufRoot.clone(true);
      extraEgg.position.set(0.03, 0.015, -0.09);
      extraEgg.rotation.set(0.35, 0.8, 0.2);
      extraEgg.visible = this.lifecyclePhase === 'ponte';
      oeufGroup.add(extraEgg);
      this.extraLaidEggGroup = extraEgg;

      const oeufRing = this.createRevealRing(0.18);
      oeufRing.position.y = 0.05;
      oeufGroup.add(oeufRing);
      tagEntitySubtree(oeufGroup, 'oeuf');
      this.rootGroup.add(oeufGroup);
      this.clickableRoots.push(oeufGroup);
      this.insectGroups.set('oeuf', oeufGroup);
      this.insectMaterials.set('oeuf', oeufMats);
      this.revealRings.set('oeuf', oeufRing);
      this.entityAnchors.set('oeuf', oeufGroup);

      // Petite capsule d'œuf qui tombe doucement de la femelle lors de la phase de ponte
      const fallingEgg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.018, 0.028, 6, 10),
        new THREE.MeshStandardMaterial({ color: 0x6b4c32, roughness: 0.75 }),
      );
      fallingEgg.visible = false;
      this.rootGroup.add(fallingEgg);
      this.fallingEggMesh = fallingEgg;

      this.modelsLoaded = true;
      this.applyRevealVisuals(0);
      this.applyLifecycleVisuals();
      this.renderOnce();
    } catch (err) {
      if (!this.disposed) {
        this.callbacks.onError?.(
          err instanceof Error ? err.message : 'Erreur de chargement des modèles 3D du terrarium',
        );
      }
    }
  }

  public setRevealMode(enabled: boolean): void {
    this.revealMode = enabled;
    this.applyRevealVisuals(this.elapsedSec);
  }

  public setEcoState(state: {
    humidity: number;
    foliageFreshness: number;
    temperature: number;
    lifecyclePhase: TerrariumEngineLifecyclePhase;
  }): void {
    this.humidity = state.humidity;
    this.foliageFreshness = state.foliageFreshness;
    this.temperature = state.temperature;
    const phaseChanged = this.lifecyclePhase !== state.lifecyclePhase;
    this.lifecyclePhase = state.lifecyclePhase;

    // Fraîcheur des feuilles de ronce (vert tendre frais → légèrement pâli/grignoté)
    const freshT = THREE.MathUtils.clamp((this.foliageFreshness - 35) / 65, 0, 1);
    this.brambleLeafMat.color.copy(this.tmpColorNibbled).lerp(this.tmpColorFresh, freshT);

    // Brume d'humidité douce
    const humFactor = THREE.MathUtils.clamp((this.humidity - 45) / 55, 0, 1);
    this.fog.density = 0.016 + humFactor * 0.024 + (this.mistTimer > 0 ? 0.018 : 0);
    this.dewdropGroup.visible = this.humidity >= 72 || this.mistTimer > 0;

    if (phaseChanged) {
      this.applyLifecycleVisuals();
    }
  }

  public triggerMist(): void {
    this.mistTimer = 2.8;
    this.dewdropGroup.visible = true;
    for (let i = 0; i < this.dropletCount; i++) {
      const d = this.droplets[i]!;
      const spreadX = (Math.random() - 0.5) * 0.65;
      const spreadY = (Math.random() - 0.5) * 0.45;
      const spreadZ = (Math.random() - 0.5) * 0.65;
      d.x = 0.92 + (Math.random() - 0.5) * 0.05;
      d.y = 1.56 + (Math.random() - 0.5) * 0.05;
      d.z = 0.54 + (Math.random() - 0.5) * 0.05;
      d.vx = -0.82 + spreadX;
      d.vy = -0.25 + spreadY;
      d.vz = -0.45 + spreadZ;
      d.maxLife = 0.9 + Math.random() * 1.4;
      d.life = Math.random() * d.maxLife;
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    this.controls.enableDamping = !reduced;
  }

  public setCameraPreset(preset: TerrariumEngineCameraPreset, instant = false): void {
    const def = CAMERA_PRESETS[preset];
    if (!def) return;

    const aspect = Math.max(0.55, this.camera.aspect || 1);
    const portraitScale = aspect < 1 ? Math.min(1.55, 1.08 / aspect) : 1;
    const toTarget = new THREE.Vector3(...def.target);
    const offset = new THREE.Vector3(...def.position).sub(toTarget).multiplyScalar(portraitScale);
    const toPos = toTarget.clone().add(offset);

    if (instant || this.reducedMotion) {
      this.cameraAnim = null;
      this.camera.position.copy(toPos);
      this.controls.target.copy(toTarget);
      this.controls.update();
      this.emitEntityProjections();
      return;
    }

    this.cameraAnim = {
      startMs: performance.now(),
      durationMs: 480,
      fromPos: this.camera.position.clone(),
      toPos,
      fromTarget: this.controls.target.clone(),
      toTarget,
    };
  }

  public zoomBy(factor: number): void {
    this.cameraAnim = null;
    const offset = this.tmpVec.copy(this.camera.position).sub(this.controls.target);
    this.tmpSpherical.setFromVector3(offset);
    this.tmpSpherical.radius = THREE.MathUtils.clamp(
      this.tmpSpherical.radius * factor,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    offset.setFromSpherical(this.tmpSpherical);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
    this.emitEntityProjections();
  }

  public orbitBy(deltaAzimuth: number, deltaPolar: number): void {
    this.cameraAnim = null;
    const offset = this.tmpVec.copy(this.camera.position).sub(this.controls.target);
    this.tmpSpherical.setFromVector3(offset);
    this.tmpSpherical.theta += deltaAzimuth;
    this.tmpSpherical.phi = THREE.MathUtils.clamp(
      this.tmpSpherical.phi + deltaPolar,
      this.controls.minPolarAngle,
      this.controls.maxPolarAngle,
    );
    offset.setFromSpherical(this.tmpSpherical);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
    this.emitEntityProjections();
  }

  public resize(width: number, height: number): void {
    if (this.disposed) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.emitEntityProjections();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLostEvent);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.removeEventListener('start', this.handleControlsStart);
    this.controls.dispose();
    disposeObjectSubtree(this.rootGroup);
    this.envTexture.dispose();
    this.renderer.dispose();
  }

  private applyCameraPresetImmediate(preset: TerrariumEngineCameraPreset): void {
    this.setCameraPreset(preset, true);
  }

  private applyLifecycleVisuals(): void {
    const jeune = this.insectGroups.get('jeune');
    if (jeune) {
      const s =
        this.lifecyclePhase === 'eclosion'
          ? 0.84
          : this.lifecyclePhase === 'mue'
            ? 1.08
            : 1.0;
      jeune.scale.setScalar(s);
    }
    if (this.extraLaidEggGroup) {
      this.extraLaidEggGroup.visible =
        this.lifecyclePhase === 'ponte' || this.lifecyclePhase === 'eclosion';
    }
    if (this.lifecyclePhase === 'ponte' && !this.reducedMotion) {
      this.fallingEggProgress = 0;
    } else {
      this.fallingEggProgress = -1;
      if (this.fallingEggMesh) this.fallingEggMesh.visible = false;
    }
  }

  private applyRevealVisuals(t: number): void {
    const pulse = this.reducedMotion ? 0.36 : 0.3 + Math.sin(t * 3.4) * 0.14;
    for (const [id, ring] of this.revealRings) {
      ring.visible = this.revealMode;
      if (this.revealMode) {
        const s = 1 + (this.reducedMotion ? 0 : Math.sin(t * 3.2) * 0.08);
        ring.scale.setScalar(s);
      }
      const mats = this.insectMaterials.get(id);
      if (mats) {
        for (const entry of mats) {
          if (this.revealMode) {
            entry.mat.emissive.copy(this.tmpColorReveal);
            entry.mat.emissiveIntensity = pulse;
          } else {
            entry.mat.emissive.copy(entry.baseEmissive);
            entry.mat.emissiveIntensity = entry.baseIntensity;
          }
        }
      }
    }
  }

  private pickAtClientPoint(clientX: number, clientY: number): void {
    if (!this.callbacks.onSelectEntity) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);

    const hits = this.raycaster.intersectObjects(this.clickableRoots, true);
    if (hits.length === 0) return;

    // Priorise un insecte si le rayon traverse à la fois une feuille et un phasme proche
    let chosen: TerrariumEngineEntityId | null = null;
    for (const hit of hits) {
      const entityId = hit.object.userData.entityId as TerrariumEngineEntityId | undefined;
      if (!entityId) continue;
      if (
        entityId === 'femelle' ||
        entityId === 'male' ||
        entityId === 'jeune' ||
        entityId === 'oeuf'
      ) {
        chosen = entityId;
        break;
      }
      if (!chosen) {
        chosen = entityId;
      }
    }

    if (chosen) {
      this.callbacks.onSelectEntity(chosen);
    }
  }

  private updateOrganicAnimations(deltaSec: number): void {
    const t = this.elapsedSec;
    const warmthFactor = THREE.MathUtils.clamp((this.temperature - 18) / 10, 0.55, 1.25);

    if (!this.reducedMotion) {
      // Balancement doux des feuilles de ronce
      for (const leaf of this.brambleLeaves) {
        const baseZ = (leaf.userData.baseRotZ as number | undefined) ?? 0;
        const phase = (leaf.userData.phase as number | undefined) ?? 0;
        leaf.rotation.z = baseZ + Math.sin(t * 1.15 + phase) * 0.035;
      }

      // 1. Femelle : balancement mimétique de feuille au vent + petit grignotage périodique
      const femelle = this.insectGroups.get('femelle');
      if (femelle) {
        const sway = Math.sin(t * 1.45 * warmthFactor) * 0.095 + Math.sin(t * 2.9) * 0.025;
        const nibble = Math.max(0, Math.sin(t * 0.55)) * 0.055;
        femelle.rotation.set(0.62 + nibble, 0.55 + sway * 0.5, -0.35 + sway);
      }

      // 2. Mâle : déplacement lent sur la tige droite + balancement mimétique
      const male = this.insectGroups.get('male');
      if (male) {
        const curveT = 0.62 + Math.sin(t * 0.18 * warmthFactor) * 0.14;
        male.position.copy(this.maleCurve.getPointAt(curveT));
        const sway = Math.sin(t * 1.65 + 1.2) * 0.085;
        male.rotation.set(0.48, -0.72 + sway * 0.4, 0.25 + sway);
      }

      // 3. Jeune nymphe : grimpe doucement sur la pousse tendre centrale
      const jeune = this.insectGroups.get('jeune');
      if (jeune) {
        const curveT = 0.45 + Math.sin(t * 0.24 * warmthFactor + 0.8) * 0.18;
        jeune.position.copy(this.nymphCurve.getPointAt(curveT));
        const sway = Math.sin(t * 1.9 + 2.1) * 0.075;
        jeune.rotation.set(0.55, 0.28 + sway * 0.5, 0.18 + sway);
      }

      // 4. Ponte au sol animée pendant la phase `ponte`
      if (this.fallingEggMesh && this.fallingEggProgress >= 0) {
        this.fallingEggProgress += deltaSec * 0.55;
        if (this.fallingEggProgress <= 1) {
          this.fallingEggMesh.visible = true;
          const p = this.fallingEggProgress;
          this.fallingEggMesh.position.set(
            THREE.MathUtils.lerp(-0.34, -0.29, p),
            THREE.MathUtils.lerp(0.82, 0.12, p * p),
            THREE.MathUtils.lerp(0.14, 0.27, p),
          );
          this.fallingEggMesh.rotation.x += deltaSec * 4;
        } else if (this.fallingEggProgress > 2.6) {
          this.fallingEggProgress = 0;
        } else {
          this.fallingEggMesh.visible = false;
        }
      }
    }

    // Surbrillance douce en mode Révélation
    if (this.revealMode) {
      this.applyRevealVisuals(t);
    }

    // Gouttelettes de brumisation
    if (this.mistTimer > 0) {
      this.mistTimer = Math.max(0, this.mistTimer - deltaSec);
      const posAttr = this.dropletGeometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.dropletCount; i++) {
        const d = this.droplets[i]!;
        d.life += deltaSec;
        if (d.life >= d.maxLife) {
          if (this.mistTimer > 0.45) {
            d.x = 0.92;
            d.y = 1.56;
            d.z = 0.54;
            d.vx = -0.82 + (Math.random() - 0.5) * 0.65;
            d.vy = -0.22 + (Math.random() - 0.5) * 0.4;
            d.vz = -0.45 + (Math.random() - 0.5) * 0.65;
            d.life = 0;
          } else {
            d.y = -10;
          }
        } else if (d.y > 0.08) {
          d.vy -= 0.72 * deltaSec;
          d.vx *= 1 - 0.35 * deltaSec;
          d.vz *= 1 - 0.35 * deltaSec;
          d.x += d.vx * deltaSec;
          d.y += d.vy * deltaSec;
          d.z += d.vz * deltaSec;
        }
        posAttr.setXYZ(i, d.x, d.y, d.z);
      }
      posAttr.needsUpdate = true;

      if (this.mistTimer === 0) {
        for (let i = 0; i < this.dropletCount; i++) {
          posAttr.setXYZ(i, 0, -10, 0);
        }
        posAttr.needsUpdate = true;
      }
    }
  }

  private startLoop(): void {
    this.lastTickMs = performance.now();
    const tick = (now: number) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);

      const deltaSec = Math.min(0.08, Math.max(0.001, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;
      this.elapsedSec += deltaSec;

      if (this.cameraAnim) {
        const elapsed = now - this.cameraAnim.startMs;
        const t = Math.min(1, elapsed / this.cameraAnim.durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        this.camera.position.lerpVectors(this.cameraAnim.fromPos, this.cameraAnim.toPos, eased);
        this.controls.target.lerpVectors(
          this.cameraAnim.fromTarget,
          this.cameraAnim.toTarget,
          eased,
        );
        this.controls.update();
        if (t >= 1) {
          this.cameraAnim = null;
        }
      } else {
        this.controls.update(deltaSec);
      }

      this.updateOrganicAnimations(deltaSec);
      this.renderOnce();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderOnce(): void {
    this.renderer.render(this.scene, this.camera);
    this.emitEntityProjections();

    if (this.modelsLoaded && !this.readyReported) {
      this.framesAfterLoad += 1;
      if (this.framesAfterLoad >= 2) {
        this.readyReported = true;
        this.callbacks.onReady?.();
      }
    }
  }

  private emitEntityProjections(): void {
    if (!this.callbacks.onProjectEntities || this.entityAnchors.size === 0) return;

    const width = this.canvas.clientWidth || this.renderer.domElement.width;
    const height = this.canvas.clientHeight || this.renderer.domElement.height;
    if (width <= 0 || height <= 0) return;

    const projected: ProjectedTerrariumEntity[] = [];
    for (const [id, anchor] of this.entityAnchors) {
      anchor.getWorldPosition(this.tmpVec);
      this.tmpVec.project(this.camera);
      const visible =
        this.tmpVec.z >= -1 &&
        this.tmpVec.z <= 1 &&
        this.tmpVec.x >= -1.04 &&
        this.tmpVec.x <= 1.04 &&
        this.tmpVec.y >= -1.04 &&
        this.tmpVec.y <= 1.04;
      projected.push({
        id,
        x: (this.tmpVec.x * 0.5 + 0.5) * width,
        y: (-this.tmpVec.y * 0.5 + 0.5) * height,
        visible,
      });
    }

    this.callbacks.onProjectEntities(projected);
  }
}
