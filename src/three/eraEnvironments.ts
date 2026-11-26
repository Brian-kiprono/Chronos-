import * as THREE from 'three';
import type { EraId } from '../types/chronos';
import type { ProceduralTextureSet } from './textures';

export type RegisterInteractiveFn = (
  objectId: string,
  group: THREE.Group,
  hitBoxSize: [number, number, number],
  centerOffset?: [number, number, number]
) => void;

export interface BuiltEraEnvironment {
  group: THREE.Group;
  update: (elapsed: number, delta: number) => void;
}

function addContactShadow(
  parent: THREE.Object3D,
  textures: ProceduralTextureSet,
  radiusX: number,
  radiusZ: number,
  y = 0.025
): void {
  const mat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  parent.add(mesh);
}

function createTerrainMesh(
  size: number,
  segments: number,
  color: number,
  roughness: number,
  heightFn: (x: number, z: number) => number,
  map?: THREE.Texture
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, heightFn(x, z));
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.04,
    map: map ?? null
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createMountainRing(radius: number, count: number, color: number, maxH: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.04, flatShading: true });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.08;
    const h = maxH * (0.55 + ((i * 37) % 10) / 18);
    const r = 8 + ((i * 19) % 9);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat);
    cone.position.set(Math.cos(a) * radius, h * 0.42 - 1.5, Math.sin(a) * radius);
    cone.rotation.y = i * 0.7;
    group.add(cone);
  }
  return group;
}

// ---------------------------------------------------------------------------
// 1. PREHISTORIC EARTH
// ---------------------------------------------------------------------------
function buildPrehistoric(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const terrain = createTerrainMesh(130, 56, 0x3b5936, 0.95, (x, z) => {
    const d = Math.hypot(x, z);
    if (d < 11) return -0.05;
    return Math.sin(x * 0.09) * Math.cos(z * 0.09) * 1.4 + Math.max(0, (d - 16) * 0.14);
  });
  group.add(terrain);
  group.add(createMountainRing(52, 22, 0x2f4338, 18));

  // Winding prehistoric river
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c6e78,
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 0.85
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(14, 110, 12, 24), waterMat);
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = 0.28;
  river.position.set(12, 0.04, 0);
  group.add(river);

  // Instanced conifers around valley perimeter
  const treeCount = 46;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.8, 7);
  const foliageGeo = new THREE.ConeGeometry(1.35, 3.8, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f5e32, roughness: 0.85 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crowns = new THREE.InstancedMesh(foliageGeo, leafMat, treeCount);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const a = (i / treeCount) * Math.PI * 2;
    const rad = 16 + ((i * 17) % 24);
    const tx = Math.cos(a) * rad;
    const tz = Math.sin(a) * rad;
    const s = 0.85 + ((i * 13) % 10) * 0.04;
    dummy.position.set(tx, 0.9 * s, tz);
    dummy.scale.setScalar(s);
    dummy.rotation.y = i;
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, 2.9 * s, tz);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.32 + (i % 5) * 0.015, 0.36, 0.25 + (i % 4) * 0.03);
    crowns.setColorAt(i, tint);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks, crowns);

  // Object 1: Paleolithic Hearth & Timber Shelter
  const hearthGroup = new THREE.Group();
  hearthGroup.position.set(-4.2, 0, 3.2);
  addContactShadow(hearthGroup, textures, 2.6, 2.6);
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
  const hideMat = new THREE.MeshStandardMaterial({ color: 0x9c7b56, roughness: 0.92, side: THREE.DoubleSide });
  for (let p = 0; p < 7; p++) {
    const a = (p / 7) * Math.PI * 1.4 - 0.3;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 6), timberMat);
    pole.position.set(Math.cos(a) * 1.1 - 0.8, 1.35, Math.sin(a) * 1.1);
    pole.rotation.z = Math.cos(a) * 0.42;
    pole.rotation.x = -Math.sin(a) * 0.42;
    pole.castShadow = true;
    hearthGroup.add(pole);
  }
  const tent = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.5, 8, 1, true, 0, Math.PI * 1.55), hideMat);
  tent.position.set(-0.8, 1.25, 0);
  tent.rotation.y = 0.6;
  tent.castShadow = true;
  hearthGroup.add(tent);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 });
  for (let s = 0; s < 10; s++) {
    const a = (s / 10) * Math.PI * 2;
    const cobble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
    cobble.position.set(1.2 + Math.cos(a) * 0.58, 0.12, Math.sin(a) * 0.58);
    hearthGroup.add(cobble);
  }
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff7b00,
    emissive: 0xff5500,
    emissiveIntensity: 2.2,
    roughness: 0.3
  });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 7), flameMat);
  flame.position.set(1.2, 0.48, 0);
  hearthGroup.add(flame);
  const fireLight = new THREE.PointLight(0xff7722, 3.2, 10);
  fireLight.position.set(1.2, 1.1, 0);
  hearthGroup.add(fireLight);
  group.add(hearthGroup);
  reg('prehistoric-hearth', hearthGroup, [4.2, 2.8, 3.8], [0, 1.3, 0]);

  // Object 2: Flint-Knapping Lithic Cairn
  const toolsGroup = new THREE.Group();
  toolsGroup.position.set(3.8, 0, 4.6);
  addContactShadow(toolsGroup, textures, 1.5, 1.5);
  const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), stoneMat);
  boulder.scale.set(1.3, 0.55, 1.1);
  boulder.position.y = 0.42;
  boulder.castShadow = true;
  toolsGroup.add(boulder);
  const flintMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.1, clearcoat: 0.4 });
  for (let k = 0; k < 4; k++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 4), flintMat);
    blade.position.set((k - 1.5) * 0.28, 0.88, (k % 2) * 0.2 - 0.1);
    blade.rotation.set(0.9, k * 0.8, 0.4);
    toolsGroup.add(blade);
  }
  group.add(toolsGroup);
  reg('prehistoric-tools', toolsGroup, [2.2, 1.8, 2.2], [0, 0.7, 0]);

  // Object 3: Ochre Rock Art Sanctuary
  const monoGroup = new THREE.Group();
  monoGroup.position.set(-6.5, 0, -5.5);
  addContactShadow(monoGroup, textures, 2.6, 1.8);
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x7a6855, roughness: 0.92, flatShading: true });
  const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 1), cliffMat);
  mainRock.scale.set(1.4, 1.45, 0.65);
  mainRock.position.y = 2.1;
  mainRock.castShadow = true;
  monoGroup.add(mainRock);
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
  const muralPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), ochreMat);
  muralPanel.position.set(0, 2.0, 1.25);
  monoGroup.add(muralPanel);
  const sideRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), cliffMat);
  sideRock.position.set(2.1, 0.75, 0.3);
  monoGroup.add(sideRock);
  group.add(monoGroup);
  reg('prehistoric-monolith', monoGroup, [5.0, 4.4, 2.8], [0, 2.0, 0]);

  // Object 4: Steppe Mammoth Silhouette
  const mammothGroup = new THREE.Group();
  mammothGroup.position.set(6.8, 0, -4.2);
  mammothGroup.rotation.y = -0.7;
  addContactShadow(mammothGroup, textures, 2.4, 1.8);
  const furMat = new THREE.MeshStandardMaterial({ color: 0x4a3425, roughness: 0.94 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.32, metalness: 0.05 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 14), furMat);
  body.scale.set(1.35, 1.05, 0.95);
  body.position.set(0, 1.95, 0);
  body.castShadow = true;
  mammothGroup.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 12), furMat);
  head.position.set(1.45, 2.45, 0);
  head.castShadow = true;
  mammothGroup.add(head);
  for (let l = 0; l < 4; l++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 1.5, 10), furMat);
    leg.position.set(l < 2 ? 0.75 : -0.8, 0.75, l % 2 === 0 ? 0.55 : -0.55);
    leg.castShadow = true;
    mammothGroup.add(leg);
  }
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.05, 2.25, 0),
    new THREE.Vector3(2.45, 1.45, 0),
    new THREE.Vector3(2.25, 0.65, 0.1)
  ]);
  mammothGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.16, 8, false), furMat));
  [-0.36, 0.36].forEach((tz) => {
    const tuskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.8, 2.0, tz),
      new THREE.Vector3(2.7, 1.75, tz * 1.3),
      new THREE.Vector3(3.15, 2.45, tz * 1.1)
    ]);
    mammothGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 14, 0.08, 8, false), ivoryMat));
  });
  group.add(mammothGroup);
  reg('prehistoric-mammoth', mammothGroup, [4.6, 3.6, 2.6], [0.5, 1.7, 0]);

  return {
    group,
    update: (elapsed) => {
      const flicker = 0.88 + Math.sin(elapsed * 13) * 0.12 + Math.cos(elapsed * 7) * 0.08;
      flame.scale.set(1, flicker, 1);
      fireLight.intensity = 2.6 + flicker * 1.1;
    }
  };
}

