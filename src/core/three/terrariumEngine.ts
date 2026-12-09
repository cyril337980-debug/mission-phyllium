import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
  /** Position horizontale en pourcentage [0..100] pour déporter l'étiquette à gauche (> 55 %) ou à droite. */
  xPct: number;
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
  overview: { position: [2.28, 1.68, 2.74], target: [0, 0.72, 0] },
  branch: { position: [-0.28, 1.12, 1.4], target: [-0.14, 0.84, 0.08] },
  top: { position: [0.05, 3.08, 0.7], target: [0, 0.65, 0] },
  femelle: { position: [-0.72, 1.14, 1.04], target: [-0.34, 0.86, 0.14] },
  male: { position: [0.88, 1.52, 0.94], target: [0.42, 1.24, -0.06] },
  jeune: { position: [0.46, 0.84, 1.04], target: [0.12, 0.58, 0.22] },
  oeuf: { position: [-0.1, 0.62, 1.12], target: [-0.32, 0.12, 0.36] },
};

/** Dimensions intérieures / cadre du vivarium */
const VIVARIUM_HALF_W = 1.12;
const VIVARIUM_HALF_D = 0.79;
const VIVARIUM_H = 1.76;

function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

function getOptimalPixelRatio(): number {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.min(dpr, isMobileViewport() ? 1.5 : 2);
}

function createRoomIBL(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
  roomEnv.dispose();
  pmrem.dispose();
  return envTex;
}

/** Génère une normalMap tangente RGB à partir d'un champ de hauteur 2D [0..255]. */
function createNormalMapFromHeight(
  heightData: Float32Array,
  size: number,
  strength: number,
): THREE.DataTexture {
  const rgba = new Uint8Array(size * size * 4);
  const idx = (x: number, y: number) => ((y + size) % size) * size + ((x + size) % size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = heightData[idx(x - 1, y)]!;
      const hR = heightData[idx(x + 1, y)]!;
      const hD = heightData[idx(x, y - 1)]!;
      const hU = heightData[idx(x, y + 1)]!;
      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const out = (y * size + x) * 4;
      rgba[out] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      rgba[out + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      rgba[out + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      rgba[out + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(rgba, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Plateau en bois naturel chaleureux (grain de chêne + rugosité douce). */
function createNaturalWoodTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d');

  if (ctx && rctx) {
    ctx.fillStyle = '#9a7a56';
    ctx.fillRect(0, 0, size, size);
    rctx.fillStyle = '#b4b4b4';
    rctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const grain = Math.sin(y * 0.085) * 11 + Math.cos(y * 0.23) * 5;
      const s = Math.round(grain);
      ctx.fillStyle = `rgb(${152 + s}, ${120 + Math.round(s * 0.8)}, ${85 + Math.round(s * 0.6)})`;
      ctx.fillRect(0, y, size, 2);

      const rv = Math.max(120, Math.min(230, 178 + Math.round(grain * 1.4)));
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(0, y, size, 2);
    }

    ctx.strokeStyle = 'rgba(72, 48, 28, 0.2)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 48; i++) {
      const y = (i * 10.7) % size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.33, y + Math.sin(i) * 6, size * 0.66, y - Math.cos(i) * 6, size, y);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

/** Grille d'aération fine en maille métallique pour le dessus du vivarium. */
function createTopMeshTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(42, 46, 44, 0.72)';
    ctx.lineWidth = 2.2;
    const step = 16;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    // Reflet métallique fin sur les croisements
    ctx.fillStyle = 'rgba(180, 190, 186, 0.35)';
    for (let y = 0; y <= size; y += step) {
      for (let x = 0; x <= size; x += step) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 6);
  return tex;
}

/** Substrat forestier organique 512×512 : albedo + normalMap + roughnessMap. */
function createOrganicSubstrateTextures(): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cctx = cCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d');

  const heights = new Float32Array(size * size);

  if (cctx && rctx) {
    cctx.fillStyle = '#463322';
    cctx.fillRect(0, 0, size, size);
    rctx.fillStyle = '#dedede'; // rugosité élevée (~0.87)
    rctx.fillRect(0, 0, size, size);

    let seed = 8191;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Grains d'humus, fibres de coco et radicelles
    for (let i = 0; i < 4200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = 1.2 + rand() * 5.2;
      const ry = 0.9 + rand() * 3.2;
      const rot = rand() * Math.PI;
      const tone = rand();
      if (tone < 0.42) {
        cctx.fillStyle = 'rgba(52, 35, 22, 0.78)';
        rctx.fillStyle = 'rgba(195, 195, 195, 0.6)'; // humus légèrement humide
      } else if (tone < 0.76) {
        cctx.fillStyle = 'rgba(88, 63, 41, 0.62)';
        rctx.fillStyle = 'rgba(235, 235, 235, 0.65)';
      } else {
        cctx.fillStyle = 'rgba(116, 86, 58, 0.48)';
        rctx.fillStyle = 'rgba(245, 245, 245, 0.55)';
      }
      cctx.beginPath();
      cctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      cctx.fill();

      rctx.beginPath();
      rctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      rctx.fill();

      const ix = Math.floor(x) % size;
      const iy = Math.floor(y) % size;
      heights[iy * size + ix] = Math.min(1, heights[iy * size + ix]! + 0.35 + rand() * 0.55);
    }

    // Plaques de mousse forestière veloutée
    const mossPatches: [number, number, number][] = [
      [115, 130, 88],
      [388, 125, 76],
      [256, 336, 102],
      [414, 392, 78],
      [126, 394, 72],
    ];
    for (const [mx, my, mr] of mossPatches) {
      const grad = cctx.createRadialGradient(mx, my, 8, mx, my, mr);
      grad.addColorStop(0, 'rgba(60, 96, 42, 0.92)');
      grad.addColorStop(0.58, 'rgba(75, 112, 49, 0.68)');
      grad.addColorStop(1, 'rgba(70, 51, 34, 0)');
      cctx.fillStyle = grad;
      cctx.beginPath();
      cctx.arc(mx, my, mr, 0, Math.PI * 2);
      cctx.fill();

      const rGrad = rctx.createRadialGradient(mx, my, 8, mx, my, mr);
      rGrad.addColorStop(0, 'rgba(248, 248, 248, 0.85)');
      rGrad.addColorStop(1, 'rgba(220, 220, 220, 0)');
      rctx.fillStyle = rGrad;
      rctx.beginPath();
      rctx.arc(mx, my, mr, 0, Math.PI * 2);
      rctx.fill();
    }

    // Petit lissage du champ de hauteur pour des normales naturelles
    const smoothed = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let acc = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = (x + dx + size) % size;
            const ny = (y + dy + size) % size;
            acc += heights[ny * size + nx]!;
          }
        }
        smoothed[y * size + x] = acc / 9;
      }
    }
    heights.set(smoothed);
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = createNormalMapFromHeight(heights, size, 2.4);

  return { map, normalMap, roughnessMap };
}

