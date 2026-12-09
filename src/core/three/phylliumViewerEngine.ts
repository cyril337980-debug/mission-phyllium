import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { ModelAnchor, Viewer3DAnglePreset } from '@/core/content/types';

export interface ProjectedAnchor {
  key: string;
  x: number;
  y: number;
  visible: boolean;
  farSide: boolean;
}

export interface ViewerLoadOptions {
  url: string;
  foliage: boolean;
  anchors: Record<string, ModelAnchor>;
  initialAngle?: Viewer3DAnglePreset;
}

export interface PhylliumViewerCallbacks {
  onReady?: () => void;
  onError?: (reason: string) => void;
  onProjectAnchors?: (projected: readonly ProjectedAnchor[]) => void;
  onContextLost?: () => void;
}

interface PresetSpherical {
  azimuth: number;
  polar: number;
  distance: number;
}

const ANGLE_PRESETS: Record<Viewer3DAnglePreset, PresetSpherical> = {
  dorsal: { azimuth: 0, polar: 0.24, distance: 2.08 },
  'trois-quarts': { azimuth: 0.66, polar: 0.94, distance: 1.88 },
  profil: { azimuth: 1.54, polar: 1.44, distance: 1.72 },
  ventral: { azimuth: 0.42, polar: 2.3, distance: 1.98 },
};

function createLocalMuseumEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf6f1e4);

  const skyGeo = new THREE.SphereGeometry(8, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({ color: 0xf4efe2, side: THREE.BackSide });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  // Boîte à lumière zénithale douce (muséum naturel)
  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshBasicMaterial({ color: 0xfffcf4, side: THREE.DoubleSide }),
  );
  topPanel.position.set(0, 4.5, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  // Panneau latéral lumière du jour tempérée
  const sidePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 4),
    new THREE.MeshBasicMaterial({ color: 0xebf4ec, side: THREE.DoubleSide }),
  );
  sidePanel.position.set(4.2, 1.8, 2.2);
  sidePanel.lookAt(0, 0, 0);
  envScene.add(sidePanel);

  // Rebond chaud parchemin
  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 4),
    new THREE.MeshBasicMaterial({ color: 0xf6ecda, side: THREE.DoubleSide }),
  );
  warmPanel.position.set(-4.2, 1.2, -1.8);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  // Rebond végétal discret par-dessous (simule la lumière filtrée par les feuilles)
  const bottomBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshBasicMaterial({ color: 0xc2d5a4, side: THREE.DoubleSide }),
  );
  bottomBounce.position.set(0, -3.5, 0);
  bottomBounce.rotation.x = -Math.PI / 2;
  envScene.add(bottomBounce);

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

function disposeObjectSubtree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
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

function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Moteur Three.js PBR hors-ligne pour la Visionneuse anatomique 3D.
 * Chargé dynamiquement uniquement lorsque WebGL est disponible.
 */