// ---------------------------------------------------------------------------
// 2. ANCIENT EGYPT
// ---------------------------------------------------------------------------
function buildEgypt(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const desert = createTerrainMesh(140, 60, 0xd8a866, 0.9, (x, z) => {
    const d = Math.hypot(x, z);
    if (d < 12) return 0;
    return Math.sin(x * 0.08 + z * 0.04) * 1.15 + Math.cos(z * 0.07) * 0.7;
  });
  group.add(desert);

  // Distant secondary pyramid silhouette on horizon
  const limeMat = new THREE.MeshStandardMaterial({ map: textures.limestone, roughness: 0.82, metalness: 0.05 });
  const distantPyramid = new THREE.Mesh(new THREE.ConeGeometry(12, 15, 4), limeMat);
  distantPyramid.rotation.y = Math.PI / 4;
  distantPyramid.position.set(-28, 7.2, -32);
  group.add(distantPyramid);

  // Nile River channel
  const nileMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d5e7a,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 0.9
  });
  const nile = new THREE.Mesh(new THREE.PlaneGeometry(140, 12), nileMat);
  nile.rotation.x = -Math.PI / 2;
  nile.position.set(0, 0.03, 12.5);
  group.add(nile);

  // Object 1: Great Pyramid of Khufu
  const pyrGroup = new THREE.Group();
  pyrGroup.position.set(-5.5, 0, -6.5);
  addContactShadow(pyrGroup, textures, 6.2, 6.2);
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    metalness: 0.94,
    roughness: 0.18,
    anisotropy: 0.7,
    clearcoat: 0.4
  });
  const pyrBase = new THREE.Mesh(new THREE.ConeGeometry(6.4, 7.4, 4), limeMat);
  pyrBase.rotation.y = Math.PI / 4;
  pyrBase.position.y = 3.7;
  pyrBase.castShadow = true;
  pyrBase.receiveShadow = true;
  pyrGroup.add(pyrBase);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.3, 4), goldMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 6.95;
  pyrGroup.add(cap);
  const mortuaryEntry = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.5), limeMat);
  mortuaryEntry.position.set(0, 0.7, 4.4);
  pyrGroup.add(mortuaryEntry);
  group.add(pyrGroup);
  reg('egypt-pyramid', pyrGroup, [9.5, 8.0, 9.5], [0, 3.8, 0]);

  // Object 2: Great Sphinx
  const sphinxGroup = new THREE.Group();
  sphinxGroup.position.set(3.2, 0, 2.2);
  sphinxGroup.rotation.y = -0.35;
  addContactShadow(sphinxGroup, textures, 2.8, 1.6);
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xc99c5e, roughness: 0.88 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 1.8), sandstoneMat);
  plinth.position.y = 0.175;
  sphinxGroup.add(plinth);
  const lionBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 1.2), sandstoneMat);
  lionBody.position.set(-0.3, 0.9, 0);
  lionBody.castShadow = true;
  sphinxGroup.add(lionBody);
  [-0.45, 0.45].forEach((pz) => {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.38, 0.36), sandstoneMat);
    paw.position.set(1.3, 0.52, pz);
    sphinxGroup.add(paw);
  });
  const nemes = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.25, 4), sandstoneMat);
  nemes.rotation.y = Math.PI / 4;
  nemes.position.set(0.95, 1.75, 0);
  sphinxGroup.add(nemes);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), sandstoneMat);
  face.position.set(1.12, 1.78, 0);
  sphinxGroup.add(face);
  group.add(sphinxGroup);
  reg('egypt-sphinx', sphinxGroup, [4.6, 2.6, 2.2], [0, 1.2, 0]);

  // Object 3: Aswan Red Granite Obelisk
  const obGroup = new THREE.Group();
  obGroup.position.set(7.2, 0, -2.5);
  addContactShadow(obGroup, textures, 1.4, 1.4);
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0x9b5d4e, roughness: 0.68, metalness: 0.08 });
  const obPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.5), graniteMat);
  obPedestal.position.y = 0.45;
  obPedestal.castShadow = true;
  obGroup.add(obPedestal);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 5.2, 4), graniteMat);
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 3.5;
  shaft.castShadow = true;
  obGroup.add(shaft);
  const obTip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 4), goldMat);
  obTip.rotation.y = Math.PI / 4;
  obTip.position.y = 6.42;
  obGroup.add(obTip);
  group.add(obGroup);
  reg('egypt-obelisk', obGroup, [2.0, 6.8, 2.0], [0, 3.4, 0]);

  // Object 4: Hieroglyphic Temple Pylon
  const pylonGroup = new THREE.Group();
  pylonGroup.position.set(-7.5, 0, 3.4);
  pylonGroup.rotation.y = 0.55;
  addContactShadow(pylonGroup, textures, 3.2, 1.4);
  const hieroMat = new THREE.MeshStandardMaterial({ map: textures.hieroglyphics, roughness: 0.8 });
  [-1.35, 1.35].forEach((px) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 3.8, 4), hieroMat);
    tower.rotation.y = Math.PI / 4;
    tower.scale.set(1.2, 1, 0.7);
    tower.position.set(px, 1.9, 0);
    tower.castShadow = true;
    pylonGroup.add(tower);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.75, 1.1), hieroMat);
  lintel.position.y = 3.1;
  lintel.castShadow = true;
  pylonGroup.add(lintel);
  group.add(pylonGroup);
  reg('egypt-hieroglyphs', pylonGroup, [4.6, 4.2, 2.2], [0, 2.0, 0]);

  // Object 5: Royal Cedar Solar Barque
  const barqueGroup = new THREE.Group();
  barqueGroup.position.set(1.5, 0.08, 7.2);
  barqueGroup.rotation.y = 0.18;
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.75 });
  const hullCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.3, 0.85, 0),
    new THREE.Vector3(-1.1, 0.18, 0),
    new THREE.Vector3(0, 0.14, 0),
    new THREE.Vector3(1.1, 0.18, 0),
    new THREE.Vector3(2.4, 1.05, 0)
  ]);
  const hull = new THREE.Mesh(new THREE.TubeGeometry(hullCurve, 24, 0.42, 10, false), cedarMat);
  hull.scale.set(1, 0.55, 1.25);
  hull.castShadow = true;
  barqueGroup.add(hull);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.75), cedarMat);
  cabin.position.set(0, 0.68, 0);
  barqueGroup.add(cabin);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.88), goldMat);
  canopy.position.set(0, 1.08, 0);
  barqueGroup.add(canopy);
  group.add(barqueGroup);
  reg('egypt-barque', barqueGroup, [4.8, 1.8, 1.8], [0, 0.7, 0]);

  return {
    group,
    update: (elapsed) => {
      barqueGroup.position.y = 0.08 + Math.sin(elapsed * 1.3) * 0.05;
      barqueGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.025;
    }
  };
}