/** Terre cuite poreuse procédurale pour le pot d'hydratation. */
function createTerracottaTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d');

  if (ctx && rctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#ba714c');
    grad.addColorStop(0.65, '#a85f3e');
    grad.addColorStop(1, '#8c4c30'); // base légèrement plus humide
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    rctx.fillStyle = '#e0e0e0';
    rctx.fillRect(0, 0, size, size);

    let seed = 3137;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Micro-pores minéraux et légères traces calcaires naturelles
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 2.2;
      ctx.fillStyle =
        rand() < 0.65 ? 'rgba(92, 46, 26, 0.24)' : 'rgba(218, 178, 146, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const rv = Math.round(195 + rand() * 55);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  return { map, roughnessMap };
}

/** Feuilles de ronce 512×512 : albedo nervuré + normalMap + roughnessMap. */
function createBrambleLeafTextures(): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hctx = hCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d');

  if (ctx && hctx && rctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#5a8f3b');
    grad.addColorStop(0.5, '#44722b');
    grad.addColorStop(1, '#345a21');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, size, size);

    rctx.fillStyle = '#9e9e9e'; // limbe légèrement satiné naturel
    rctx.fillRect(0, 0, size, size);

    // Nervure centrale
    ctx.strokeStyle = 'rgba(142, 184, 94, 0.88)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size);
    ctx.lineTo(size * 0.5, 16);
    ctx.stroke();

    hctx.strokeStyle = '#e8e8e8';
    hctx.lineWidth = 9;
    hctx.beginPath();
    hctx.moveTo(size * 0.5, size);
    hctx.lineTo(size * 0.5, 16);
    hctx.stroke();

    // Nervures secondaires pennées
    for (let i = 1; i <= 8; i++) {
      const y = size * (0.91 - i * 0.1);
      const spread = size * (0.44 - Math.abs(i - 4) * 0.045);
      for (const side of [-1, 1]) {
        ctx.strokeStyle = 'rgba(130, 174, 86, 0.62)';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(size * 0.5, y);
        ctx.quadraticCurveTo(
          size * 0.5 + side * spread * 0.5,
          y - 16,
          size * 0.5 + side * spread,
          y - 44,
        );
        ctx.stroke();

        hctx.strokeStyle = '#c8c8c8';
        hctx.lineWidth = 4.2;
        hctx.beginPath();
        hctx.moveTo(size * 0.5, y);
        hctx.quadraticCurveTo(
          size * 0.5 + side * spread * 0.5,
          y - 16,
          size * 0.5 + side * spread,
          y - 44,
        );
        hctx.stroke();

        rctx.strokeStyle = '#c6c6c6';
        rctx.lineWidth = 4;
        rctx.beginPath();
        rctx.moveTo(size * 0.5, y);
        rctx.quadraticCurveTo(
          size * 0.5 + side * spread * 0.5,
          y - 16,
          size * 0.5 + side * spread,
          y - 44,
        );
        rctx.stroke();
      }
    }

    // Petites taches naturelles subtiles
    ctx.fillStyle = 'rgba(116, 88, 46, 0.22)';
    ctx.beginPath();
    ctx.arc(size * 0.34, size * 0.42, 10, 0, Math.PI * 2);
    ctx.arc(size * 0.68, size * 0.63, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const hPixels = hctx ? hctx.getImageData(0, 0, size, size).data : new Uint8ClampedArray(size * size * 4);
  const heights = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    heights[i] = hPixels[i * 4]! / 255;
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = createNormalMapFromHeight(heights, size, 2.2);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);

  return { map, normalMap, roughnessMap };
}

function createDropletTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(26, 22, 3, 32, 32, 28);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.45, 'rgba(210, 238, 248, 0.62)');
    grad.addColorStop(1, 'rgba(185, 224, 238, 0)');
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
    const archZ = -Math.pow(v, 1.7) * 0.068 + Math.abs(x) * 0.14;
    pos.setZ(i, archZ);
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Crée un montant chanfreiné en profilé d'aluminium anodisé noir. */
function createChamferedBeamGeometry(width: number, depth: number, length: number): THREE.BufferGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const c = Math.min(hw, hd) * 0.34;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.lineTo(hw, -hd + c);
  shape.lineTo(hw, hd - c);
  shape.lineTo(hw - c, hd);
  shape.lineTo(-hw + c, hd);
  shape.lineTo(-hw, hd - c);
  shape.lineTo(-hw, -hd + c);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
    steps: 1,
  });
  geo.translate(0, 0, -length / 2);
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
    if (
      !(obj instanceof THREE.Mesh) &&
      !(obj instanceof THREE.Points) &&
      !(obj instanceof THREE.InstancedMesh)
    ) {
      return;
    }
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
 * Moteur Three.js PBR photoréaliste hors-ligne pour le Terrarium 3D vivant (Jalon 7B).
 * - IBL RoomEnvironment + lumière fenêtre chaude + ombres douces PCFSoftShadowMap (1024 mobile / 2048 desktop)
 * - Cage en verre avec reflets spéculaires, montants chanfreinés aluminium/silicone noir, grille métallique fine, plateau bois naturel
 * - Substrat organique 512×512 (albedo + normalMap + roughnessMap), éclats d'écorce InstancedMesh, pot terre cuite poreuse, ronces translucides
 * - Buse de brumisation fixée sur le montant d'angle supérieur avec collier noir & tuyau longeant le montant
 * - Micro-brume + fines gouttelettes d'eau perlantes sur les parois vitrées s'estompant progressivement
 * - 4 modèles `.glb` HD du Laboratoire avec respiration/balancement organique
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
  private readonly glassBeadsMat: THREE.MeshPhysicalMaterial;
  private readonly glassBeadsMesh: THREE.InstancedMesh;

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

  // Origine exacte de la buse fixée sur le montant supérieur droit avant
  private readonly nozzleTipPos = new THREE.Vector3(
    VIVARIUM_HALF_W - 0.11,
    VIVARIUM_H - 0.18,
    VIVARIUM_HALF_D - 0.11,
  );

  // Micro-brume en suspension
  private readonly dropletCount = 135;
  private readonly droplets: DropletState[] = [];
  private readonly dropletPositions: Float32Array;
  private readonly dropletGeometry: THREE.BufferGeometry;
  private readonly dropletPoints: THREE.Points;
  private mistTimer = 0;
  /** Opacité décroissante des gouttelettes perlantes sur les vitres [0..1]. */
  private glassCondensation = 0;

  // Paramètres écologiques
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

  private cameraAnim: {
    startMs: number;
    durationMs: number;
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
  } | null = null;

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
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(getOptimalPixelRatio());

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xede7d9);
    this.fog = new THREE.FogExp2(0xe6ede0, 0.024);
    this.scene.fog = this.fog;

    // IBL photoréaliste local via RoomEnvironment + PMREMGenerator (zéro requête externe)
    this.envTexture = createRoomIBL(this.renderer);
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.72;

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

    // Éclairage naturel type fenêtre chaude + rebond botanique
    const hemi = new THREE.HemisphereLight(0xfffdf6, 0x7d9269, 0.65);
    this.scene.add(hemi);

    const shadowRes = isMobileViewport() ? 1024 : 2048;
    const windowLight = new THREE.DirectionalLight(0xfff2dc, 1.65);
    windowLight.position.set(2.6, 4.3, 2.4);
    windowLight.castShadow = true;
    windowLight.shadow.mapSize.set(shadowRes, shadowRes);
    windowLight.shadow.camera.near = 0.8;
    windowLight.shadow.camera.far = 11.5;
    windowLight.shadow.camera.left = -2.0;
    windowLight.shadow.camera.right = 2.0;
    windowLight.shadow.camera.top = 2.0;
    windowLight.shadow.camera.bottom = -2.0;
    windowLight.shadow.bias = -0.0004;
    windowLight.shadow.normalBias = 0.014;
    windowLight.shadow.radius = 3.2;
    this.scene.add(windowLight);

    const fillLight = new THREE.DirectionalLight(0xe4f3ec, 0.46);
    fillLight.position.set(-2.8, 2.0, -1.9);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xd9f0b8, 0.48);
    rimLight.position.set(0.1, 1.5, -2.7);
    this.scene.add(rimLight);

    this.scene.add(this.rootGroup);

    // Matériau foliaire de ronce PBR (nervures + normale + légère translucidité)
    const leafTex = createBrambleLeafTextures();
    this.brambleLeafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex.map,
      normalMap: leafTex.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: leafTex.roughnessMap,
      roughness: 0.62,
      metalness: 0.0,
      sheen: 0.42,
      sheenColor: new THREE.Color(0x90c260),
      sheenRoughness: 0.68,
      clearcoat: 0.12,
      clearcoatRoughness: 0.48,
      emissive: new THREE.Color(0x254216),
      emissiveIntensity: 0.12,
      side: THREE.DoubleSide,
    });

    // Courbes de tiges pour déplacement organique du mâle et de la nymphe
    this.maleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.2, -0.08),
      new THREE.Vector3(0.28, 0.74, -0.14),
      new THREE.Vector3(0.44, 1.26, -0.06),
      new THREE.Vector3(0.6, 1.54, 0.08),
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
    this.buildCornerMountedMistNozzle();

    // Fines gouttelettes perlantes sur les 4 parois vitrées (s'estompent progressivement)
    this.glassBeadsMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4fbff,
      transparent: true,
      opacity: 0,
      roughness: 0.03,
      metalness: 0.02,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.4,
      depthWrite: false,
    });
    this.glassBeadsMesh = this.buildGlassCondensationBeads();
    this.glassBeadsMesh.visible = false;
    this.rootGroup.add(this.glassBeadsMesh);

    // Particules de micro-brume émises depuis la buse d'angle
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
      size: 0.058,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: 0xeef9ff,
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
    // 1. Plateau en bois naturel sous le vivarium + ombre portée douce
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 6.2),
      new THREE.ShadowMaterial({ color: 0x253321, opacity: 0.2 }),
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.175;
    shadowFloor.receiveShadow = true;
    this.rootGroup.add(shadowFloor);

    const woodTex = createNaturalWoodTextures();
    const woodTrayMat = new THREE.MeshStandardMaterial({
      map: woodTex.map,
      roughnessMap: woodTex.roughnessMap,
      roughness: 0.72,
      metalness: 0.02,
    });
    const woodTray = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.09, 1.92), woodTrayMat);
    woodTray.position.y = -0.13;
    woodTray.castShadow = true;
    woodTray.receiveShadow = true;
    this.rootGroup.add(woodTray);

    // 2. Cadre aluminium anodisé noir chanfreiné + joints silicone noir
    const aluminumMat = new THREE.MeshStandardMaterial({
      color: 0x202322,
      roughness: 0.34,
      metalness: 0.62,
    });
    const siliconeMat = new THREE.MeshStandardMaterial({
      color: 0x151716,
      roughness: 0.68,
      metalness: 0.06,
    });

    // Socle inférieur noir étanche posé sur le plateau bois
    const lowerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(VIVARIUM_HALF_W * 2 + 0.07, 0.085, VIVARIUM_HALF_D * 2 + 0.07),
      aluminumMat,
    );
    lowerFrame.position.y = -0.042;
    lowerFrame.castShadow = true;
    lowerFrame.receiveShadow = true;
    this.rootGroup.add(lowerFrame);

    // 4 montants verticaux chanfreinés en aluminium noir
    const postGeo = createChamferedBeamGeometry(0.052, 0.052, VIVARIUM_H);
    postGeo.rotateX(Math.PI / 2);
    const corners: [number, number][] = [
      [-VIVARIUM_HALF_W, -VIVARIUM_HALF_D],
      [VIVARIUM_HALF_W, -VIVARIUM_HALF_D],
      [-VIVARIUM_HALF_W, VIVARIUM_HALF_D],
      [VIVARIUM_HALF_W, VIVARIUM_HALF_D],
    ];
    for (const [cx, cz] of corners) {
      const post = new THREE.Mesh(postGeo, aluminumMat);
      post.position.set(cx, VIVARIUM_H / 2, cz);
      post.castShadow = true;
      post.receiveShadow = true;
      this.rootGroup.add(post);

      // Fin joint silicone noir à l'intérieur de l'angle
      const bead = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, VIVARIUM_H - 0.04, 0.012),
        siliconeMat,
      );
      bead.position.set(cx - Math.sign(cx) * 0.026, VIVARIUM_H / 2, cz - Math.sign(cz) * 0.026);
      this.rootGroup.add(bead);
    }

    // Traverses supérieures chanfreinées
    const topBarLongGeo = createChamferedBeamGeometry(0.048, 0.048, VIVARIUM_HALF_W * 2 + 0.05);
    topBarLongGeo.rotateY(Math.PI / 2);
    for (const tz of [-VIVARIUM_HALF_D, VIVARIUM_HALF_D]) {
      const bar = new THREE.Mesh(topBarLongGeo, aluminumMat);
      bar.position.set(0, VIVARIUM_H, tz);
      bar.castShadow = true;
      this.rootGroup.add(bar);
    }

    const topBarShortGeo = createChamferedBeamGeometry(0.048, 0.048, VIVARIUM_HALF_D * 2 + 0.05);
    for (const tx of [-VIVARIUM_HALF_W, VIVARIUM_HALF_W]) {
      const bar = new THREE.Mesh(topBarShortGeo, aluminumMat);
      bar.position.set(tx, VIVARIUM_H, 0);
      bar.castShadow = true;
      this.rootGroup.add(bar);
    }

    // 3. Grille d'aération fine en maille métallique sur le dessus
    const meshTex = createTopMeshTexture();
    const topScreenMat = new THREE.MeshStandardMaterial({
      map: meshTex,
      transparent: true,
      opacity: 0.42,
      roughness: 0.36,
      metalness: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const topScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(VIVARIUM_HALF_W * 2 - 0.04, VIVARIUM_HALF_D * 2 - 0.04),
      topScreenMat,
    );
    topScreen.rotation.x = -Math.PI / 2;
    topScreen.position.y = VIVARIUM_H + 0.008;
    this.rootGroup.add(topScreen);

    // 4. Parois vitrées réalistes avec reflets spéculaires naturels (MeshPhysicalMaterial)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf2faf6,
      transparent: true,
      opacity: 0.14,
      roughness: 0.04,
      metalness: 0.04,
      ior: 1.5,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.15,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.7), glassMat);
    frontGlass.position.set(0, 0.88, VIVARIUM_HALF_D);
    this.rootGroup.add(frontGlass);

    const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.7), glassMat);
    backGlass.position.set(0, 0.88, -VIVARIUM_HALF_D);
    backGlass.rotation.y = Math.PI;
    this.rootGroup.add(backGlass);

    const rightGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.7), glassMat);
    rightGlass.position.set(VIVARIUM_HALF_W, 0.88, 0);
    rightGlass.rotation.y = Math.PI / 2;
    this.rootGroup.add(rightGlass);

    const leftGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.7), glassMat);
    leftGlass.position.set(-VIVARIUM_HALF_W, 0.88, 0);
    leftGlass.rotation.y = -Math.PI / 2;
    this.rootGroup.add(leftGlass);
  }

  private buildSubstrateAndMoss(): void {
    const substrateGroup = new THREE.Group();
    const { map, normalMap, roughnessMap } = createOrganicSubstrateTextures();

    // Lit de terreau et mousse forestière (normalMap + roughnessMap 512×512)
    const groundGeo = new THREE.PlaneGeometry(2.16, 1.5, 36, 26);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const mound =
        0.048 +
        Math.sin(x * 2.5 + 0.6) * 0.022 +
        Math.cos(z * 3.1 - 0.4) * 0.018 +
        Math.sin((x + z) * 4.5) * 0.008;
      pos.setY(i, mound);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    substrateGroup.add(groundMesh);

    // Tranche de substrat visible derrière la vitre basse
    const soilSlab = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.075, 1.49),
      new THREE.MeshStandardMaterial({ color: 0x3d2c1e, roughness: 0.96 }),
    );
    soilSlab.position.y = 0.032;
    substrateGroup.add(soilSlab);

    // Coussins de mousse forestière veloutés en relief
    const mossMat = new THREE.MeshPhysicalMaterial({
      color: 0x486e32,
      roughness: 0.93,
      sheen: 0.62,
      sheenColor: new THREE.Color(0x84b357),
      sheenRoughness: 0.85,
    });
    const mossSpecs: [number, number, number, number, number][] = [
      [-0.64, 0.06, -0.32, 0.27, 0.065],
      [-0.32, 0.06, 0.36, 0.24, 0.055],
      [0.54, 0.06, 0.38, 0.25, 0.06],
      [0.68, 0.06, -0.28, 0.22, 0.055],
      [0.05, 0.06, -0.44, 0.24, 0.052],
    ];
    for (const [mx, my, mz, r, h] of mossSpecs) {
      const mMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), mossMat);
      mMesh.scale.set(1.15, h / r, 0.92);
      mMesh.position.set(mx, my, mz);
      mMesh.receiveShadow = true;
      substrateGroup.add(mMesh);
    }

    // Éclats d'écorce organiques en InstancedMesh (68 pièces, 1 seul draw call)
    const barkCount = 68;
    const barkGeo = new THREE.DodecahedronGeometry(0.032, 0);
    const barkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    });
    const barkInstanced = new THREE.InstancedMesh(barkGeo, barkMat, barkCount);
    barkInstanced.castShadow = true;
    barkInstanced.receiveShadow = true;

    let bSeed = 5413;
    const bRand = () => {
      bSeed = (bSeed * 16807) % 2147483647;
      return (bSeed - 1) / 2147483646;
    };
    const dummy = new THREE.Object3D();
    const barkPalette = [
      new THREE.Color(0x5c3e26),
      new THREE.Color(0x6e4b30),
      new THREE.Color(0x4b3220),
      new THREE.Color(0x7c593c),
    ];
    for (let i = 0; i < barkCount; i++) {
      let bx = (bRand() - 0.5) * 1.92;
      const bz = (bRand() - 0.5) * 1.3;
      // Évite le pot central
      if (Math.hypot(bx - 0.02, bz + 0.05) < 0.24) {
        bx += bx >= 0 ? 0.28 : -0.28;
      }
      const by =
        0.062 +
        Math.sin(bx * 2.5 + 0.6) * 0.018 +
        Math.cos(bz * 3.1 - 0.4) * 0.014;
      dummy.position.set(bx, by, bz);
      dummy.rotation.set(bRand() * 0.5, bRand() * Math.PI * 2, bRand() * 0.5);
      dummy.scale.set(0.8 + bRand() * 1.3, 0.24 + bRand() * 0.22, 0.6 + bRand() * 0.85);
      dummy.updateMatrix();
      barkInstanced.setMatrixAt(i, dummy.matrix);
      barkInstanced.setColorAt(i, barkPalette[i % barkPalette.length]!);
    }
    barkInstanced.instanceMatrix.needsUpdate = true;
    if (barkInstanced.instanceColor) barkInstanced.instanceColor.needsUpdate = true;
    substrateGroup.add(barkInstanced);

    // Pot en terre cuite poreuse tourné (LatheGeometry avec rebord)
    const potProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.105, 0.0),
      new THREE.Vector2(0.135, 0.19),
      new THREE.Vector2(0.15, 0.205),
      new THREE.Vector2(0.15, 0.235),
      new THREE.Vector2(0.128, 0.238),
      new THREE.Vector2(0.12, 0.19),
    ];
    const potGeo = new THREE.LatheGeometry(potProfile, 28);
    const terraTex = createTerracottaTextures();
    const potMat = new THREE.MeshStandardMaterial({
      map: terraTex.map,
      roughnessMap: terraTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(0.02, 0.04, -0.05);
    pot.castShadow = true;
    pot.receiveShadow = true;
    substrateGroup.add(pot);

    // Surface humide à l'intérieur du pot
    const potSoil = new THREE.Mesh(
      new THREE.CircleGeometry(0.124, 20),
      new THREE.MeshStandardMaterial({ color: 0x352518, roughness: 0.82 }),
    );
    potSoil.rotation.x = -Math.PI / 2;
    potSoil.position.set(0.02, 0.245, -0.05);
    substrateGroup.add(potSoil);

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
      color: 0x4f6035,
      roughness: 0.8,
      metalness: 0.02,
    });
    const thornMat = new THREE.MeshStandardMaterial({ color: 0x6b4b35, roughness: 0.8 });
    const leafGeo = createSerratedLeafGeometry();

    const curves: THREE.CatmullRomCurve3[] = [
      // Tige principale gauche (accueille la femelle)
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 0.18, -0.04),
        new THREE.Vector3(-0.22, 0.62, 0.08),
        new THREE.Vector3(-0.46, 0.96, 0.16),
        new THREE.Vector3(-0.74, 1.24, 0.06),
      ]),
      this.maleCurve,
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
      color: 0xf0faff,
      transparent: true,
      opacity: 0.82,
      roughness: 0.04,
      clearcoat: 1.0,
    });
    const dewGeo = new THREE.SphereGeometry(0.011, 8, 8);

    curves.forEach((curve, curveIdx) => {
      const tubeGeo = new THREE.TubeGeometry(curve, 24, curveIdx === 2 ? 0.014 : 0.019, 8, false);
      const stemMesh = new THREE.Mesh(tubeGeo, stemMat);
      stemMesh.castShadow = true;
      stemMesh.receiveShadow = true;
      brambleGroup.add(stemMesh);

      for (let k = 1; k <= 5; k++) {
        const t = k * 0.17;
        const p = curve.getPointAt(t);
        const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.021, 5), thornMat);
        thorn.position.copy(p);
        thorn.rotation.set(k * 1.1, curveIdx * 1.4, (k % 2 === 0 ? 1 : -1) * 1.2);
        brambleGroup.add(thorn);
      }

      const leafStops = curveIdx === 2 ? [0.34, 0.56, 0.76, 0.94] : [0.28, 0.46, 0.64, 0.8, 0.95];
      leafStops.forEach((t, idx) => {
        const pt = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t);
        const sideSign = idx % 2 === 0 ? 1 : -1;

        const leafCountAtNode = idx >= 2 ? 2 : 1;
        for (let sub = 0; sub < leafCountAtNode; sub++) {
          const leaf = new THREE.Mesh(leafGeo, this.brambleLeafMat);
          const scale =
            (0.76 + ((idx + curveIdx + sub) % 3) * 0.16) * (curveIdx === 2 ? 0.82 : 1.0);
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

  /**
   * Fixe la buse de brumisation directement sur le montant d'angle supérieur droit
   * avec un collier noir de serrage et un fin tuyau d'alimentation longeant le montant.
   * Zéro objet flottant dans le vide.
   */
  private buildCornerMountedMistNozzle(): void {
    const mountY = VIVARIUM_H - 0.14;
    const postX = VIVARIUM_HALF_W;
    const postZ = VIVARIUM_HALF_D;

    const clampMat = new THREE.MeshStandardMaterial({
      color: 0x161817,
      roughness: 0.45,
      metalness: 0.25,
    });
    const metalNozzleMat = new THREE.MeshStandardMaterial({
      color: 0x404644,
      roughness: 0.28,
      metalness: 0.82,
    });
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c1b,
      roughness: 0.58,
      metalness: 0.08,
    });

    const assembly = new THREE.Group();

    // 1. Collier noir enserrant directement le montant d'angle supérieur
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.055, 0.074), clampMat);
    collar.position.set(postX, mountY, postZ);
    collar.castShadow = true;
    assembly.add(collar);

    // 2. Bras court articulé partant du collier vers l'intérieur du terrarium
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.11, 12), clampMat);
    arm.position.set(postX - 0.055, mountY - 0.018, postZ - 0.055);
    arm.rotation.set(0.32, 0, -Math.PI / 2.6);
    arm.rotateY(-Math.PI / 4);
    assembly.add(arm);

    // 3. Tête de buse métallique orientée vers le bouquet de ronces
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.048, 14), metalNozzleMat);
    head.position.copy(this.nozzleTipPos);
    head.lookAt(0, 0.9, 0);
    head.rotateX(Math.PI / 2);
    assembly.add(head);

    // 4. Fin tuyau d'alimentation longeant proprement la face interne du montant vertical
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(postX - 0.032, 0.02, postZ - 0.032),
      new THREE.Vector3(postX - 0.032, mountY * 0.5, postZ - 0.032),
      new THREE.Vector3(postX - 0.032, mountY - 0.01, postZ - 0.032),
      new THREE.Vector3(postX - 0.06, mountY - 0.015, postZ - 0.06),
    ]);
    const supplyTube = new THREE.Mesh(
      new THREE.TubeGeometry(tubeCurve, 24, 0.0085, 8, false),
      tubeMat,
    );
    assembly.add(supplyTube);

    // 2 petits colliers passe-câble le long du montant pour un ancrage réaliste
    for (const clipY of [0.55, 1.12]) {
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.024, 0.066), clampMat);
      clip.position.set(postX, clipY, postZ);
      assembly.add(clip);
    }

    this.rootGroup.add(assembly);
  }

  /** InstancedMesh de 160 fines gouttelettes d'eau perlantes sur les 4 parois vitrées. */
  private buildGlassCondensationBeads(): THREE.InstancedMesh {
    const count = 160;
    const beadGeo = new THREE.SphereGeometry(0.012, 8, 6);
    const mesh = new THREE.InstancedMesh(beadGeo, this.glassBeadsMat, count);

    let gSeed = 9973;
    const gRand = () => {
      gSeed = (gSeed * 16807) % 2147483647;
      return (gSeed - 1) / 2147483646;
    };

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const wall = i % 4;
      const y = 0.28 + gRand() * 1.28;
      const scaleR = 0.55 + gRand() * 1.05;
      if (wall === 0) {
        // Vitre avant
        dummy.position.set((gRand() - 0.5) * 1.98, y, VIVARIUM_HALF_D - 0.008);
        dummy.scale.set(scaleR, scaleR * 1.2, scaleR * 0.35);
      } else if (wall === 1) {
        // Vitre arrière
        dummy.position.set((gRand() - 0.5) * 1.98, y, -VIVARIUM_HALF_D + 0.008);
        dummy.scale.set(scaleR, scaleR * 1.2, scaleR * 0.35);
      } else if (wall === 2) {
        // Vitre droite
        dummy.position.set(VIVARIUM_HALF_W - 0.008, y, (gRand() - 0.5) * 1.36);
        dummy.scale.set(scaleR * 0.35, scaleR * 1.2, scaleR);
      } else {
        // Vitre gauche
        dummy.position.set(-VIVARIUM_HALF_W + 0.008, y, (gRand() - 0.5) * 1.36);
        dummy.scale.set(scaleR * 0.35, scaleR * 1.2, scaleR);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  private createRevealRing(radius: number): THREE.Mesh {
    const ringGeo = new THREE.TorusGeometry(radius, 0.009, 12, 42);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4c44e,
      transparent: true,
      opacity: 0.78,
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
          mat.envMapIntensity = 0.68;
          mat.sheen = 0.38;
          mat.sheenColor = new THREE.Color(0x82ad4f);
          mat.sheenRoughness = 0.7;
          mat.clearcoat = 0.06;
          if (!mat.roughnessMap) mat.roughness = Math.max(mat.roughness, 0.6);
          if (mat.map) {
            mat.emissiveMap = mat.map;
            mat.emissive = new THREE.Color(0x284315);
            mat.emissiveIntensity = 0.1;
          }
        } else {
          mat.envMapIntensity = 0.52;
          mat.sheen = 0.22;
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

      // 1. Femelle adulte HD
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

      // 2. Mâle adulte ailé HD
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

      // 3. Jeune nymphe HD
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

      // 4. Œufs HD sur le substrat coco/mousse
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

    const freshT = THREE.MathUtils.clamp((this.foliageFreshness - 35) / 65, 0, 1);
    this.brambleLeafMat.color.copy(this.tmpColorNibbled).lerp(this.tmpColorFresh, freshT);

    const humFactor = THREE.MathUtils.clamp((this.humidity - 45) / 55, 0, 1);
    this.fog.density = 0.014 + humFactor * 0.02 + (this.mistTimer > 0 ? 0.022 : 0);
    this.dewdropGroup.visible = this.humidity >= 72 || this.mistTimer > 0;

    if (phaseChanged) {
      this.applyLifecycleVisuals();
    }
  }

  public triggerMist(): void {
    this.mistTimer = 2.8;
    this.glassCondensation = 1.0;
    this.glassBeadsMesh.visible = true;
    this.glassBeadsMat.opacity = 0.72;
    this.dewdropGroup.visible = true;

    const origin = this.nozzleTipPos;
    for (let i = 0; i < this.dropletCount; i++) {
      const d = this.droplets[i]!;
      const spreadX = (Math.random() - 0.5) * 0.62;
      const spreadY = (Math.random() - 0.5) * 0.42;
      const spreadZ = (Math.random() - 0.5) * 0.62;
      d.x = origin.x + (Math.random() - 0.5) * 0.03;
      d.y = origin.y + (Math.random() - 0.5) * 0.03;
      d.z = origin.z + (Math.random() - 0.5) * 0.03;
      d.vx = -0.86 + spreadX;
      d.vy = -0.22 + spreadY;
      d.vz = -0.58 + spreadZ;
      d.maxLife = 0.95 + Math.random() * 1.45;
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
    this.renderer.setPixelRatio(getOptimalPixelRatio());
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
    const pulse = this.reducedMotion ? 0.34 : 0.28 + Math.sin(t * 3.4) * 0.14;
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
      for (const leaf of this.brambleLeaves) {
        const baseZ = (leaf.userData.baseRotZ as number | undefined) ?? 0;
        const phase = (leaf.userData.phase as number | undefined) ?? 0;
        leaf.rotation.z = baseZ + Math.sin(t * 1.15 + phase) * 0.032;
      }

      // 1. Femelle : respiration subtile + balancement mimétique de feuille + grignotage
      const femelle = this.insectGroups.get('femelle');
      if (femelle) {
        const sway = Math.sin(t * 1.4 * warmthFactor) * 0.09 + Math.sin(t * 2.8) * 0.022;
        const nibble = Math.max(0, Math.sin(t * 0.55)) * 0.05;
        const breath = 1 + Math.sin(t * 2.1) * 0.014;
        femelle.rotation.set(0.62 + nibble, 0.55 + sway * 0.5, -0.35 + sway);
        femelle.scale.set(1, breath, 1);
      }

      // 2. Mâle : déplacement lent sur la tige + respiration/balancement
      const male = this.insectGroups.get('male');
      if (male) {
        const curveT = 0.62 + Math.sin(t * 0.18 * warmthFactor) * 0.14;
        male.position.copy(this.maleCurve.getPointAt(curveT));
        const sway = Math.sin(t * 1.65 + 1.2) * 0.082;
        const breath = 1 + Math.sin(t * 2.4 + 0.7) * 0.014;
        male.rotation.set(0.48, -0.72 + sway * 0.4, 0.25 + sway);
        male.scale.set(1, breath, 1);
      }

      // 3. Nymphe : grimpe doucement + respiration/balancement
      const jeune = this.insectGroups.get('jeune');
      if (jeune) {
        const curveT = 0.45 + Math.sin(t * 0.24 * warmthFactor + 0.8) * 0.18;
        jeune.position.copy(this.nymphCurve.getPointAt(curveT));
        const sway = Math.sin(t * 1.9 + 2.1) * 0.072;
        const baseScale =
          this.lifecyclePhase === 'eclosion'
            ? 0.84
            : this.lifecyclePhase === 'mue'
              ? 1.08
              : 1.0;
        const breath = baseScale * (1 + Math.sin(t * 2.7 + 1.5) * 0.015);
        jeune.rotation.set(0.55, 0.28 + sway * 0.5, 0.18 + sway);
        jeune.scale.set(baseScale, breath, baseScale);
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

    if (this.revealMode) {
      this.applyRevealVisuals(t);
    }

    // Micro-brume émise depuis la buse d'angle
    if (this.mistTimer > 0) {
      this.mistTimer = Math.max(0, this.mistTimer - deltaSec);
      const origin = this.nozzleTipPos;
      const posAttr = this.dropletGeometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.dropletCount; i++) {
        const d = this.droplets[i]!;
        d.life += deltaSec;
        if (d.life >= d.maxLife) {
          if (this.mistTimer > 0.45) {
            d.x = origin.x;
            d.y = origin.y;
            d.z = origin.z;
            d.vx = -0.86 + (Math.random() - 0.5) * 0.62;
            d.vy = -0.22 + (Math.random() - 0.5) * 0.4;
            d.vz = -0.58 + (Math.random() - 0.5) * 0.62;
            d.life = 0;
          } else {
            d.y = -10;
          }
        } else if (d.y > 0.08) {
          d.vy -= 0.68 * deltaSec;
          d.vx *= 1 - 0.36 * deltaSec;
          d.vz *= 1 - 0.36 * deltaSec;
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

    // Évaporation progressive des gouttelettes perlantes sur les vitres (~8 s)
    if (this.glassCondensation > 0 && this.mistTimer <= 0.6) {
      this.glassCondensation = Math.max(0, this.glassCondensation - deltaSec * 0.125);
      this.glassBeadsMat.opacity = this.glassCondensation * 0.72;
      if (this.glassCondensation <= 0.005) {
        this.glassBeadsMesh.visible = false;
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
      const x = (this.tmpVec.x * 0.5 + 0.5) * width;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * height;
      projected.push({
        id,
        x,
        y,
        xPct: (x / width) * 100,
        visible,
      });
    }

    this.callbacks.onProjectEntities(projected);
  }
}
