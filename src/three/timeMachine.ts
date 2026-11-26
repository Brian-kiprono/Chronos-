import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface TimeMachineRig {
  root: THREE.Group;
  rings: THREE.Group[];
  coreMesh: THREE.Mesh;
  crystalShell: THREE.Mesh;
  portalDisc: THREE.Mesh;
  coreUniforms: {
    uTime: { value: number };
    uActivation: { value: number };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
  };
  portalUniforms: {
    uTime: { value: number };
    uOpen: { value: number };
    uColor: { value: THREE.Color };
  };
  pylonBeams: THREE.Mesh[];
  pulseRing: THREE.Mesh;
  orbitalNodes: THREE.Group;
  update: (elapsed: number, delta: number, activation: number, portalOpen: number, pointerX: number, pointerY: number) => void;
}

export function buildTimeMachineRig(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
  registerInteractive?: (id: string, group: THREE.Group, hitBoxSize: [number, number, number], centerOffset?: [number, number, number]) => void
): TimeMachineRig {
  const root = new THREE.Group();

  // Materials with varied PBR roughness & metalness
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x0b101b,
    roughness: 0.72,
    metalness: 0.22
  });

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    metalness: 0.92,
    roughness: 0.24,
    anisotropy: 0.75,
    clearcoat: 0.25
  });

  const brushedBrassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a74a,
    metalness: 0.95,
    roughness: 0.2,
    anisotropy: 0.85,
    clearcoat: 0.3
  });

  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.0,
    roughness: 0.2,
    metalness: 0.1
  });

  // 1. Stepped Chamber Plinth + Meridian Dial
  const plinthGroup = new THREE.Group();
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.35, 48), obsidianMat);
  baseDisc.position.y = 0.175;
  baseDisc.receiveShadow = true;
  plinthGroup.add(baseDisc);

  const midTier = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 0.28, 48), titaniumMat);
  midTier.position.y = 0.49;
  midTier.receiveShadow = true;
  midTier.castShadow = true;
  plinthGroup.add(midTier);

  const dialMat = new THREE.MeshStandardMaterial({
    map: textures.astrolabeDial,
    roughness: 0.4,
    metalness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const dialPlate = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 0.04, 48), dialMat);
  dialPlate.position.y = 0.65;
  dialPlate.receiveShadow = true;
  plinthGroup.add(dialPlate);

  const plinthGlowRing = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.04, 12, 64), cyanGlowMat);
  plinthGlowRing.rotation.x = Math.PI / 2;
  plinthGlowRing.position.y = 0.37;
  plinthGroup.add(plinthGlowRing);

  root.add(plinthGroup);

  // 2. Six Orbital Stabilization Pylons + Overhead Vault Ribs
  const pylonBeams: THREE.Mesh[] = [];
  const pylonGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const pylon = new THREE.Group();
    pylon.position.set(Math.cos(angle) * 4.9, 0, Math.sin(angle) * 4.9);
    pylon.rotation.y = -angle + Math.PI / 2;

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.85), obsidianMat);
    foot.position.y = 0.225;
    foot.castShadow = true;
    pylon.add(foot);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.42), titaniumMat);
    shaft.position.set(0, 1.9, -0.1);
    shaft.rotation.x = 0.14;
    shaft.castShadow = true;
    pylon.add(shaft);

    const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.55, 16), brushedBrassMat);
    emitter.position.set(0, 3.35, 0.12);
    emitter.rotation.x = -0.6;
    pylon.add(emitter);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 2.2, 10),
      cyanGlowMat.clone()
    );
    beam.position.set(0, 2.95, 1.05);
    beam.rotation.x = 1.15;
    pylon.add(beam);
    pylonBeams.push(beam);

    // Overhead observatory rib arching outward
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.2, -0.35),
      new THREE.Vector3(0, 6.2, -2.5),
      new THREE.Vector3(0, 8.0, -5.4)
    ]);
    const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 16, 0.14, 8, false), obsidianMat);
    pylon.add(archMesh);

    pylonGroup.add(pylon);
  }
  root.add(pylonGroup);

  // 3. Gimbal Assembly (3 independently rotating composite rings + instanced Vernier teeth)
  const machineCenterY = 2.65;
  const gimbalHolder = new THREE.Group();
  gimbalHolder.position.y = machineCenterY;
  root.add(gimbalHolder);

  const rings: THREE.Group[] = [];
  const ringConfigs = [
    { radius: 2.35, tube: 0.095, mat: titaniumMat, teeth: 36, tiltZ: 0.25 },
    { radius: 1.9, tube: 0.075, mat: brushedBrassMat, teeth: 28, tiltZ: -0.4 },
    { radius: 1.48, tube: 0.06, mat: titaniumMat, teeth: 24, tiltZ: 0.6 }
  ];

  // Beveled bracket profile for ExtrudeGeometry accents
  const bracketShape = new THREE.Shape();
  bracketShape.moveTo(-0.14, -0.07);
  bracketShape.lineTo(0.14, -0.07);
  bracketShape.lineTo(0.1, 0.09);
  bracketShape.lineTo(-0.1, 0.09);
  bracketShape.closePath();
  const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2
  });
  bracketGeo.center();

  const toothGeo = new THREE.BoxGeometry(0.05, 0.14, 0.08);
  const dummy = new THREE.Object3D();

  ringConfigs.forEach((cfg, idx) => {
    const ringGroup = new THREE.Group();
    ringGroup.rotation.z = cfg.tiltZ;

    const mainTorus = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 18, 84), cfg.mat);
    mainTorus.castShadow = true;
    ringGroup.add(mainTorus);

    // Subtle luminous inner conduit channel
    const channelTorus = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius - cfg.tube * 0.72, 0.018, 8, 72),
      cyanGlowMat
    );
    ringGroup.add(channelTorus);

    // Instanced calibration teeth around ring perimeter
    const inst = new THREE.InstancedMesh(toothGeo, brushedBrassMat, cfg.teeth);
    for (let t = 0; t < cfg.teeth; t++) {
      const a = (t / cfg.teeth) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * (cfg.radius + cfg.tube * 0.9), Math.sin(a) * (cfg.radius + cfg.tube * 0.9), 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.updateMatrix();
      inst.setMatrixAt(t, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    ringGroup.add(inst);

    // 4 cardinal machined brackets
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2;
      const bracket = new THREE.Mesh(bracketGeo, idx === 1 ? titaniumMat : brushedBrassMat);
      bracket.position.set(Math.cos(ba) * cfg.radius, Math.sin(ba) * cfg.radius, 0);
      bracket.rotation.z = ba;
      ringGroup.add(bracket);
    }

    gimbalHolder.add(ringGroup);
    rings.push(ringGroup);
  });

  // 4. Central Energy Core (Custom GLSL Shader + Refractive Crystal Shell)
  const coreUniforms = {
    uTime: { value: 0 },
    uActivation: { value: 0 },
    uColorA: { value: new THREE.Color('#0284c7') },
    uColorB: { value: new THREE.Color('#a855f7') }
  };

  const coreMat = new THREE.ShaderMaterial({
    uniforms: coreUniforms,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uActivation;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec3 p = position;
        float disp = sin(p.x * 5.0 + uTime * 2.5) * cos(p.y * 5.0 - uTime * 2.1) * (0.04 + uActivation * 0.08);
        p += normal * disp;
        vPos = p;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uActivation;
      uniform vec3 uColorA;
      uniform vec3 uColorB;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(0.0, dot(viewDir, normalize(vNormal))), 2.4);
        float wave = 0.5 + 0.5 * sin(vPos.y * 8.0 + uTime * 3.0 + sin(vPos.x * 6.0 - uTime * 2.0));
        vec3 base = mix(uColorA, uColorB, wave * 0.65 + fresnel * 0.35);
        vec3 hot = vec3(0.85, 0.97, 1.0);
        vec3 finalCol = mix(base, hot, fresnel * 0.55 + uActivation * 0.4);
        gl_FragColor = vec4(finalCol * (1.05 + uActivation * 0.9), 1.0);
      }
    `
  });

  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 4), coreMat);
  gimbalHolder.add(coreMesh);

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.06,
    metalness: 0.0,
    ior: 1.65,
    thickness: 1.2,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.32 : 1.0,
    clearcoat: 1.0,
    depthWrite: false
  });
  const crystalShell = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 2), crystalMat);
  crystalShell.renderOrder = 3;
  gimbalHolder.add(crystalShell);

  // 5. Orbital Floating Nodes
  const orbitalNodes = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const node = new THREE.Group();
    node.position.set(Math.cos(a) * 2.85, Math.sin(a * 2) * 0.35, Math.sin(a) * 2.85);
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), brushedBrassMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 8, 24), cyanGlowMat);
    halo.rotation.x = Math.PI / 2;
    node.add(body, halo);
    orbitalNodes.add(node);
  }
  gimbalHolder.add(orbitalNodes);

  // 6. Temporal Portal Aperture Shader Disc
  const portalUniforms = {
    uTime: { value: 0 },
    uOpen: { value: 0 },
    uColor: { value: new THREE.Color('#38bdf8') }
  };
  const portalMat = new THREE.ShaderMaterial({
    uniforms: portalUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpen;
      uniform vec3 uColor;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float angle = atan(p.y, p.x);
        float spiral = sin(angle * 6.0 - r * 14.0 + uTime * 5.0) * 0.5 + 0.5;
        float ring = smoothstep(0.95, 0.72, r) * smoothstep(0.05, 0.35, r);
        float edgeGlow = exp(-abs(r - 0.82) * 14.0) * 1.4;
        float alpha = (ring * (0.35 + spiral * 0.65) + edgeGlow) * uOpen;
        vec3 col = mix(uColor, vec3(0.95, 0.98, 1.0), edgeGlow * 0.7 + spiral * 0.25);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
      }
    `
  });
  const portalDisc = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), portalMat);
  portalDisc.renderOrder = 4;
  portalDisc.visible = false;
  gimbalHolder.add(portalDisc);

  // 7. Ground Energy Pulse Ring
  const pulseRing = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 1.55, 64),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.68;
  root.add(pulseRing);

  // Register clickable objects inside the Facility Hub
  if (registerInteractive) {
    registerInteractive('facility-core', gimbalHolder, [4.6, 4.6, 4.6], [0, 0, 0]);

    // Celestial Meridian Dial interactive stand
    const dialStand = new THREE.Group();
    dialStand.position.set(4.8, 0, 3.6);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.95, 20), obsidianMat);
    ped.position.y = 0.475;
    ped.castShadow = true;
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 12, 36), brushedBrassMat);
    brassRing.position.y = 1.38;
    brassRing.rotation.x = Math.PI / 3;
    const innerDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 32), dialMat);
    innerDisc.position.y = 1.38;
    innerDisc.rotation.x = Math.PI / 3;
    dialStand.add(ped, brassRing, innerDisc);
    root.add(dialStand);
    registerInteractive('facility-astrolabe', dialStand, [1.5, 2.0, 1.5], [0, 1.0, 0]);
  }

  return {
    root,
    rings,
    coreMesh,
    crystalShell,
    portalDisc,
    coreUniforms,
    portalUniforms,
    pylonBeams,
    pulseRing,
    orbitalNodes,
    update: (elapsed, delta, activation, portalOpen, pointerX, pointerY) => {
      coreUniforms.uTime.value = elapsed;
      coreUniforms.uActivation.value = activation;
      portalUniforms.uTime.value = elapsed;
      portalUniforms.uOpen.value = portalOpen;
      portalDisc.visible = portalOpen > 0.01;
      const portalScale = 0.25 + portalOpen * 1.15;
      portalDisc.scale.setScalar(portalScale);

      const speedMul = 1.0 + activation * 5.2;
      rings[0].rotation.y += delta * 0.42 * speedMul;
      rings[0].rotation.x = Math.sin(elapsed * 0.35) * 0.22 + pointerY * 0.14;
      rings[1].rotation.x += delta * 0.58 * speedMul;
      rings[1].rotation.y = Math.cos(elapsed * 0.28) * 0.3 + pointerX * 0.18;
      rings[2].rotation.z += delta * 0.78 * speedMul;
      rings[2].rotation.y -= delta * 0.35 * speedMul;

      coreMesh.rotation.y += delta * (0.6 + activation * 2.5);
      crystalShell.rotation.y -= delta * (0.35 + activation * 1.2);
      crystalShell.rotation.x = Math.sin(elapsed * 0.6) * 0.18;

      orbitalNodes.rotation.y += delta * (0.35 + activation * 1.6);
      orbitalNodes.children.forEach((child, i) => {
        child.position.y = Math.sin(elapsed * 1.5 + i) * 0.32;
        child.rotation.y += delta * 1.1;
      });

      const pulsePhase = (elapsed * (0.45 + activation * 0.9)) % 1;
      pulseRing.scale.setScalar(0.85 + pulsePhase * 1.85);
      (pulseRing.material as THREE.MeshBasicMaterial).opacity = (1 - pulsePhase) * (0.35 + activation * 0.45);

      pylonBeams.forEach((beam, idx) => {
        const mat = beam.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 1.4 + activation * 3.5 + Math.sin(elapsed * 3 + idx) * 0.35;
      });
    }
  };
}