// ---------------------------------------------------------------------------
// 3. ANCIENT GREECE
// ---------------------------------------------------------------------------
function buildGreece(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const ground = createTerrainMesh(130, 52, 0xb8ad93, 0.88, (x, z) => {
    const d = Math.hypot(x, z);
    if (d < 13) return 0;
    return Math.sin(x * 0.07) * 0.9 + Math.max(0, (d - 20) * 0.12);
  });
  group.add(ground);

  // Aegean Sea horizon band
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 48),
    new THREE.MeshPhysicalMaterial({ color: 0x1d4e89, roughness: 0.15, metalness: 0.1, clearcoat: 0.85 })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.35, -38);
  group.add(sea);

  // Marble courtyard terrace
  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marbleTile, roughness: 0.42, metalness: 0.05 });
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 13, 0.25, 48), marbleMat);
  plaza.position.y = 0.05;
  plaza.receiveShadow = true;
  group.add(plaza);

  // Object 1: The Parthenon
  const parthenon = new THREE.Group();
  parthenon.position.set(-2.2, 0.18, -4.5);
  addContactShadow(parthenon, textures, 5.2, 3.8);
  const stylobate = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.6, 5.6), marbleMat);
  stylobate.position.y = 0.3;
  stylobate.castShadow = true;
  stylobate.receiveShadow = true;
  parthenon.add(stylobate);

  const cella = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 3.2), marbleMat);
  cella.position.y = 2.0;
  cella.castShadow = true;
  parthenon.add(cella);

  // Instanced Doric columns around perimeter
  const colPositions: [number, number][] = [];
  for (let x = -3.8; x <= 3.85; x += 1.26) {
    colPositions.push([x, -2.35], [x, 2.35]);
  }
  for (let z = -1.2; z <= 1.25; z += 1.2) {
    colPositions.push([-3.8, z], [3.8, z]);
  }
  const colGeo = new THREE.CylinderGeometry(0.22, 0.28, 2.85, 14);
  const colsInst = new THREE.InstancedMesh(colGeo, marbleMat, colPositions.length);
  const dummy = new THREE.Object3D();
  colPositions.forEach(([cx, cz], i) => {
    dummy.position.set(cx, 2.02, cz);
    dummy.updateMatrix();
    colsInst.setMatrixAt(i, dummy.matrix);
  });
  colsInst.instanceMatrix.needsUpdate = true;
  colsInst.castShadow = true;
  colsInst.computeBoundingSphere();
  parthenon.add(colsInst);

  const entablature = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.55, 5.5), marbleMat);
  entablature.position.y = 3.72;
  entablature.castShadow = true;
  parthenon.add(entablature);

  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a4c32, roughness: 0.72 });
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.7, 3), roofMat);
  roof.rotation.z = Math.PI / 2;
  roof.rotation.x = Math.PI / 6;
  roof.scale.set(0.45, 1, 1.0);
  roof.position.y = 4.55;
  roof.castShadow = true;
  parthenon.add(roof);
  group.add(parthenon);
  reg('greece-parthenon', parthenon, [9.0, 5.4, 6.0], [0, 2.6, 0]);

  // Object 2: Classical Sculpture Plinth
  const statueGroup = new THREE.Group();
  statueGroup.position.set(5.4, 0.18, 1.8);
  addContactShadow(statueGroup, textures, 1.3, 1.3);
  const bronzeMat = new THREE.MeshPhysicalMaterial({ color: 0x6b5b3e, metalness: 0.85, roughness: 0.28, clearcoat: 0.3 });
  const sPed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.3), marbleMat);
  sPed.position.y = 0.5;
  sPed.castShadow = true;
  statueGroup.add(sPed);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.85, 6, 12), bronzeMat);
  torso.position.y = 1.95;
  torso.castShadow = true;
  statueGroup.add(torso);
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), bronzeMat);
  sHead.position.y = 2.75;
  statueGroup.add(sHead);
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 8), bronzeMat);
  spear.position.set(0.42, 2.1, 0);
  spear.rotation.z = -0.1;
  statueGroup.add(spear);
  group.add(statueGroup);
  reg('greece-statue', statueGroup, [1.8, 3.2, 1.8], [0, 1.5, 0]);

  // Object 3: Attic Red-Figure Amphora (LatheGeometry)
  const amphoraGroup = new THREE.Group();
  amphoraGroup.position.set(-5.6, 0.18, 4.2);
  addContactShadow(amphoraGroup, textures, 1.1, 1.1);
  const amphPed = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.75, 16), marbleMat);
  amphPed.position.y = 0.375;
  amphoraGroup.add(amphPed);
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.28, 0.08),
    new THREE.Vector2(0.18, 0.22),
    new THREE.Vector2(0.56, 0.68),
    new THREE.Vector2(0.5, 1.08),
    new THREE.Vector2(0.22, 1.35),
    new THREE.Vector2(0.32, 1.52),
    new THREE.Vector2(0.25, 1.52)
  ];
  const terraMat = new THREE.MeshStandardMaterial({ color: 0x9a3b1e, roughness: 0.45, metalness: 0.05 });
  const vase = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), terraMat);
  vase.position.y = 0.76;
  vase.castShadow = true;
  amphoraGroup.add(vase);
  group.add(amphoraGroup);
  reg('greece-amphora', amphoraGroup, [1.6, 2.5, 1.6], [0, 1.2, 0]);

  // Object 4: Hellenic Scroll & Armillary Sphere
  const astroGroup = new THREE.Group();
  astroGroup.position.set(3.2, 0.18, 5.5);
  addContactShadow(astroGroup, textures, 1.2, 1.2);
  const aPed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.9, 16), marbleMat);
  aPed.position.y = 0.45;
  astroGroup.add(aPed);
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a74a, metalness: 0.92, roughness: 0.22, anisotropy: 0.7 });
  const armillary = new THREE.Group();
  armillary.position.y = 1.55;
  [0, Math.PI / 3, -Math.PI / 3].forEach((rot) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.03, 10, 32), brassMat);
    r.rotation.y = rot;
    r.rotation.x = 0.4;
    armillary.add(r);
  });
  armillary.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), brassMat));
  astroGroup.add(armillary);
  group.add(astroGroup);
  reg('greece-astrolabe', astroGroup, [1.6, 2.4, 1.6], [0, 1.2, 0]);

  return {
    group,
    update: (elapsed) => {
      armillary.rotation.y = elapsed * 0.35;
    }
  };
}

