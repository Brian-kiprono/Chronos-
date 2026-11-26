import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ERA_MAP, ERAS, OBJECT_MAP } from '../data/historicalData';
import type { EraId, GraphicsQuality, ParticleBehavior } from '../types/chronos';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import { buildTimeMachineRig, type TimeMachineRig } from './timeMachine';
import { buildEraEnvironment, type BuiltEraEnvironment } from './eraEnvironments';

export interface EngineCallbacks {
  onReady: () => void;
  onWebGLUnavailable: (reason: string) => void;
  onTransitionState: (isTransitioning: boolean, targetEra: EraId) => void;
  onHoverObject: (objectId: string | null) => void;
  onSelectObject: (objectId: string | null) => void;
  onFirstInteraction: () => void;
}

interface InteractiveEntry {
  objectId: string;
  eraId: EraId;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  beaconRing: THREE.Mesh;
}

const _colorTmp = new THREE.Color();
const _vec3Tmp = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class ChronosEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private isMobile: boolean;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private textures!: ProceduralTextureSet;
  private timeMachine!: TimeMachineRig;

  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private coreLight!: THREE.PointLight;
  private fog!: THREE.FogExp2;

  private skyUniforms!: {
    uTop: { value: THREE.Color };
    uHorizon: { value: THREE.Color };
    uBottom: { value: THREE.Color };
  };

  private particles!: THREE.Points;
  private particlePositions!: Float32Array;
  private particleSeeds!: Float32Array;
  private particleCount = 480;
  private currentBehavior: ParticleBehavior = 'energy';

  private eraGroups = new Map<EraId, BuiltEraEnvironment>();
  private interactiveEntries = new Map<string, InteractiveEntry>();
  private hitMeshesByEra = new Map<EraId, THREE.Mesh[]>();

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(0, 0);
  private pointerNorm = { x: 0, y: 0 };
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;

  private currentEra: EraId = 'facility';
  private hoveredObjectId: string | null = null;
  private selectedObjectId: string | null = null;

  private activationLevel = { value: 0 };
  private portalOpen = { value: 0 };
  private reducedMotion = false;
  private quality: GraphicsQuality = 'auto';

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private activeCameraTween: gsap.core.Tween | null = null;
  private activeTransitionTl: gsap.core.Timeline | null = null;

  private boundResize!: () => void;
  private boundPointerMove!: (e: PointerEvent) => void;
  private boundPointerDown!: (e: PointerEvent) => void;
  private boundPointerUp!: (e: PointerEvent) => void;
  private boundContextLost!: (e: Event) => void;
  private boundContextRestored!: () => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    this.raycaster.layers.set(1);
    this.init();
  }

  private init(): void {
    try {
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;

      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance'
      });
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;
      this.renderer.setSize(width, height);
      this.applyPixelRatio();
      this.renderer.shadowMap.enabled = !this.isSoftwareGl;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();

      // Mandatory Studio Environment Reflection (RoomEnvironment)
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      const facilityAtmos = ERA_MAP.facility.atmosphere;
      this.fog = new THREE.FogExp2(facilityAtmos.fogColor, facilityAtmos.fogDensity);
      this.scene.fog = this.fog;

      this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 240);
      this.camera.position.set(...facilityAtmos.cameraPosition);
      this.camera.layers.enable(0);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = !this.isSoftwareGl;
      this.controls.dampingFactor = 0.06;
      this.controls.minDistance = 4.2;
      this.controls.maxDistance = 32;
      this.controls.minPolarAngle = 0.22;
      this.controls.maxPolarAngle = Math.PI * 0.485;
      this.controls.target.set(...facilityAtmos.cameraTarget);
      this.controls.update();

      // Cancel scripted camera transitions if user grabs the camera
      this.controls.addEventListener('start', () => {
        this.callbacks.onFirstInteraction();
        if (this.activeCameraTween) {
          this.activeCameraTween.kill();
          this.activeCameraTween = null;
        }
      });

      this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
      this.buildSkyDome(facilityAtmos.skyTop, facilityAtmos.skyHorizon, facilityAtmos.skyBottom);
      this.buildLighting(facilityAtmos);
      this.buildParticles();

      // Build Time Machine Hub
      this.timeMachine = buildTimeMachineRig(this.textures, this.isSoftwareGl, (id, grp, size, offset) =>
        this.registerInteractiveObject('facility', id, grp, size, offset)
      );
      this.scene.add(this.timeMachine.root);
      this.eraGroups.set('facility', {
        group: this.timeMachine.root,
        update: () => {}
      });

      // Build Facility floor ring beyond plinth
      const facilityFloor = new THREE.Mesh(
        new THREE.CircleGeometry(46, 48),
        new THREE.MeshStandardMaterial({
          map: this.textures.techGrid,
          color: 0x0e1726,
          roughness: 0.78,
          metalness: 0.35
        })
      );
      facilityFloor.rotation.x = -Math.PI / 2;
      facilityFloor.position.y = -0.02;
      facilityFloor.receiveShadow = true;
      this.timeMachine.root.add(facilityFloor);

      // Pre-build all 10 historical era environments once (hidden initially) for seamless zero-GC switching
      ERAS.forEach((era) => {
        if (era.id === 'facility') return;
        const built = buildEraEnvironment(era.id, this.textures, (id, grp, size, offset) =>
          this.registerInteractiveObject(era.id, id, grp, size, offset)
        );
        built.group.visible = false;
        this.scene.add(built.group);
        this.eraGroups.set(era.id, built);
      });

      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }

      this.bindEvents();
      this.callbacks.onReady();
      this.tick();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebGL initialization failed';
      this.callbacks.onWebGLUnavailable(msg);
    }
  }

  private applyPixelRatio(): void {
    if (!this.renderer) return;
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      return;
    }
    const maxCap = this.quality === 'balanced' ? 1.25 : this.isMobile ? 1.5 : 2.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxCap));
  }

  private buildSkyDome(top: string, horizon: string, bottom: string): void {
    this.skyUniforms = {
      uTop: { value: new THREE.Color(top) },
      uHorizon: { value: new THREE.Color(horizon) },
      uBottom: { value: new THREE.Color(bottom) }
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uBottom;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = h >= 0.0
            ? mix(uHorizon, uTop, pow(clamp(h, 0.0, 1.0), 0.65))
            : mix(uHorizon, uBottom, pow(clamp(-h, 0.0, 1.0), 0.65));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 28, 20), skyMat);
    this.scene.add(dome);
  }

  private buildLighting(atmos: (typeof ERAS)[0]['atmosphere']): void {
    this.keyLight = new THREE.DirectionalLight(atmos.keyLightColor, atmos.keyLightIntensity);
    this.keyLight.position.set(...atmos.keyLightPosition);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 65;
    this.keyLight.shadow.camera.left = -20;
    this.keyLight.shadow.camera.right = 20;
    this.keyLight.shadow.camera.top = 20;
    this.keyLight.shadow.camera.bottom = -20;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.hemiLight = new THREE.HemisphereLight(
      atmos.hemiSkyColor,
      atmos.hemiGroundColor,
      atmos.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight(atmos.rimLightColor, atmos.rimLightIntensity);
    this.rimLight.position.set(-14, 10, -16);
    this.scene.add(this.rimLight);

    this.coreLight = new THREE.PointLight(0x38bdf8, 3.2, 22);
    this.coreLight.position.set(0, 2.8, 0);
    this.scene.add(this.coreLight);
  }

  private buildParticles(): void {
    this.particleCount = this.isSoftwareGl || this.isMobile ? 220 : 480;
    this.particlePositions = new Float32Array(this.particleCount * 3);
    this.particleSeeds = new Float32Array(this.particleCount);
    for (let i = 0; i < this.particleCount; i++) {
      this.particlePositions[i * 3] = (Math.random() - 0.5) * 44;
      this.particlePositions[i * 3 + 1] = Math.random() * 14 + 0.3;
      this.particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
      this.particleSeeds[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      map: this.textures.particleGlow,
      size: 0.28,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  private registerInteractiveObject(
    eraId: EraId,
    objectId: string,
    group: THREE.Group,
    hitBoxSize: [number, number, number],
    centerOffset: [number, number, number] = [0, 1, 0]
  ): void {
    const hitGeo = new THREE.BoxGeometry(hitBoxSize[0], hitBoxSize[1], hitBoxSize[2]);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(centerOffset[0], centerOffset[1], centerOffset[2]);
    hitMesh.layers.set(1);
    hitMesh.userData.objectId = objectId;
    group.add(hitMesh);

    const ringRadius = Math.max(0.9, Math.min(3.6, Math.max(hitBoxSize[0], hitBoxSize[2]) * 0.42));
    const beaconMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ERA_MAP[eraId].atmosphere.accentHex),
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(ringRadius * 0.88, ringRadius, 36),
      beaconMat
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.set(centerOffset[0], 0.05, centerOffset[2]);
    if (eraId === 'facility' && objectId === 'facility-core') {
      beaconRing.visible = false;
    }
    group.add(beaconRing);

    this.interactiveEntries.set(objectId, { objectId, eraId, group, hitMesh, beaconRing });
    const list = this.hitMeshesByEra.get(eraId) || [];
    list.push(hitMesh);
    this.hitMeshesByEra.set(eraId, list);
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;

    this.boundResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this.boundResize);

    this.boundPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointerNorm.x = this.pointer.x;
      this.pointerNorm.y = this.pointer.y;

      const now = performance.now();
      if (now - this.lastHoverCheck < 50) return;
      this.lastHoverCheck = now;
      this.performRaycastHover();
    };

    this.boundPointerDown = (e: PointerEvent) => {
      this.callbacks.onFirstInteraction();
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
    };

    this.boundPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6) return; // Was an orbit drag, not a click/tap
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.performRaycastClick();
    };

    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
    };

    this.boundContextRestored = () => {
      this.tick();
    };

    canvas.addEventListener('pointermove', this.boundPointerMove);
    canvas.addEventListener('pointerdown', this.boundPointerDown);
    canvas.addEventListener('pointerup', this.boundPointerUp);
    canvas.addEventListener('webglcontextlost', this.boundContextLost);
    canvas.addEventListener('webglcontextrestored', this.boundContextRestored);
  }

  private performRaycastHover(): void {
    const targets = this.hitMeshesByEra.get(this.currentEra);
    if (!targets || targets.length === 0) {
      if (this.hoveredObjectId) {
        this.hoveredObjectId = null;
        this.renderer.domElement.style.cursor = 'grab';
        this.callbacks.onHoverObject(null);
      }
      return;
    }
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(targets, false);
    const hitId = hits.length > 0 ? (hits[0].object.userData.objectId as string) : null;
    if (hitId !== this.hoveredObjectId) {
      this.hoveredObjectId = hitId;
      this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      this.callbacks.onHoverObject(hitId);
    }
  }

  private performRaycastClick(): void {
    const targets = this.hitMeshesByEra.get(this.currentEra);
    if (!targets || targets.length === 0) return;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.objectId as string;
      this.selectedObjectId = id;
      this.callbacks.onSelectObject(id);
      this.focusObject(id);
    }
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
  }

  public setQuality(quality: GraphicsQuality): void {
    this.quality = quality;
    this.applyPixelRatio();
  }

  public setSelectedObjectId(objectId: string | null): void {
    this.selectedObjectId = objectId;
  }

  public focusObject(objectId: string): void {
    const obj = OBJECT_MAP[objectId];
    const entry = this.interactiveEntries.get(objectId);
    if (!obj || !entry) return;

    entry.group.getWorldPosition(_vec3Tmp);
    const targetCamPos = {
      x: _vec3Tmp.x + obj.focusOffset[0],
      y: Math.max(1.4, _vec3Tmp.y + obj.focusOffset[1]),
      z: _vec3Tmp.z + obj.focusOffset[2]
    };

    if (this.activeCameraTween) {
      this.activeCameraTween.kill();
    }

    const dur = this.reducedMotion ? 0.05 : 1.05;
    gsap.to(this.controls.target, {
      x: _vec3Tmp.x,
      y: _vec3Tmp.y + 1.2,
      z: _vec3Tmp.z,
      duration: dur,
      ease: 'power3.out'
    });
    this.activeCameraTween = gsap.to(this.camera.position, {
      x: targetCamPos.x,
      y: targetCamPos.y,
      z: targetCamPos.z,
      duration: dur,
      ease: 'power3.out',
      onComplete: () => {
        this.activeCameraTween = null;
      }
    });
  }

  public resetCameraToEra(eraId?: EraId): void {
    const atmos = ERA_MAP[eraId || this.currentEra].atmosphere;
    if (this.activeCameraTween) this.activeCameraTween.kill();
    const dur = this.reducedMotion ? 0.05 : 1.0;
    gsap.to(this.controls.target, {
      x: atmos.cameraTarget[0],
      y: atmos.cameraTarget[1],
      z: atmos.cameraTarget[2],
      duration: dur,
      ease: 'power2.out'
    });
    this.activeCameraTween = gsap.to(this.camera.position, {
      x: atmos.cameraPosition[0],
      y: atmos.cameraPosition[1],
      z: atmos.cameraPosition[2],
      duration: dur,
      ease: 'power2.out',
      onComplete: () => {
        this.activeCameraTween = null;
      }
    });
  }

  public pulseActivationOnly(): void {
    const dur = this.reducedMotion ? 0.2 : 1.4;
    gsap.killTweensOf(this.activationLevel);
    gsap.killTweensOf(this.portalOpen);
    gsap
      .timeline()
      .to(this.activationLevel, { value: 1, duration: dur * 0.5, ease: 'power2.in' })
      .to(this.portalOpen, { value: 1, duration: dur * 0.45, ease: 'power3.out' }, '<0.15')
      .to(this.portalOpen, { value: 0.35, duration: dur * 0.6, ease: 'power2.out' })
      .to(this.activationLevel, { value: 0.25, duration: dur * 0.6, ease: 'power2.out' }, '<');
  }

  public transitionToEra(targetEraId: EraId, focusObjId?: string): void {
    if (targetEraId === this.currentEra) {
      if (focusObjId) this.focusObject(focusObjId);
      else this.resetCameraToEra(targetEraId);
      return;
    }

    if (this.activeTransitionTl) {
      this.activeTransitionTl.kill();
    }
    if (this.activeCameraTween) {
      this.activeCameraTween.kill();
      this.activeCameraTween = null;
    }

    const prevEraId = this.currentEra;
    const nextAtmos = ERA_MAP[targetEraId].atmosphere;
    const accentColor = new THREE.Color(nextAtmos.accentHex);

    this.callbacks.onTransitionState(true, targetEraId);
    this.selectedObjectId = focusObjId ?? null;
    this.hoveredObjectId = null;

    if (this.reducedMotion) {
      this.eraGroups.forEach((built, id) => {
        built.group.visible = id === targetEraId;
        built.group.scale.setScalar(1);
      });
      this.applyAtmosphereInstant(nextAtmos, accentColor);
      this.currentEra = targetEraId;
      this.currentBehavior = nextAtmos.particleBehavior;
      if (focusObjId) this.focusObject(focusObjId);
      else this.resetCameraToEra(targetEraId);
      this.callbacks.onTransitionState(false, targetEraId);
      return;
    }

    const skyTopTarget = new THREE.Color(nextAtmos.skyTop);
    const skyHorTarget = new THREE.Color(nextAtmos.skyHorizon);
    const skyBotTarget = new THREE.Color(nextAtmos.skyBottom);
    const fogTarget = new THREE.Color(nextAtmos.fogColor);
    const keyTarget = new THREE.Color(nextAtmos.keyLightColor);
    const hSkyTarget = new THREE.Color(nextAtmos.hemiSkyColor);
    const hGndTarget = new THREE.Color(nextAtmos.hemiGroundColor);
    const rimTarget = new THREE.Color(nextAtmos.rimLightColor);
    const partTarget = new THREE.Color(nextAtmos.particleColor);

    const tl = gsap.timeline({
      onComplete: () => {
        this.activeTransitionTl = null;
        this.callbacks.onTransitionState(false, targetEraId);
        if (focusObjId) {
          this.focusObject(focusObjId);
        }
      }
    });
    this.activeTransitionTl = tl;

    // Phase 1: Spin up core & open temporal portal (when leaving hub or jumping)
    tl.to(this.activationLevel, { value: 1, duration: 0.55, ease: 'power2.in' }, 0)
      .to(this.portalOpen, { value: 1, duration: 0.55, ease: 'power3.out' }, 0.1)
      .to(
        this.timeMachine.portalUniforms.uColor.value,
        { r: accentColor.r, g: accentColor.g, b: accentColor.b, duration: 0.6 },
        0.1
      )
      .to(
        this.camera.position,
        {
          x: prevEraId === 'facility' ? 0 : this.camera.position.x * 0.72,
          y: prevEraId === 'facility' ? 3.2 : this.camera.position.y + 1.5,
          z: prevEraId === 'facility' ? 7.2 : this.camera.position.z * 0.72,
          duration: 0.65,
          ease: 'power2.inOut'
        },
        0
      );

    // Phase 2: Cross-fade atmosphere, lighting, fog, and swap environment geometry cleanly
    tl.call(
      () => {
        this.eraGroups.forEach((built, id) => {
          gsap.killTweensOf(built.group.scale);
          if (id === targetEraId) {
            built.group.visible = true;
            built.group.scale.set(0.94, 0.94, 0.94);
            gsap.to(built.group.scale, { x: 1, y: 1, z: 1, duration: 0.85, ease: 'power3.out' });
          } else {
            built.group.visible = false;
            built.group.scale.set(1, 1, 1);
          }
        });
        this.currentEra = targetEraId;
        this.currentBehavior = nextAtmos.particleBehavior;
      },
      undefined,
      0.65
    );

    // Smoothly morph Sky, Fog, Lights, and Particles
    const morphDuration = 0.95;
    tl.to(this.skyUniforms.uTop.value, { r: skyTopTarget.r, g: skyTopTarget.g, b: skyTopTarget.b, duration: morphDuration }, 0.45)
      .to(this.skyUniforms.uHorizon.value, { r: skyHorTarget.r, g: skyHorTarget.g, b: skyHorTarget.b, duration: morphDuration }, 0.45)
      .to(this.skyUniforms.uBottom.value, { r: skyBotTarget.r, g: skyBotTarget.g, b: skyBotTarget.b, duration: morphDuration }, 0.45)
      .to(this.fog.color, { r: fogTarget.r, g: fogTarget.g, b: fogTarget.b, duration: morphDuration }, 0.45)
      .to(this.fog, { density: nextAtmos.fogDensity, duration: morphDuration }, 0.45)
      .to(this.keyLight.color, { r: keyTarget.r, g: keyTarget.g, b: keyTarget.b, duration: morphDuration }, 0.45)
      .to(this.keyLight, { intensity: nextAtmos.keyLightIntensity, duration: morphDuration }, 0.45)
      .to(this.keyLight.position, {
        x: nextAtmos.keyLightPosition[0],
        y: nextAtmos.keyLightPosition[1],
        z: nextAtmos.keyLightPosition[2],
        duration: morphDuration
      }, 0.45)
      .to(this.hemiLight.color, { r: hSkyTarget.r, g: hSkyTarget.g, b: hSkyTarget.b, duration: morphDuration }, 0.45)
      .to(this.hemiLight.groundColor, { r: hGndTarget.r, g: hGndTarget.g, b: hGndTarget.b, duration: morphDuration }, 0.45)
      .to(this.hemiLight, { intensity: nextAtmos.hemiIntensity, duration: morphDuration }, 0.45)
      .to(this.rimLight.color, { r: rimTarget.r, g: rimTarget.g, b: rimTarget.b, duration: morphDuration }, 0.45)
      .to(this.rimLight, { intensity: nextAtmos.rimLightIntensity, duration: morphDuration }, 0.45)
      .to(this.coreLight, { intensity: targetEraId === 'facility' ? 3.2 : 0.0, duration: 0.6 }, 0.5)
      .to((this.particles.material as THREE.PointsMaterial).color, {
        r: partTarget.r,
        g: partTarget.g,
        b: partTarget.b,
        duration: morphDuration
      }, 0.45);

    // Phase 3: Settle camera and calm portal
    tl.to(
      this.controls.target,
      {
        x: nextAtmos.cameraTarget[0],
        y: nextAtmos.cameraTarget[1],
        z: nextAtmos.cameraTarget[2],
        duration: 0.95,
        ease: 'power3.out'
      },
      0.65
    )
      .to(
        this.camera.position,
        {
          x: nextAtmos.cameraPosition[0],
          y: nextAtmos.cameraPosition[1],
          z: nextAtmos.cameraPosition[2],
          duration: 0.95,
          ease: 'power3.out'
        },
        0.65
      )
      .to(this.portalOpen, { value: 0, duration: 0.55, ease: 'power2.out' }, 0.95)
      .to(this.activationLevel, { value: 0, duration: 0.6, ease: 'power2.out' }, 0.95);
  }

  private applyAtmosphereInstant(atmos: (typeof ERAS)[0]['atmosphere'], accent: THREE.Color): void {
    this.skyUniforms.uTop.value.set(atmos.skyTop);
    this.skyUniforms.uHorizon.value.set(atmos.skyHorizon);
    this.skyUniforms.uBottom.value.set(atmos.skyBottom);
    this.fog.color.set(atmos.fogColor);
    this.fog.density = atmos.fogDensity;
    this.keyLight.color.set(atmos.keyLightColor);
    this.keyLight.intensity = atmos.keyLightIntensity;
    this.keyLight.position.set(...atmos.keyLightPosition);
    this.hemiLight.color.set(atmos.hemiSkyColor);
    this.hemiLight.groundColor.set(atmos.hemiGroundColor);
    this.hemiLight.intensity = atmos.hemiIntensity;
    this.rimLight.color.set(atmos.rimLightColor);
    this.rimLight.intensity = atmos.rimLightIntensity;
    this.coreLight.intensity = this.currentEra === 'facility' ? 3.2 : 0.0;
    (this.particles.material as THREE.PointsMaterial).color.set(atmos.particleColor);
    this.timeMachine.portalUniforms.uColor.value.copy(accent);
    this.activationLevel.value = 0;
    this.portalOpen.value = 0;
  }

  private updateParticles(elapsed: number, delta: number): void {
    const pos = this.particlePositions;
    const seeds = this.particleSeeds;
    const behavior = this.currentBehavior;
    const speedScale = this.reducedMotion ? 0.15 : 1.0 + this.activationLevel.value * 2.4;

    for (let i = 0; i < this.particleCount; i++) {
      const idx = i * 3;
      const s = seeds[i];
      if (behavior === 'sand' || behavior === 'dust') {
        pos[idx] += delta * 2.4 * speedScale;
        pos[idx + 1] += Math.sin(elapsed * 1.4 + s) * delta * 0.25;
        if (pos[idx] > 22) pos[idx] = -22;
      } else if (behavior === 'steam' || behavior === 'embers' || behavior === 'ash') {
        pos[idx + 1] += delta * (behavior === 'ash' ? -0.7 : 1.15) * speedScale;
        pos[idx] += Math.cos(elapsed * 0.9 + s) * delta * 0.35;
        if (pos[idx + 1] > 14) pos[idx + 1] = 0.3;
        if (pos[idx + 1] < 0.2) pos[idx + 1] = 13.5;
      } else if (behavior === 'orbital' || behavior === 'data' || behavior === 'energy') {
        const angle = delta * 0.22 * speedScale;
        const x = pos[idx];
        const z = pos[idx + 2];
        pos[idx] = x * Math.cos(angle) - z * Math.sin(angle);
        pos[idx + 2] = x * Math.sin(angle) + z * Math.cos(angle);
        pos[idx + 1] += Math.sin(elapsed * 1.5 + s) * delta * 0.25;
      } else {
        pos[idx] += Math.sin(elapsed * 0.6 + s) * delta * 0.25;
        pos[idx + 1] += Math.cos(elapsed * 0.8 + s) * delta * 0.18;
      }
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
  }

  private updateBeacons(elapsed: number): void {
    this.interactiveEntries.forEach((entry) => {
      if (entry.eraId !== this.currentEra) return;
      const isSelected = entry.objectId === this.selectedObjectId;
      const isHovered = entry.objectId === this.hoveredObjectId;
      const mat = entry.beaconRing.material as THREE.MeshBasicMaterial;

      if (isSelected) {
        mat.opacity = 0.88;
        _colorTmp.set('#ffffff');
        mat.color.copy(_colorTmp);
        entry.beaconRing.scale.setScalar(1.08 + Math.sin(elapsed * 4) * 0.04);
      } else if (isHovered) {
        mat.opacity = 0.72;
        _colorTmp.set(ERA_MAP[entry.eraId].atmosphere.accentHex);
        mat.color.copy(_colorTmp);
        entry.beaconRing.scale.setScalar(1.06);
      } else {
        mat.opacity = 0.28 + Math.sin(elapsed * 2.2) * 0.08;
        _colorTmp.set(ERA_MAP[entry.eraId].atmosphere.accentHex);
        mat.color.copy(_colorTmp);
        entry.beaconRing.scale.setScalar(1.0);
      }
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const rawDelta = this.clock.getDelta();
    const delta = Math.min(rawDelta, 0.08);
    const elapsed = this.clock.getElapsedTime();

    if (this.currentEra === 'facility' || this.portalOpen.value > 0.01) {
      this.timeMachine.update(
        elapsed,
        this.reducedMotion ? delta * 0.15 : delta,
        this.activationLevel.value,
        this.portalOpen.value,
        this.pointerNorm.x,
        this.pointerNorm.y
      );
    }

    const activeBuilt = this.eraGroups.get(this.currentEra);
    if (activeBuilt && !this.reducedMotion) {
      activeBuilt.update(elapsed, delta);
    }

    this.updateParticles(elapsed, delta);
    this.updateBeacons(elapsed);
    this.controls.update();

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    if (this.activeCameraTween) this.activeCameraTween.kill();
    if (this.activeTransitionTl) this.activeTransitionTl.kill();

    window.removeEventListener('resize', this.boundResize);
    if (this.renderer?.domElement) {
      const c = this.renderer.domElement;
      c.removeEventListener('pointermove', this.boundPointerMove);
      c.removeEventListener('pointerdown', this.boundPointerDown);
      c.removeEventListener('pointerup', this.boundPointerUp);
      c.removeEventListener('webglcontextlost', this.boundContextLost);
      c.removeEventListener('webglcontextrestored', this.boundContextRestored);
    }

    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.textures?.dispose();
    this.controls?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement?.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
