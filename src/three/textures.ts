import * as THREE from 'three';

export interface ProceduralTextureSet {
  astrolabeDial: THREE.CanvasTexture;
  limestone: THREE.CanvasTexture;
  marbleTile: THREE.CanvasTexture;
  brick: THREE.CanvasTexture;
  cobblestone: THREE.CanvasTexture;
  hieroglyphics: THREE.CanvasTexture;
  techGrid: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const created: THREE.CanvasTexture[] = [];

  const finalizeColorTex = (canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    created.push(tex);
    return tex;
  };

  // 1. Astrolabe & Meridian Dial Texture
  const [dialCanvas, dctx] = makeCanvas(1024, 1024);
  dctx.fillStyle = '#090e1a';
  dctx.fillRect(0, 0, 1024, 1024);
  const cx = 512;
  const cy = 512;
  dctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  [470, 420, 355, 290, 210].forEach((r, idx) => {
    dctx.lineWidth = idx === 0 ? 4 : 2;
    dctx.beginPath();
    dctx.arc(cx, cy, r, 0, Math.PI * 2);
    dctx.stroke();
  });
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMed = deg % 15 === 0;
    const r0 = isMajor ? 415 : isMed ? 435 : 450;
    const r1 = 468;
    dctx.strokeStyle = isMajor ? 'rgba(251, 191, 36, 0.85)' : 'rgba(125, 211, 252, 0.45)';
    dctx.lineWidth = isMajor ? 3 : 1.5;
    dctx.beginPath();
    dctx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
    dctx.lineTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
    dctx.stroke();
  }
  const astrolabeDial = finalizeColorTex(dialCanvas);

  // 2. Carved Limestone Block Texture
  const [limeCanvas, lctx] = makeCanvas(512, 512);
  lctx.fillStyle = '#d6be96';
  lctx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const y = row * 64;
    const offset = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const x = col * 128 + offset;
      const shade = 200 + Math.floor(Math.sin(row * 7 + col * 13) * 14);
      lctx.fillStyle = `rgb(${shade}, ${shade - 24}, ${shade - 62})`;
      lctx.fillRect(x + 2, y + 2, 124, 60);
    }
  }
  for (let i = 0; i < 1800; i++) {
    lctx.fillStyle = i % 2 === 0 ? 'rgba(120, 90, 50, 0.08)' : 'rgba(255, 248, 230, 0.08)';
    lctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 2);
  }
  const limestone = finalizeColorTex(limeCanvas, 3, 3);

  // 3. Marble Tile Texture
  const [marbleCanvas, mctx] = makeCanvas(512, 512);
  mctx.fillStyle = '#ece6db';
  mctx.fillRect(0, 0, 512, 512);
  mctx.strokeStyle = 'rgba(130, 120, 108, 0.32)';
  mctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    mctx.beginPath();
    mctx.moveTo(i * 128, 0);
    mctx.lineTo(i * 128, 512);
    mctx.stroke();
    mctx.beginPath();
    mctx.moveTo(0, i * 128);
    mctx.lineTo(512, i * 128);
    mctx.stroke();
  }
  mctx.strokeStyle = 'rgba(160, 150, 138, 0.16)';
  mctx.lineWidth = 1.5;
  for (let v = 0; v < 20; v++) {
    mctx.beginPath();
    let px = Math.random() * 512;
    let py = Math.random() * 512;
    mctx.moveTo(px, py);
    for (let s = 0; s < 6; s++) {
      px += (Math.random() - 0.3) * 45;
      py += (Math.random() - 0.5) * 35;
      mctx.lineTo(px, py);
    }
    mctx.stroke();
  }
  const marbleTile = finalizeColorTex(marbleCanvas, 4, 4);

  // 4. Industrial Red Brick Texture
  const [brickCanvas, bctx] = makeCanvas(512, 512);
  bctx.fillStyle = '#4e3c35';
  bctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) {
    const y = r * 32;
    const off = (r % 2) * 32;
    for (let c = -1; c < 9; c++) {
      const x = c * 64 + off;
      const tone = 115 + Math.floor(Math.cos(r * 5 + c * 9) * 18);
      bctx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.45)}, ${Math.floor(tone * 0.36)})`;
      bctx.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  const brick = finalizeColorTex(brickCanvas, 3, 3);

  // 5. Cobblestone Texture
  const [cobCanvas, cctx] = makeCanvas(512, 512);
  cctx.fillStyle = '#3b4045';
  cctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 40) {
      const jx = ((y / 32) % 2) * 20;
      const v = 86 + Math.floor(Math.sin(x * 0.3 + y * 0.7) * 18);
      cctx.fillStyle = `rgb(${v}, ${v + 2}, ${v - 2})`;
      cctx.beginPath();
      cctx.roundRect((x + jx) % 512, y + 2, 34, 26, 6);
      cctx.fill();
    }
  }
  const cobblestone = finalizeColorTex(cobCanvas, 5, 5);

  // 6. Hieroglyphic Sandstone Relief Texture
  const [hieroCanvas, hctx] = makeCanvas(512, 512);
  hctx.fillStyle = '#d1a86d';
  hctx.fillRect(0, 0, 512, 512);
  hctx.strokeStyle = '#7c5526';
  hctx.fillStyle = '#8b612b';
  hctx.lineWidth = 3;
  for (let row = 0; row < 6; row++) {
    const y = 36 + row * 80;
    hctx.beginPath();
    hctx.moveTo(20, y - 16);
    hctx.lineTo(492, y - 16);
    hctx.stroke();
    for (let col = 0; col < 7; col++) {
      const x = 44 + col * 66;
      const kind = (row + col) % 4;
      if (kind === 0) {
        // Ankh-inspired symbol
        hctx.beginPath();
        hctx.arc(x, y + 6, 8, 0, Math.PI * 2);
        hctx.moveTo(x, y + 14);
        hctx.lineTo(x, y + 36);
        hctx.moveTo(x - 10, y + 22);
        hctx.lineTo(x + 10, y + 22);
        hctx.stroke();
      } else if (kind === 1) {
        // Solar disc & falcon arc
        hctx.beginPath();
        hctx.arc(x, y + 16, 10, 0, Math.PI * 2);
        hctx.fill();
        hctx.beginPath();
        hctx.arc(x, y + 26, 15, Math.PI, Math.PI * 2);
        hctx.stroke();
      } else if (kind === 2) {
        // Cartouche oval
        hctx.beginPath();
        hctx.roundRect(x - 10, y + 2, 20, 34, 10);
        hctx.stroke();
      } else {
        // Reed & water wave
        hctx.beginPath();
        hctx.moveTo(x - 12, y + 12);
        hctx.lineTo(x - 4, y + 20);
        hctx.lineTo(x + 4, y + 12);
        hctx.lineTo(x + 12, y + 20);
        hctx.stroke();
      }
    }
  }
  const hieroglyphics = finalizeColorTex(hieroCanvas);

  // 7. Futuristic Architectural Tech Grid
  const [gridCanvas, gctx] = makeCanvas(512, 512);
  gctx.fillStyle = '#0b1322';
  gctx.fillRect(0, 0, 512, 512);
  gctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  gctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    gctx.beginPath();
    gctx.moveTo(i, 0);
    gctx.lineTo(i, 512);
    gctx.stroke();
    gctx.beginPath();
    gctx.moveTo(0, i);
    gctx.lineTo(512, i);
    gctx.stroke();
  }
  const techGrid = finalizeColorTex(gridCanvas, 4, 4);

  // 8. Soft Radial Contact Shadow
  const [shadCanvas, sctx] = makeCanvas(256, 256);
  const sGrad = sctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  sGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = sGrad;
  sctx.fillRect(0, 0, 256, 256);
  const contactShadow = finalizeColorTex(shadCanvas);

  // 9. Soft Particle Glow Sprite
  const [partCanvas, pctx] = makeCanvas(128, 128);
  const pGrad = pctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
  pGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  pctx.fillStyle = pGrad;
  pctx.fillRect(0, 0, 128, 128);
  const particleGlow = finalizeColorTex(partCanvas);

  return {
    astrolabeDial,
    limestone,
    marbleTile,
    brick,
    cobblestone,
    hieroglyphics,
    techGrid,
    contactShadow,
    particleGlow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    }
  };
}