// ---------------------------------------------------------------------------
// 4. ANCIENT ROME
// ---------------------------------------------------------------------------
function buildRome(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const terrain = createTerrainMesh(130, 48, 0x9c8b6e, 0.9, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 14 ? 0 : Math.max(0, (d - 16) * 0.09);
  });
  group.add(terrain);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.limestone, roughness: 0.75 });
  const roadMat = new THREE.MeshStandardMaterial({ map: textures.cobblestone, roughness: 0.85 });
  const viaAppia = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 42), roadMat);
  viaAppia.rotation.x = -Math.PI / 2;
  viaAppia.position.set(0, 0.03, 4);
  viaAppia.receiveShadow = true;
  group.add(viaAppia);

  // Object 1: Flavian Amphitheatre (Colosseum)
  const colGroup = new THREE.Group();
  colGroup.position.set(-4.8, 0, -5.2);
  addContactShadow(colGroup, textures, 5.2, 4.4);
  const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 3.2, 32, 1, true), stoneMat);
  outerRing.material.side = THREE.DoubleSide;
  outerRing.scale.set(1.15, 1, 0.92);
  outerRing.position.y = 1.6;
  outerRing.castShadow = true;
  colGroup.add(outerRing);
  const innerRing = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 1.9, 28, 1, true), stoneMat);
  innerRing.scale.set(1.15, 1, 0.92);
  innerRing.position.y = 0.95;
  colGroup.add(innerRing);
  const arenaFloor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), new THREE.MeshStandardMaterial({ color: 0xc2a270, roughness: 0.9 }));
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.scale.set(1.15, 0.92, 1);
  arenaFloor.position.y = 0.06;
  colGroup.add(arenaFloor);
  // Engaged pilaster ribs around Colosseum
  const pilGeo = new THREE.BoxGeometry(0.24, 3.3, 0.28);
  const pilInst = new THREE.InstancedMesh(pilGeo, stoneMat, 24);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 4.55 * 1.15, 1.65, Math.sin(a) * 4.55 * 0.92);
    dummy.rotation.y = -a;
    dummy.updateMatrix();
    pilInst.setMatrixAt(i, dummy.matrix);
  }
  pilInst.instanceMatrix.needsUpdate = true;
  pilInst.computeBoundingSphere();
  colGroup.add(pilInst);
  group.add(colGroup);
  reg('rome-colosseum', colGroup, [10.4, 3.8, 8.6], [0, 1.7, 0]);

  // Object 2: Double-Tier Stone Aqueduct
  const aqGroup = new THREE.Group();
  aqGroup.position.set(5.5, 0, -4.8);
  aqGroup.rotation.y = -0.35;
  addContactShadow(aqGroup, textures, 5.2, 1.6);
  for (let i = -2; i <= 2; i++) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.4, 1.1), stoneMat);
    pier.position.set(i * 2.1, 2.2, 0);
    pier.castShadow = true;
    aqGroup.add(pier);
  }
  const midDeck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.45, 1.15), stoneMat);
  midDeck.position.y = 2.3;
  aqGroup.add(midDeck);
  const topChannel = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.65, 1.25), stoneMat);
  topChannel.position.y = 4.6;
  topChannel.castShadow = true;
  aqGroup.add(topChannel);
  const waterChannel = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.14, 0.72),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, clearcoat: 0.9 })
  );
  waterChannel.position.y = 4.92;
  aqGroup.add(waterChannel);
  group.add(aqGroup);
  reg('rome-aqueduct', aqGroup, [10.0, 5.2, 2.0], [0, 2.5, 0]);

  // Object 3: Triumphal Arch
  const archGroup = new THREE.Group();
  archGroup.position.set(-6.4, 0, 4.4);
  archGroup.rotation.y = 0.45;
  addContactShadow(archGroup, textures, 2.8, 1.4);
  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marbleTile, roughness: 0.45 });
  [-1.3, 1.3].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.3), marbleMat);
    leg.position.set(px, 1.6, 0);
    leg.castShadow = true;
    archGroup.add(leg);
  });
  const attic = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.15, 1.35), marbleMat);
  attic.position.y = 3.75;
  attic.castShadow = true;
  archGroup.add(attic);
  group.add(archGroup);
  reg('rome-arch', archGroup, [4.0, 4.4, 1.8], [0, 2.1, 0]);

  // Object 4: Legionary Standard & Scutum Rack
  const legGroup = new THREE.Group();
  legGroup.position.set(4.2, 0, 5.0);
  addContactShadow(legGroup, textures, 1.4, 1.4);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.22 });
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.7), woodMat);
  rackBase.position.y = 0.125;
  legGroup.add(rackBase);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.15, 16, 1, true, -0.7, 1.4), crimsonMat);
  shield.material.side = THREE.DoubleSide;
  shield.position.set(-0.2, 0.85, 0);
  shield.castShadow = true;
  legGroup.add(shield);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), goldMat);
  boss.position.set(-0.2, 0.85, 0.55);
  legGroup.add(boss);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), woodMat);
  pole.position.set(0.5, 1.35, 0);
  legGroup.add(pole);
  const eagle = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
  eagle.position.set(0.5, 2.65, 0);
  legGroup.add(eagle);
  group.add(legGroup);
  reg('rome-legion', legGroup, [2.0, 2.8, 1.5], [0, 1.4, 0]);

  return { group, update: () => {} };
}