export class PhylliumViewerEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: PhylliumViewerCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly loader: GLTFLoader;
  private readonly envTexture: THREE.Texture;
  private readonly shadowFloor: THREE.Mesh;
  private readonly plateRing: THREE.Mesh;
  private readonly specimenGroup: THREE.Group;

  private anchorPositions: { key: string; pos: THREE.Vector3 }[] = [];
  private isFoliage = true;
  private reducedMotion = false;
  private disposed = false;
  private loadSeq = 0;
  private readyReportedForSeq = -1;
  private framesSinceLoad = 0;
  private rafId: number | null = null;
  private lastTickMs = 0;

  private presetAnim: {
    startMs: number;
    durationMs: number;
    from: PresetSpherical;
    to: PresetSpherical;
  } | null = null;

  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpSpherical = new THREE.Spherical();
  private readonly handleContextLostEvent: (e: Event) => void;
  private readonly handleControlsStart: () => void;

  constructor(canvas: HTMLCanvasElement, callbacks: PhylliumViewerCallbacks = {}) {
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
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf3eee1);

    this.envTexture = createLocalMuseumEnvironment(this.renderer);
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.6;

    const width = Math.max(1, canvas.clientWidth || 640);
    const height = Math.max(1, canvas.clientHeight || 480);
    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 25);
    this.renderer.setSize(width, height, false);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 0.65;
    this.controls.maxDistance = 3.2;
    this.controls.minPolarAngle = 0.08;
    this.controls.maxPolarAngle = Math.PI - 0.08;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.9;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.65;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };

    this.handleControlsStart = () => {
      this.presetAnim = null;
    };
    this.controls.addEventListener('start', this.handleControlsStart);

    // Éclairage muséum doux à 3 points + contre-jour foliaire
    const hemiLight = new THREE.HemisphereLight(0xfffdf6, 0xc8d2bc, 0.72);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ea, 1.42);
    keyLight.position.set(1.5, 2.6, 1.3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 7.5;
    keyLight.shadow.camera.left = -1.1;
    keyLight.shadow.camera.right = 1.1;
    keyLight.shadow.camera.top = 1.1;
    keyLight.shadow.camera.bottom = -1.1;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.012;
    keyLight.shadow.radius = 4;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef6f0, 0.44);
    fillLight.position.set(-1.7, 1.1, -1.2);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xd9efb8, 0.55);
    rimLight.position.set(0.1, -0.8, -1.7);
    this.scene.add(rimLight);

    // Sol récepteur d'ombre douce + anneau repère discret (FrontSide : transparent vu du dessous)
    const floorGeo = new THREE.PlaneGeometry(3.2, 3.2);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.ShadowMaterial({ color: 0x263521, opacity: 0.17 });
    this.shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    this.shadowFloor.receiveShadow = true;
    this.shadowFloor.position.y = -0.1;
    this.scene.add(this.shadowFloor);

    const ringGeo = new THREE.RingGeometry(0.62, 0.635, 96);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xbcae93,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    this.plateRing = new THREE.Mesh(ringGeo, ringMat);
    this.plateRing.position.y = -0.099;
    this.scene.add(this.plateRing);

    this.specimenGroup = new THREE.Group();
    this.scene.add(this.specimenGroup);

    this.loader = new GLTFLoader();

    this.handleContextLostEvent = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };
    this.canvas.addEventListener('webglcontextlost', this.handleContextLostEvent);

    this.applySphericalImmediate(ANGLE_PRESETS['trois-quarts']);
    this.startLoop();
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    this.controls.enableDamping = !reduced;
    if (reduced) {
      this.controls.autoRotate = false;
    }
  }

  public setAutoRotate(enabled: boolean): void {
    this.controls.autoRotate = enabled && !this.reducedMotion;
  }

  public resize(width: number, height: number): void {
    if (this.disposed) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.emitAnchorProjections();
  }

  public async loadModel(options: ViewerLoadOptions): Promise<void> {
    const seq = ++this.loadSeq;
    this.readyReportedForSeq = -1;
    this.framesSinceLoad = 0;
    this.isFoliage = options.foliage;

    try {
      const gltf = await this.loader.loadAsync(options.url);
      if (this.disposed || seq !== this.loadSeq) {
        disposeObjectSubtree(gltf.scene);
        return;
      }

      // Nettoyer le modèle précédent
      while (this.specimenGroup.children.length > 0) {
        const prev = this.specimenGroup.children[0]!;
        this.specimenGroup.remove(prev);
        disposeObjectSubtree(prev);
      }

      const root = gltf.scene;
      const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.castShadow = true;
        obj.receiveShadow = true;

        const upgradeMat = (src: THREE.Material): THREE.Material => {
          if (!(src instanceof THREE.MeshStandardMaterial)) {
            return src;
          }

          let mat: THREE.MeshPhysicalMaterial;
          if (src instanceof THREE.MeshPhysicalMaterial) {
            mat = src;
          } else {
            mat = new THREE.MeshPhysicalMaterial();
            THREE.MeshStandardMaterial.prototype.copy.call(mat, src);
            src.dispose();
          }

          const texList = [mat.map, mat.normalMap, mat.roughnessMap, mat.aoMap];
          for (const tex of texList) {
            if (tex) {
              tex.anisotropy = maxAniso;
              tex.needsUpdate = true;
            }
          }

          if (options.foliage) {
            const isVentral = /ventral/i.test(mat.name);
            mat.envMapIntensity = 0.62;
            mat.transmission = 0;
            mat.sheen = 0.38;
            mat.sheenColor = new THREE.Color(isVentral ? 0x8db35c : 0x7aa349);
            mat.sheenRoughness = isVentral ? 0.76 : 0.68;
            mat.clearcoat = Math.min(mat.clearcoat || 0, 0.08);
            mat.clearcoatRoughness = Math.max(mat.clearcoatRoughness || 0.55, 0.55);
            if (!mat.roughnessMap) {
              mat.roughness = Math.max(mat.roughness, 0.62);
            }
            if (mat.map) {
              mat.emissiveMap = mat.map;
              mat.emissive = new THREE.Color(0x284315);
              mat.emissiveIntensity = isVentral ? 0.16 : 0.1;
            }
          } else {
            mat.envMapIntensity = 0.48;
            mat.clearcoat = 0;
            mat.sheen = 0.22;
            mat.sheenColor = new THREE.Color(0x5c3a20);
            mat.sheenRoughness = 0.85;
            if (!mat.roughnessMap) {
              mat.roughness = Math.max(mat.roughness, 0.72);
            }
          }

          mat.needsUpdate = true;
          return mat;
        };

        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(upgradeMat);
        } else if (obj.material) {
          obj.material = upgradeMat(obj.material);
        }
      });

      // Normalisation automatique (longueur max = 1, centré à l'origine) pour compatibilité .glb externe
      root.updateMatrixWorld(true);
      const rawBox = new THREE.Box3().setFromObject(root);
      const rawSize = new THREE.Vector3();
      const rawCenter = new THREE.Vector3();
      rawBox.getSize(rawSize);
      rawBox.getCenter(rawCenter);
      const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 1e-4);
      const scaleFactor = 1.0 / maxDim;

      root.scale.multiplyScalar(scaleFactor);
      root.position.set(
        -rawCenter.x * scaleFactor,
        -rawCenter.y * scaleFactor,
        -rawCenter.z * scaleFactor,
      );
      this.specimenGroup.add(root);
      this.specimenGroup.updateMatrixWorld(true);

      const normBox = new THREE.Box3().setFromObject(this.specimenGroup);
      const floorY = normBox.min.y - (options.foliage ? 0.045 : 0.025);
      this.shadowFloor.position.y = floorY;
      this.plateRing.position.y = floorY + 0.001;

      // Projection des repères anatomiques (u, v) sur la surface réelle par lancer de rayon
      this.anchorPositions = this.computeAnchorPositions(normBox, options.anchors);

      this.setPreset(options.initialAngle ?? 'trois-quarts', true);
      this.renderOnce();
    } catch (err) {
      if (!this.disposed && seq === this.loadSeq) {
        this.callbacks.onError?.(err instanceof Error ? err.message : 'Erreur de chargement 3D');
      }
    }
  }

  public setPreset(angle: Viewer3DAnglePreset, instant = false): void {
    const base = ANGLE_PRESETS[angle];
    const aspect = Math.max(0.65, this.camera.aspect || 1);
    const portraitScale = aspect < 1 ? 1.06 / aspect : 1;
    const compactScale = this.isFoliage ? 1 : 0.88;
    const target: PresetSpherical = {
      azimuth: base.azimuth,
      polar: base.polar,
      distance: Math.min(this.controls.maxDistance, base.distance * portraitScale * compactScale),
    };

    if (instant || this.reducedMotion) {
      this.presetAnim = null;
      this.applySphericalImmediate(target);
      return;
    }

    const offset = this.tmpVec.copy(this.camera.position).sub(this.controls.target);
    this.tmpSpherical.setFromVector3(offset);

    this.presetAnim = {
      startMs: performance.now(),
      durationMs: 420,
      from: {
        azimuth: this.tmpSpherical.theta,
        polar: this.tmpSpherical.phi,
        distance: this.tmpSpherical.radius,
      },
      to: target,
    };
  }

  public zoomBy(factor: number): void {
    this.presetAnim = null;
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
    this.emitAnchorProjections();
  }

  public orbitBy(deltaAzimuth: number, deltaPolar: number): void {
    this.presetAnim = null;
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
    this.emitAnchorProjections();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLostEvent);
    this.controls.removeEventListener('start', this.handleControlsStart);
    this.controls.dispose();
    disposeObjectSubtree(this.specimenGroup);
    this.shadowFloor.geometry.dispose();
    (this.shadowFloor.material as THREE.Material).dispose();
    this.plateRing.geometry.dispose();
    (this.plateRing.material as THREE.Material).dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
  }

  private applySphericalImmediate(target: PresetSpherical): void {
    const prevDamping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.tmpSpherical.set(target.distance, target.polar, target.azimuth);
    this.tmpVec.setFromSpherical(this.tmpSpherical);
    this.camera.position.copy(this.controls.target).add(this.tmpVec);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
    this.controls.enableDamping = prevDamping;
    this.emitAnchorProjections();
  }

  private computeAnchorPositions(
    box: THREE.Box3,
    anchors: Record<string, ModelAnchor>,
  ): { key: string; pos: THREE.Vector3 }[] {
    const meshes: THREE.Mesh[] = [];
    this.specimenGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) meshes.push(obj);
    });

    const raycaster = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const origin = new THREE.Vector3();
    const results: { key: string; pos: THREE.Vector3 }[] = [];

    for (const [key, anchor] of Object.entries(anchors)) {
      const x = THREE.MathUtils.lerp(box.min.x, box.max.x, anchor.u);
      const z = THREE.MathUtils.lerp(box.min.z, box.max.z, anchor.v);
      origin.set(x, box.max.y + 0.5, z);
      raycaster.set(origin, down);

      const hits = raycaster.intersectObjects(meshes, false);
      const hitPoint = hits[0]?.point;
      if (hitPoint) {
        results.push({
          key,
          pos: new THREE.Vector3(hitPoint.x, hitPoint.y + 0.016, hitPoint.z),
        });
      } else {
        results.push({
          key,
          pos: new THREE.Vector3(x, THREE.MathUtils.lerp(box.min.y, box.max.y, 0.72), z),
        });
      }
    }

    return results;
  }

  private startLoop(): void {
    this.lastTickMs = performance.now();
    const tick = (now: number) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);

      const deltaSec = Math.min(0.1, (now - this.lastTickMs) / 1000);
      this.lastTickMs = now;

      if (this.presetAnim) {
        const elapsed = now - this.presetAnim.startMs;
        const t = Math.min(1, elapsed / this.presetAnim.durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const { from, to } = this.presetAnim;
        const az = from.azimuth + shortestAngleDelta(from.azimuth, to.azimuth) * eased;
        const pol = THREE.MathUtils.lerp(from.polar, to.polar, eased);
        const dist = THREE.MathUtils.lerp(from.distance, to.distance, eased);
        this.applySphericalImmediate({ azimuth: az, polar: pol, distance: dist });
        if (t >= 1) {
          this.presetAnim = null;
        }
      } else {
        this.controls.update(deltaSec);
      }

      this.renderOnce();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderOnce(): void {
    this.renderer.render(this.scene, this.camera);
    this.emitAnchorProjections();

    if (this.specimenGroup.children.length > 0 && this.readyReportedForSeq !== this.loadSeq) {
      this.framesSinceLoad += 1;
      if (this.framesSinceLoad >= 2) {
        this.readyReportedForSeq = this.loadSeq;
        this.callbacks.onReady?.();
      }
    }
  }

  private emitAnchorProjections(): void {
    if (!this.callbacks.onProjectAnchors || this.anchorPositions.length === 0) return;

    const width = this.canvas.clientWidth || this.renderer.domElement.width;
    const height = this.canvas.clientHeight || this.renderer.domElement.height;
    if (width <= 0 || height <= 0) return;

    const farSide = this.camera.position.y < -0.18;
    const projected: ProjectedAnchor[] = this.anchorPositions.map(({ key, pos }) => {
      this.tmpVec.copy(pos).project(this.camera);
      const inView =
        this.tmpVec.z >= -1 &&
        this.tmpVec.z <= 1 &&
        this.tmpVec.x >= -1.05 &&
        this.tmpVec.x <= 1.05 &&
        this.tmpVec.y >= -1.05 &&
        this.tmpVec.y <= 1.05;
      return {
        key,
        x: (this.tmpVec.x * 0.5 + 0.5) * width,
        y: (-this.tmpVec.y * 0.5 + 0.5) * height,
        visible: inView,
        farSide,
      };
    });

    this.callbacks.onProjectAnchors(projected);
  }
}