// ---------------------------------------------------------------------------
// 5. MEDIEVAL EUROPE
// ---------------------------------------------------------------------------
function buildMedieval(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const terrain = createTerrainMesh(130, 48, 0x41563b, 0.92, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 14 ? 0 : Math.sin(x * 0.06) * 0.9 + Math.max(0, (d - 16) * 0.13);
  });
  group.add(terrain);

  const cobblePlaza = new THREE.Mesh(
    new THREE.CircleGeometry(11.5, 36),
    new THREE.MeshStandardMaterial({ map: textures.cobblestone, roughness: 0.85 })
  );
  cobblePlaza.rotation.x = -Math.PI / 2;
  cobblePlaza.position.y = 0.03;
  cobblePlaza.receiveShadow = true;
  group.add(cobblePlaza);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.limestone, color: 0x9ca3af, roughness: 0.82 });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 });

  // Object 1: Concentric Stone Keep & Gatehouse
  const castle = new THREE.Group();
  castle.position.set(-3.5, 0, -5.8);
  addContactShadow(castle, textures, 5.2, 4.8);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.6, 4.2), stoneMat);
  keep.position.y = 2.3;
  keep.castShadow = true;
  castle.add(keep);
  [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([tx, tz]) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 5.4, 14), stoneMat);
    turret.position.set(tx, 2.7, tz);
    turret.castShadow = true;
    castle.add(turret);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.5, 14), slateMat);
    spire.position.set(tx, 6.15, tz);
    castle.add(spire);
  });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.4, 0.7), stoneMat);
  wall.position.set(0, 1.2, 3.6);
  wall.castShadow = true;
  castle.add(wall);
  group.add(castle);
  reg('medieval-castle', castle, [8.2, 7.0, 8.2], [0, 3.3, 0]);

  // Object 2: Village Blacksmith Hearth & Anvil
  const forge = new THREE.Group();
  forge.position.set(5.2, 0, 2.6);
  addContactShadow(forge, textures, 1.8, 1.8);
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.1), stoneMat);
  hearth.position.set(-0.5, 0.6, 0);
  hearth.castShadow = true;
  forge.add(hearth);
  const embers = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.0 })
  );
  embers.position.set(-0.2, 0.9, 0.35);
  forge.add(embers);
  const anvilMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.88, roughness: 0.32 });
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.6, 12), timberMat);
  stump.position.set(0.75, 0.3, 0.2);
  forge.add(stump);
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.3), anvilMat);
  anvil.position.set(0.75, 0.74, 0.2);
  anvil.castShadow = true;
  forge.add(anvil);
  group.add(forge);
  reg('medieval-forge', forge, [2.8, 1.8, 2.2], [0.1, 0.9, 0]);

  // Object 3: Monastic Scriptorium Lectern
  const lectern = new THREE.Group();
  lectern.position.set(-5.4, 0, 4.5);
  addContactShadow(lectern, textures, 1.1, 1.1);
  const desk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.42, 1.15, 10), timberMat);
  desk.position.y = 0.575;
  desk.castShadow = true;
  lectern.add(desk);
  const slant = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.68), timberMat);
  slant.position.y = 1.22;
  slant.rotation.x = 0.42;
  lectern.add(slant);
  const codex = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.09, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.75 })
  );
  codex.position.y = 1.29;
  codex.rotation.x = 0.42;
  lectern.add(codex);
  group.add(lectern);
  reg('medieval-manuscript', lectern, [1.5, 1.8, 1.5], [0, 0.9, 0]);

  // Object 4: Heraldic Pavilion & Armaments Rack
  const armory = new THREE.Group();
  armory.position.set(1.2, 0, 6.4);
  addContactShadow(armory, textures, 1.5, 1.5);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.8, 8), timberMat);
  post.position.y = 1.4;
  armory.add(post);
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85, side: THREE.DoubleSide })
  );
  banner.position.set(0.42, 2.0, 0);
  armory.add(banner);
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.45), timberMat);
  rack.position.set(-0.55, 0.48, 0);
  rack.castShadow = true;
  armory.add(rack);
  group.add(armory);
  reg('medieval-armory', armory, [2.2, 3.0, 1.4], [0, 1.4, 0]);

  return {
    group,
    update: (elapsed) => {
      embers.scale.setScalar(0.95 + Math.sin(elapsed * 8) * 0.08);
    }
  };
}

// ---------------------------------------------------------------------------
// 6. THE RENAISSANCE
// ---------------------------------------------------------------------------
function buildRenaissance(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const piazza = createTerrainMesh(130, 40, 0x8f7e6b, 0.78, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 15 ? 0 : Math.max(0, (d - 18) * 0.08);
  }, textures.marbleTile);
  group.add(piazza);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.limestone, roughness: 0.65 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.62 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e22, roughness: 0.78 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a74a, metalness: 0.92, roughness: 0.22 });

  // Object 1: Octagonal Ribbed Cathedral Dome
  const domeGroup = new THREE.Group();
  domeGroup.position.set(-3.5, 0, -5.5);
  addContactShadow(domeGroup, textures, 4.4, 4.4);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.3, 2.6, 8), stoneMat);
  drum.position.y = 1.3;
  drum.castShadow = true;
  domeGroup.add(drum);
  const cupola = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 8, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    terracottaMat
  );
  cupola.scale.set(1, 1.15, 1);
  cupola.position.y = 2.6;
  cupola.castShadow = true;
  domeGroup.add(cupola);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.3, 8), stoneMat);
  lantern.position.y = 6.35;
  domeGroup.add(lantern);
  group.add(domeGroup);
  reg('renaissance-dome', domeGroup, [6.8, 7.2, 6.8], [0, 3.5, 0]);

  // Object 2: Gutenberg Wooden Screw Press
  const press = new THREE.Group();
  press.position.set(5.2, 0, 2.2);
  addContactShadow(press, textures, 1.4, 1.4);
  [-0.55, 0.55].forEach((px) => {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 0.22), woodMat);
    upright.position.set(px, 1.15, 0);
    upright.castShadow = true;
    press.add(upright);
  });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.18, 0.95), woodMat);
  bed.position.y = 0.85;
  press.add(bed);
  const crossbeam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 0.35), woodMat);
  crossbeam.position.y = 2.2;
  press.add(crossbeam);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 10), brassMat);
  screw.position.y = 1.55;
  press.add(screw);
  group.add(press);
  reg('renaissance-press', press, [1.8, 2.5, 1.4], [0, 1.2, 0]);

  // Object 3: Da Vinci Mechanical & Wing Bench
  const bench = new THREE.Group();
  bench.position.set(-5.2, 0, 4.0);
  addContactShadow(bench, textures, 1.8, 1.4);
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.1), woodMat);
  table.position.y = 0.88;
  table.castShadow = true;
  bench.add(table);
  [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.12), woodMat);
    leg.position.set(lx, 0.44, lz);
    bench.add(leg);
  });
  const wing = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xe7dcc4, roughness: 0.85, side: THREE.DoubleSide })
  );
  wing.position.set(0, 1.45, 0);
  wing.rotation.set(-0.35, 0.2, 0.15);
  bench.add(wing);
  const gear = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 16), woodMat);
  gear.position.set(0.65, 1.05, 0.2);
  gear.rotation.x = Math.PI / 2;
  bench.add(gear);
  group.add(bench);
  reg('renaissance-davinci', bench, [2.6, 2.2, 1.6], [0, 1.0, 0]);

  // Object 4: Galilean Brass & Leather Telescope
  const tele = new THREE.Group();
  tele.position.set(2.2, 0, 6.2);
  addContactShadow(tele, textures, 1.2, 1.2);
  for (let l = 0; l < 3; l++) {
    const a = (l / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 1.5, 8), woodMat);
    leg.position.set(Math.cos(a) * 0.35, 0.72, Math.sin(a) * 0.35);
    leg.rotation.z = Math.cos(a) * 0.25;
    leg.rotation.x = -Math.sin(a) * 0.25;
    tele.add(leg);
  }
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 1.8, 16), brassMat);
  tube.position.set(0, 1.65, 0);
  tube.rotation.x = Math.PI / 3;
  tube.castShadow = true;
  tele.add(tube);
  group.add(tele);
  reg('renaissance-telescope', tele, [1.6, 2.4, 1.8], [0, 1.2, 0]);

  return {
    group,
    update: (elapsed) => {
      wing.rotation.z = 0.15 + Math.sin(elapsed * 1.4) * 0.08;
      gear.rotation.z = elapsed * 0.8;
    }
  };
}

// ---------------------------------------------------------------------------
// 7. INDUSTRIAL REVOLUTION
// ---------------------------------------------------------------------------
function buildIndustrial(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const yard = createTerrainMesh(130, 44, 0x3b3834, 0.9, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 14 ? 0 : Math.max(0, (d - 18) * 0.08);
  }, textures.cobblestone);
  group.add(yard);

  const ironMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.84, roughness: 0.38 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a74a, metalness: 0.92, roughness: 0.2 });
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brick, roughness: 0.85 });

  // Iron Railway Track across yard
  [-0.55, 0.55].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(36, 0.1, 0.1), ironMat);
    rail.position.set(0, 0.08, 3.8 + rz);
    group.add(rail);
  });

  // Object 1: Early Steam Locomotive & Tender
  const loco = new THREE.Group();
  loco.position.set(-2.8, 0.1, 3.8);
  addContactShadow(loco, textures, 3.2, 1.4);
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.8, 20), ironMat);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(0.3, 1.15, 0);
  boiler.castShadow = true;
  loco.add(boiler);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.5, 14), ironMat);
  chimney.position.set(1.3, 2.1, 0);
  chimney.castShadow = true;
  loco.add(chimney);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), brassMat);
  dome.position.set(0.2, 1.85, 0);
  loco.add(dome);
  const tender = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.25), brickMat);
  tender.position.set(-1.75, 0.95, 0);
  tender.castShadow = true;
  loco.add(tender);
  const wheels: THREE.Mesh[] = [];
  [-1.7, -0.5, 0.85].forEach((wx) => {
    [-0.65, 0.65].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16), ironMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.42, wz);
      loco.add(w);
      wheels.push(w);
    });
  });
  group.add(loco);
  reg('industrial-locomotive', loco, [5.4, 3.0, 2.0], [-0.2, 1.4, 0]);

  // Object 2: Watt Oscillating Beam Steam Engine
  const beamEng = new THREE.Group();
  beamEng.position.set(5.4, 0, 1.5);
  addContactShadow(beamEng, textures, 2.2, 1.6);
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.4, 0.5), ironMat);
  col.position.y = 1.2;
  col.castShadow = true;
  beamEng.add(col);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 16), brassMat);
  cyl.position.set(-1.1, 0.65, 0);
  beamEng.add(cyl);
  const walkingBeam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.26), ironMat);
  walkingBeam.position.set(0, 2.55, 0);
  walkingBeam.castShadow = true;
  beamEng.add(walkingBeam);
  const flywheel = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.1, 12, 28), ironMat);
  flywheel.position.set(1.2, 1.15, 0.35);
  beamEng.add(flywheel);
  group.add(beamEng);
  reg('industrial-beam', beamEng, [3.6, 3.0, 1.8], [0, 1.5, 0]);

  // Object 3: Brick Textile Mill & Smokestack
  const mill = new THREE.Group();
  mill.position.set(-5.8, 0, -5.2);
  addContactShadow(mill, textures, 3.8, 2.6);
  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 3.2), brickMat);
  hall.position.y = 1.7;
  hall.castShadow = true;
  mill.add(hall);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 6.4, 14), brickMat);
  stack.position.set(2.1, 3.2, -1.0);
  stack.castShadow = true;
  mill.add(stack);
  group.add(mill);
  reg('industrial-mill', mill, [6.2, 6.6, 4.0], [0.2, 3.2, 0]);

  // Object 4: Cast-Iron & Masonry Rail Viaduct
  const viaduct = new THREE.Group();
  viaduct.position.set(4.2, 0, -5.8);
  viaduct.rotation.y = -0.3;
  addContactShadow(viaduct, textures, 4.6, 1.4);
  for (let i = -2; i <= 2; i++) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.6, 1.2), brickMat);
    pier.position.set(i * 1.9, 1.8, 0);
    pier.castShadow = true;
    viaduct.add(pier);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.5, 1.5), ironMat);
  deck.position.y = 3.75;
  viaduct.add(deck);
  group.add(viaduct);
  reg('industrial-viaduct', viaduct, [9.4, 4.2, 2.0], [0, 2.0, 0]);

  return {
    group,
    update: (elapsed, delta) => {
      walkingBeam.rotation.z = Math.sin(elapsed * 2.4) * 0.22;
      flywheel.rotation.z -= delta * 2.4;
      wheels.forEach((w) => {
        w.rotation.y += delta * 0.9;
      });
    }
  };
}

// ---------------------------------------------------------------------------
// 8. WORLD WAR ERA (Handled with historical gravity & sensitivity)
// ---------------------------------------------------------------------------
function buildWorldWar(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const plaza = createTerrainMesh(130, 40, 0x2c323d, 0.88, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 14 ? 0 : Math.max(0, (d - 18) * 0.08);
  }, textures.cobblestone);
  group.add(plaza);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.38 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xc29b48, metalness: 0.88, roughness: 0.28 });

  // Object 1: Coastal Early-Warning Radar Tower
  const radar = new THREE.Group();
  radar.position.set(-4.8, 0, -4.6);
  addContactShadow(radar, textures, 1.8, 1.8);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.65, 4.4, 4), steelMat);
  mast.position.y = 2.2;
  mast.castShadow = true;
  radar.add(mast);
  const dishPivot = new THREE.Group();
  dishPivot.position.y = 4.65;
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 16, 12, 0, Math.PI * 2, 0, 1.05),
    steelMat
  );
  dish.material.side = THREE.DoubleSide;
  dish.rotation.x = Math.PI / 2;
  dishPivot.add(dish);
  radar.add(dishPivot);
  group.add(radar);
  reg('worldwar-radar', radar, [2.6, 5.8, 2.6], [0, 2.8, 0]);

  // Object 2: Cryptanalytic Rotor Desk & Radio
  const bombe = new THREE.Group();
  bombe.position.set(4.6, 0, 2.8);
  addContactShadow(bombe, textures, 1.5, 1.3);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.55, 0.85), steelMat);
  cabinet.position.y = 0.78;
  cabinet.castShadow = true;
  bombe.add(cabinet);
  for (let r = 0; r < 6; r++) {
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 14), brassMat);
    rotor.rotation.x = Math.PI / 2;
    rotor.position.set(-0.55 + (r % 3) * 0.55, r < 3 ? 1.15 : 0.72, 0.45);
    bombe.add(rotor);
  }
  group.add(bombe);
  reg('worldwar-bombe', bombe, [2.2, 2.0, 1.5], [0, 0.9, 0]);

  // Object 3: Cenotaph & Civilian Peace Memorial
  const memorial = new THREE.Group();
  memorial.position.set(0, 0, -1.5);
  addContactShadow(memorial, textures, 2.2, 2.2);
  const steps = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 3.2), stoneMat);
  steps.position.y = 0.21;
  memorial.add(steps);
  const obelisk = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.6, 1.15), stoneMat);
  obelisk.position.y = 2.2;
  obelisk.castShadow = true;
  memorial.add(obelisk);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 10, 20), brassMat);
  wreath.position.set(0, 1.45, 0.62);
  memorial.add(wreath);
  group.add(memorial);
  reg('worldwar-memorial', memorial, [3.4, 4.4, 3.4], [0, 2.1, 0]);

  // Object 4: Civil Defense & Medical Dispatch Post
  const dispatch = new THREE.Group();
  dispatch.position.set(-4.6, 0, 4.4);
  addContactShadow(dispatch, textures, 1.8, 1.8);
  const kiosk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.8, 1.6), stoneMat);
  kiosk.position.y = 0.9;
  kiosk.castShadow = true;
  dispatch.add(kiosk);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.22, 1.85), steelMat);
  roof.position.y = 1.9;
  dispatch.add(roof);
  group.add(dispatch);
  reg('worldwar-archive', dispatch, [2.6, 2.4, 2.2], [0, 1.1, 0]);

  return {
    group,
    update: (_elapsed, delta) => {
      dishPivot.rotation.y += delta * 0.65;
    }
  };
}

// ---------------------------------------------------------------------------
// 9. THE MODERN WORLD
// ---------------------------------------------------------------------------
function buildModern(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const ground = createTerrainMesh(140, 40, 0x111827, 0.65, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 18 ? 0 : Math.max(0, (d - 24) * 0.06);
  }, textures.techGrid);
  group.add(ground);

  const steelMat = new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.25, clearcoat: 0.3 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, metalness: 0.2, roughness: 0.1, clearcoat: 0.9 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38 });

  // Distant Modern Skyline Silhouette (Instanced)
  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
  const skyline = new THREE.InstancedMesh(bldgGeo, bldgMat, 26);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const rad = 24 + (i % 4) * 5;
    const h = 7 + ((i * 19) % 14);
    dummy.position.set(Math.cos(a) * rad, h / 2, Math.sin(a) * rad);
    dummy.scale.set(2.8 + (i % 3), h, 2.8 + ((i + 1) % 3));
    dummy.rotation.y = a;
    dummy.updateMatrix();
    skyline.setMatrixAt(i, dummy.matrix);
  }
  skyline.instanceMatrix.needsUpdate = true;
  skyline.computeBoundingSphere();
  group.add(skyline);

  // Object 1: Reusable Orbital Launch Vehicle
  const rocket = new THREE.Group();
  rocket.position.set(-5.5, 0, -5.2);
  addContactShadow(rocket, textures, 2.4, 2.4);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 3.4), steelMat);
  pad.position.y = 0.225;
  rocket.add(pad);
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.8, 0.6), steelMat);
  gantry.position.set(-1.1, 3.0, 0);
  gantry.castShadow = true;
  rocket.add(gantry);
  const stage1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 3.8, 18), whiteMat);
  stage1.position.set(0.3, 2.35, 0);
  stage1.castShadow = true;
  rocket.add(stage1);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.2, 18), whiteMat);
  nose.position.set(0.3, 4.85, 0);
  rocket.add(nose);
  group.add(rocket);
  reg('modern-rocket', rocket, [3.6, 6.2, 3.6], [0, 3.0, 0]);

  // Object 2: Exascale Compute & Fiber Array
  const compute = new THREE.Group();
  compute.position.set(4.8, 0, 2.6);
  addContactShadow(compute, textures, 1.8, 1.4);
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 1.6 });
  for (let r = -1; r <= 1; r++) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 1.1), steelMat);
    rack.position.set(r * 0.9, 1.0, 0);
    rack.castShadow = true;
    compute.add(rack);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.7, 0.04), cyanMat);
    strip.position.set(r * 0.9, 1.0, 0.56);
    compute.add(strip);
  }
  group.add(compute);
  reg('modern-supercomputer', compute, [3.0, 2.4, 1.6], [0, 1.1, 0]);

  // Object 3: Deep Space Telemetry Dish
  const dishObj = new THREE.Group();
  dishObj.position.set(5.4, 0, -4.6);
  addContactShadow(dishObj, textures, 2.0, 2.0);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 1.8, 16), steelMat);
  ped.position.y = 0.9;
  dishObj.add(ped);
  const reflector = new THREE.Mesh(new THREE.SphereGeometry(1.65, 20, 14, 0, Math.PI * 2, 0, 1.0), whiteMat);
  reflector.material.side = THREE.DoubleSide;
  reflector.position.y = 2.6;
  reflector.rotation.x = Math.PI * 0.65;
  reflector.castShadow = true;
  dishObj.add(reflector);
  group.add(dishObj);
  reg('modern-dish', dishObj, [3.4, 4.0, 3.4], [0, 2.0, 0]);

  // Object 4: Superconducting Collider Ring
  const collider = new THREE.Group();
  collider.position.set(-4.2, 0, 4.6);
  addContactShadow(collider, textures, 2.1, 2.1);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.24, 14, 40), glassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.85;
  ring.castShadow = true;
  collider.add(ring);
  const beamGlow = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.05, 8, 40), cyanMat);
  beamGlow.rotation.x = Math.PI / 2;
  beamGlow.position.y = 0.85;
  collider.add(beamGlow);
  group.add(collider);
  reg('modern-collider', collider, [3.4, 1.8, 3.4], [0, 0.9, 0]);

  return {
    group,
    update: (elapsed) => {
      reflector.rotation.z = Math.sin(elapsed * 0.4) * 0.25;
    }
  };
}

// ---------------------------------------------------------------------------
// 10. THE FUTURE (Speculative)
// ---------------------------------------------------------------------------
function buildFuture(textures: ProceduralTextureSet, reg: RegisterInteractiveFn): BuiltEraEnvironment {
  const group = new THREE.Group();

  const deck = createTerrainMesh(140, 40, 0x0b1a2a, 0.55, (x, z) => {
    const d = Math.hypot(x, z);
    return d < 18 ? 0 : Math.sin(x * 0.08) * 0.4 + Math.max(0, (d - 24) * 0.07);
  }, textures.techGrid);
  group.add(deck);

  const alloyMat = new THREE.MeshPhysicalMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2, clearcoat: 0.4 });
  const tealGlow = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 1.9 });
  const bioMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });

  // Orbital Horizon Ring Arc
  const orbitalArc = new THREE.Mesh(new THREE.TorusGeometry(46, 0.35, 10, 96, Math.PI), tealGlow);
  orbitalArc.position.set(0, 6, -34);
  orbitalArc.rotation.z = 0.15;
  group.add(orbitalArc);

  // Object 1: Compact Fusion Tokamak Core
  const tokamak = new THREE.Group();
  tokamak.position.set(0, 0, -1.5);
  addContactShadow(tokamak, textures, 2.4, 2.4);
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, 0.45, 24), alloyMat);
  cradle.position.y = 0.225;
  tokamak.add(cradle);
  const plasma = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.36, 16, 42), tealGlow);
  plasma.rotation.x = Math.PI / 2;
  plasma.position.y = 1.45;
  tokamak.add(plasma);
  for (let c = 0; c < 10; c++) {
    const a = (c / 10) * Math.PI * 2;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 20), alloyMat);
    coil.position.set(Math.cos(a) * 1.15, 1.45, Math.sin(a) * 1.15);
    coil.rotation.y = -a;
    tokamak.add(coil);
  }
  group.add(tokamak);
  reg('future-tokamak', tokamak, [4.2, 2.8, 4.2], [0, 1.4, 0]);

  // Object 2: Biophilic Vertical Eco-Spire
  const arcology = new THREE.Group();
  arcology.position.set(-6.0, 0, -5.0);
  addContactShadow(arcology, textures, 2.8, 2.8);
  for (let tier = 0; tier < 4; tier++) {
    const rad = 2.2 - tier * 0.4;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.86, rad, 1.35, 8), alloyMat);
    hull.position.y = 0.7 + tier * 1.4;
    hull.castShadow = true;
    arcology.add(hull);
    const garden = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.94, rad * 0.94, 0.22, 8), bioMat);
    garden.position.y = 1.4 + tier * 1.4;
    arcology.add(garden);
  }
  group.add(arcology);
  reg('future-arcology', arcology, [4.6, 6.2, 4.6], [0, 3.0, 0]);

  // Object 3: Orbital Anchor & Skyhook Tether
  const elevator = new THREE.Group();
  elevator.position.set(6.0, 0, -4.5);
  addContactShadow(elevator, textures, 2.2, 2.2);
  const anchor = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 0.85, 12), alloyMat);
  anchor.position.y = 0.425;
  elevator.add(anchor);
  const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 18, 10), tealGlow);
  tether.position.y = 9.0;
  elevator.add(tether);
  const climber = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), alloyMat);
  climber.position.y = 3.2;
  elevator.add(climber);
  group.add(elevator);
  reg('future-elevator', elevator, [3.6, 7.0, 3.6], [0, 3.5, 0]);

  // Object 4: Fault-Tolerant Quantum Chandelier
  const quantum = new THREE.Group();
  quantum.position.set(-4.6, 0, 4.5);
  addContactShadow(quantum, textures, 1.4, 1.4);
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, metalness: 0.95, roughness: 0.16, clearcoat: 0.4 });
  const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.14, 24), alloyMat);
  frame.position.y = 2.4;
  quantum.add(frame);
  [2.05, 1.65, 1.25].forEach((py, idx) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.65 - idx * 0.14, 0.65 - idx * 0.14, 0.06, 20), goldMat);
    plate.position.y = py;
    quantum.add(plate);
  });
  const qCore = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), tealGlow);
  qCore.position.y = 0.9;
  quantum.add(qCore);
  group.add(quantum);
  reg('future-quantum', quantum, [2.0, 2.8, 2.0], [0, 1.4, 0]);

  return {
    group,
    update: (elapsed) => {
      climber.position.y = 2.2 + ((elapsed * 0.6) % 5.5);
      plasma.rotation.z = elapsed * 1.4;
      qCore.scale.setScalar(0.9 + Math.sin(elapsed * 3.0) * 0.12);
    }
  };
}

export function buildEraEnvironment(
  eraId: EraId,
  textures: ProceduralTextureSet,
  registerInteractive: RegisterInteractiveFn
): BuiltEraEnvironment {
  switch (eraId) {
    case 'prehistoric':
      return buildPrehistoric(textures, registerInteractive);
    case 'egypt':
      return buildEgypt(textures, registerInteractive);
    case 'greece':
      return buildGreece(textures, registerInteractive);
    case 'rome':
      return buildRome(textures, registerInteractive);
    case 'medieval':
      return buildMedieval(textures, registerInteractive);
    case 'renaissance':
      return buildRenaissance(textures, registerInteractive);
    case 'industrial':
      return buildIndustrial(textures, registerInteractive);
    case 'worldwar':
      return buildWorldWar(textures, registerInteractive);
    case 'modern':
      return buildModern(textures, registerInteractive);
    case 'future':
      return buildFuture(textures, registerInteractive);
    case 'facility':
    default:
      return { group: new THREE.Group(), update: () => {} };
  }
}
