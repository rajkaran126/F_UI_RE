// Browser-side scene for scripts/render-assets.mjs (not part of the app bundle).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* ---------- helpers ---------- */
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Rounded slab in the XY plane, centred, thickness along Z. */
function slab(w, h, d, r, bevel = Math.min(d / 3, 0.02), shape) {
  const sh = shape || roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.001));
  const g = new THREE.ExtrudeGeometry(sh, {
    depth: Math.max(d - bevel * 2, 0.0005),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 8,
    curveSegments: 48,
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

function ellipseShape(rx, ry, holeRx, holeRy) {
  const s = new THREE.Shape();
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  if (holeRx) {
    const h = new THREE.Path();
    h.absellipse(0, 0, holeRx, holeRy, 0, Math.PI * 2, true, 0);
    s.holes.push(h);
  }
  return s;
}

const mat = {
  titanium: () => new THREE.MeshPhysicalMaterial({ color: 0xb7b1a8, metalness: 1, roughness: 0.3 }),
  silver: () => new THREE.MeshPhysicalMaterial({ color: 0xd4d6db, metalness: 1, roughness: 0.28 }),
  graphite: () => new THREE.MeshPhysicalMaterial({ color: 0x4a4b50, metalness: 1, roughness: 0.38 }),
  glass: () =>
    new THREE.MeshPhysicalMaterial({ color: 0x060607, metalness: 0.1, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }),
  frosted: (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.05, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
  matte: (c, r = 0.62) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: r, sheen: 0.4, sheenRoughness: 0.6 }),
  plastic: (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
  screen: (tex) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
};

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function roundedClip(ctx, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  ctx.clip();
}

/* ---------- products ---------- */
function smartphone() {
  const g = new THREE.Group();
  const W = 0.78, H = 1.62, D = 0.085;
  g.add(new THREE.Mesh(slab(W, H, D, 0.13, 0.024), mat.titanium()));

  const back = new THREE.Mesh(slab(W - 0.05, H - 0.05, 0.006, 0.11, 0.002), mat.frosted(0xb9b2cc));
  back.position.z = -D / 2 - 0.001;
  g.add(back);

  const front = new THREE.Mesh(slab(W - 0.035, H - 0.035, 0.006, 0.115, 0.002), mat.glass());
  front.position.z = D / 2 + 0.001;
  g.add(front);

  // camera plateau
  const island = new THREE.Group();
  const plate = new THREE.Mesh(slab(0.36, 0.38, 0.024, 0.09, 0.008), mat.frosted(0xa79fbd));
  island.add(plate);
  const lens = (x, y) => {
    const l = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.07, 0.04, 64), mat.titanium());
    ring.rotation.x = Math.PI / 2;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.042, 64), mat.glass());
    glass.rotation.x = Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.028, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x1b1840, metalness: 0.6, roughness: 0.1, iridescence: 1, iridescenceIOR: 1.6 }),
    );
    inner.position.z = -0.0215;
    inner.rotation.y = Math.PI;
    l.add(ring, glass, inner);
    l.position.set(x, y, -0.018);
    return l;
  };
  island.add(lens(-0.075, 0.085), lens(-0.075, -0.085), lens(0.085, 0));
  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.03, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xfff4d6, roughness: 0.2, emissive: 0x332a10 }),
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(0.085, 0.12, -0.012);
  island.add(flash);
  island.position.set(-W / 2 + 0.22, H / 2 - 0.23, -D / 2 - 0.012);
  g.add(island);

  // side buttons
  const btn = (y, h, side) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.014, h, 0.03, 3, 0.006), mat.titanium());
    b.position.set(side * (W / 2 + 0.004), y, 0);
    g.add(b);
  };
  btn(0.35, 0.16, -1);
  btn(0.14, 0.16, -1);
  btn(0.25, 0.24, 1);

  g.rotation.set(0.08, Math.PI + 0.55, 0.12);
  return { group: g, dir: new THREE.Vector3(0, 0.12, 1) };
}

function laptopWallpaper() {
  return canvasTexture(1600, 1040, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#05030d');
    bg.addColorStop(1, '#0b0620');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const blob = (x, y, r, c) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    blob(w * 0.3, h * 0.75, w * 0.55, 'rgba(147,51,234,0.95)');
    blob(w * 0.78, h * 0.35, w * 0.45, 'rgba(59,130,246,0.85)');
    blob(w * 0.55, h * 0.95, w * 0.35, 'rgba(236,72,153,0.55)');
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(220,200,255,${0.05 + i * 0.006})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 20) {
        const y = h * 0.55 + Math.sin(x / 260 + i * 0.18) * (90 + i * 6) - i * 9;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, 0, w, 26);
  });
}

function laptop() {
  const g = new THREE.Group();
  const W = 2.5, Dp = 1.72, T = 0.065;
  const base = new THREE.Mesh(slab(W, Dp, T, 0.1, 0.02), mat.silver());
  base.rotation.x = -Math.PI / 2;
  g.add(base);

  // keyboard well
  const well = new THREE.Mesh(slab(W * 0.86, 0.72, 0.004, 0.03, 0.001), mat.matte(0x1d1d20, 0.8));
  well.rotation.x = -Math.PI / 2;
  well.position.set(0, T / 2 + 0.001, -0.3);
  g.add(well);
  const keyGeo = new RoundedBoxGeometry(0.135, 0.012, 0.118, 2, 0.006);
  const keys = new THREE.InstancedMesh(keyGeo, mat.matte(0x111113, 0.55), 14 * 6);
  const m = new THREE.Matrix4();
  let k = 0;
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 14; c++) {
      m.makeTranslation(-W * 0.43 + 0.08 + c * 0.152, T / 2 + 0.008, -0.62 + r * 0.128);
      keys.setMatrixAt(k++, m);
    }
  g.add(keys);
  const pad = new THREE.Mesh(slab(1.05, 0.62, 0.004, 0.05, 0.001), mat.frosted(0xc7c9ce));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, T / 2 + 0.002, 0.45);
  g.add(pad);

  // lid
  const lid = new THREE.Group();
  const shell = new THREE.Mesh(slab(W, Dp, 0.045, 0.1, 0.014), mat.silver());
  shell.position.y = Dp / 2;
  lid.add(shell);
  const bezel = new THREE.Mesh(slab(W - 0.03, Dp - 0.03, 0.004, 0.09, 0.001), mat.glass());
  bezel.position.set(0, Dp / 2, 0.0245);
  lid.add(bezel);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.16, Dp - 0.2), mat.screen(laptopWallpaper()));
  display.position.set(0, Dp / 2 + 0.03, 0.0275);
  lid.add(display);
  lid.position.set(0, T / 2, -Dp / 2 + 0.02);
  lid.rotation.x = -0.32;
  g.add(lid);

  g.rotation.y = 0.48;
  return { group: g, dir: new THREE.Vector3(0, 0.42, 1) };
}

function headphones({ shell = 0xe4e1dc, cushion = 0xbdb8b1 } = {}) {
  const g = new THREE.Group();
  const shellMat = mat.plastic(shell);
  const cushionMat = mat.matte(cushion, 0.85);
  const metal = mat.silver();

  const cup = (side) => {
    const c = new THREE.Group();
    const shell = new THREE.Mesh(slab(0, 0, 0.2, 0, 0.07, ellipseShape(0.3, 0.4)), shellMat);
    const cushion = new THREE.Mesh(slab(0, 0, 0.14, 0, 0.06, ellipseShape(0.29, 0.39, 0.15, 0.24)), cushionMat);
    cushion.position.z = 0.15;
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(1, 48),
      mat.matte(0x2a2a2c, 0.9),
    );
    mesh.scale.set(0.16, 0.25, 1);
    mesh.position.z = 0.11;
    c.add(shell, cushion, mesh);
    // yoke
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 16, 64, Math.PI), metal);
    yoke.scale.set(0.82, 1, 1);
    yoke.rotation.y = Math.PI / 2;
    yoke.position.z = 0.02;
    c.add(yoke);
    c.rotation.y = -side * Math.PI / 2;
    c.position.set(side * 0.78, 0, 0);
    return c;
  };
  g.add(cup(-1), cup(1));

  // sliders
  for (const s of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 24), metal);
    rod.position.set(s * 0.8, 0.6, 0);
    g.add(rod);
  }

  // headband (flat extruded strap along an arc)
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI * (i / 40);
    pts.push(new THREE.Vector3(Math.cos(a) * 0.82, 0.78 + Math.sin(a) * 0.72, 0));
  }
  const path = new THREE.CatmullRomCurve3(pts);
  const strapShape = roundedRectShape(0.06, 0.26, 0.028);
  const band = new THREE.Mesh(
    new THREE.ExtrudeGeometry(strapShape, { steps: 120, extrudePath: path, bevelEnabled: false, curveSegments: 16 }),
    shellMat,
  );
  g.add(band);
  const padPts = pts.slice(8, 33).map((p) => p.clone().multiply(new THREE.Vector3(0.94, 1, 1)).add(new THREE.Vector3(0, -0.04, 0)));
  const padBand = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(0.05, 0.2, 0.02), {
      steps: 80,
      extrudePath: new THREE.CatmullRomCurve3(padPts),
      bevelEnabled: false,
    }),
    cushionMat,
  );
  g.add(padBand);

  g.rotation.set(0.12, 0.62, 0);
  return { group: g, dir: new THREE.Vector3(0, 0.1, 1) };
}

function watchFace() {
  return canvasTexture(740, 900, (ctx, w, h) => {
    roundedClip(ctx, w, h, 150);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    const ring = (r, color, frac, width) => {
      ctx.lineCap = 'round';
      ctx.lineWidth = width;
      ctx.strokeStyle = color + '33';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.6, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.6, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
    };
    ring(230, '#fb2c5e', 0.78, 44);
    ring(180, '#7cf83a', 0.62, 44);
    ring(130, '#2ee6f0', 0.9, 44);
    ctx.fillStyle = '#fff';
    ctx.font = '600 120px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10:09', w / 2, 190);
    ctx.fillStyle = '#c084fc';
    ctx.font = '600 44px Helvetica, Arial, sans-serif';
    ctx.fillText('FRI 4', w / 2, 80);
  });
}

function smartwatch() {
  const g = new THREE.Group();
  const W = 0.84, H = 1.0, D = 0.22;
  g.add(new THREE.Mesh(slab(W, H, D, 0.22, 0.06), mat.silver()));
  const glass = new THREE.Mesh(slab(W - 0.05, H - 0.05, 0.03, 0.2, 0.012), mat.glass());
  glass.position.z = D / 2 + 0.002;
  g.add(glass);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, H - 0.12), mat.screen(watchFace()));
  face.position.z = D / 2 + 0.0185;
  g.add(face);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 48), mat.silver());
  crown.rotation.z = Math.PI / 2;
  crown.position.set(W / 2 + 0.03, 0.16, 0);
  const crownRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.006, 8, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xc084fc, roughness: 0.3 }),
  );
  crownRing.rotation.y = Math.PI / 2;
  crownRing.position.set(W / 2 + 0.066, 0.16, 0);
  const button = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.2, 0.08, 3, 0.012), mat.silver());
  button.position.set(W / 2 + 0.006, -0.12, 0);
  g.add(crown, crownRing, button);

  // sport-band straps: short rounded segments bending gently backwards
  const bandMat = mat.matte(0xd9d2c5, 0.7);
  for (const sign of [1, -1]) {
    let y = (H / 2 - 0.04) * sign;
    let z = -0.02;
    let angle = 0;
    for (let i = 0; i < 7; i++) {
      const len = 0.16;
      angle += 0.16;
      const seg = new THREE.Mesh(new RoundedBoxGeometry(0.7, len + 0.02, 0.07, 3, 0.03), bandMat);
      const dy = Math.cos(angle) * len * sign;
      const dz = -Math.sin(angle) * len;
      seg.position.set(0, y + dy / 2, z + dz / 2);
      seg.rotation.x = -angle * sign;
      g.add(seg);
      y += dy;
      z += dz;
    }
  }

  g.rotation.set(0.05, -0.5, 0.04);
  return { group: g, dir: new THREE.Vector3(0, 0.15, 1) };
}

function tabletArt() {
  return canvasTexture(1200, 1640, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fdf2f8');
    bg.addColorStop(1, '#f5e9ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const strokes = [
      ['#ec4899', 70],
      ['#9333ea', 52],
      ['#f97316', 38],
      ['#3b82f6', 30],
    ];
    strokes.forEach(([c, lw], i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      for (let t = 0; t <= 1.0001; t += 0.01) {
        const x = w * (0.12 + 0.76 * t);
        const y = h * (0.28 + i * 0.13) + Math.sin(t * Math.PI * (2 + i * 0.5) + i) * 120;
        t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    // tool bar
    ctx.fillStyle = 'rgba(10,10,10,0.82)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 260, h - 150, 520, 84, 42);
    ctx.fill();
    ['#ec4899', '#9333ea', '#f97316', '#3b82f6', '#ffffff'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(w / 2 - 180 + i * 90, h - 108, 22, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function tablet() {
  const g = new THREE.Group();
  const W = 1.5, H = 2.08, D = 0.055;
  g.add(new THREE.Mesh(slab(W, H, D, 0.15, 0.016), mat.graphite()));
  const front = new THREE.Mesh(slab(W - 0.02, H - 0.02, 0.004, 0.14, 0.001), mat.glass());
  front.position.z = D / 2 + 0.001;
  g.add(front);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.14), mat.screen(tabletArt()));
  display.position.z = D / 2 + 0.0035;
  g.add(display);

  const pencil = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.6, 48), mat.plastic(0xf6f6f6));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 48), mat.plastic(0xf6f6f6));
  tip.position.y = -0.87;
  tip.rotation.x = Math.PI;
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.03, 24), mat.matte(0x9a9a9a));
  nib.position.y = -0.95;
  nib.rotation.x = Math.PI;
  const flat = new THREE.Mesh(new THREE.BoxGeometry(0.012, 1.2, 0.03), mat.plastic(0xececec));
  flat.position.x = 0.027;
  pencil.add(body, tip, nib, flat);
  pencil.position.set(0.5, -0.35, 0.22);
  pencil.rotation.set(0.1, 0, 0.6);
  g.add(pencil);

  g.rotation.set(-0.12, -0.42, 0.06);
  return { group: g, dir: new THREE.Vector3(0, 0.08, 1) };
}

function braidTexture() {
  const t = canvasTexture(64, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = -w; y < h + w; y += 8) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + w / 2);
      ctx.stroke();
      ctx.strokeStyle = '#3a3a3a';
      ctx.beginPath();
      ctx.moveTo(0, y + w / 2 + 4);
      ctx.lineTo(w, y + 4);
      ctx.stroke();
    }
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 60);
  return t;
}

function accessories() {
  const g = new THREE.Group();
  const white = mat.plastic(0xf4f4f2);

  // GaN charger
  const charger = new THREE.Group();
  charger.add(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.52, 8, 0.12), white));
  const port = new THREE.Mesh(slab(0.2, 0.075, 0.02, 0.035, 0.005), mat.matte(0x111111, 0.4));
  port.position.set(0, -0.04, 0.26);
  const port2 = port.clone();
  port2.position.y = 0.1;
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.012, 24), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
  led.position.set(0, 0.22, 0.262);
  charger.add(port, port2, led);
  charger.rotation.set(0.15, -0.55, 0);
  charger.position.set(-0.5, 0.2, 0);
  g.add(charger);

  // braided USB-C cable
  const curve = new THREE.CatmullRomCurve3(
    [
      [-0.38, 0.12, 0.3],
      [-0.2, 0.0, 0.7],
      [0.25, -0.3, 0.75],
      [0.6, -0.15, 0.3],
      [0.55, 0.25, -0.1],
      [0.2, 0.35, -0.2],
      [0.0, 0.0, -0.1],
      [0.15, -0.45, 0.1],
      [0.6, -0.65, 0.25],
      [0.95, -0.5, 0.35],
    ].map((p) => new THREE.Vector3(...p)),
  );
  const bump = braidTexture();
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 400, 0.034, 20, false),
    new THREE.MeshPhysicalMaterial({ color: 0xeeeeec, roughness: 0.62, bumpMap: bump, bumpScale: 1.5, sheen: 0.6 }),
  );
  g.add(cable);
  // connector head at the free end
  const end = curve.getPoint(1);
  const tan = curve.getTangent(1);
  const head = new THREE.Group();
  const boot = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.24, 0.07, 4, 0.03), white);
  const plug = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.1, 0.03, 4, 0.014), mat.silver());
  plug.position.y = 0.16;
  head.add(boot, plug);
  head.position.copy(end).add(tan.clone().multiplyScalar(0.1));
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  g.add(head);

  // compact earbuds case
  const caseG = new THREE.Group();
  caseG.add(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.42, 0.22, 8, 0.1), white));
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.004, 0.225), mat.matte(0xbdbdbd));
  seam.position.y = 0.08;
  caseG.add(seam);
  caseG.position.set(0.55, 0.55, -0.35);
  caseG.rotation.set(0.25, -0.35, 0.1);
  g.add(caseG);

  g.rotation.set(0.1, 0.15, 0);
  return { group: g, dir: new THREE.Vector3(0, 0.35, 1) };
}

function foldWallpaper() {
  return canvasTexture(1400, 1200, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0b1d3a');
    g.addColorStop(0.5, '#2d1b69');
    g.addColorStop(1, '#0a0a14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const r = ctx.createRadialGradient(w * (0.15 + i * 0.09), h * (0.3 + (i % 3) * 0.2), 0, w * (0.15 + i * 0.09), h * (0.3 + (i % 3) * 0.2), 260);
      r.addColorStop(0, ['rgba(56,189,248,0.55)', 'rgba(192,132,252,0.6)', 'rgba(236,72,153,0.45)'][i % 3]);
      r.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = r;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 150px Helvetica, Arial, sans-serif';
    ctx.fillText('12:30', 90, 260);
  });
}

/** Book-style foldable, opened ~150°. */
function foldable() {
  const g = new THREE.Group();
  const W = 0.68, H = 1.55, D = 0.05;
  const tex = foldWallpaper();
  const half = (side) => {
    const h = new THREE.Group();
    const body = new THREE.Mesh(slab(W, H, D, 0.07, 0.015), mat.graphite());
    body.position.x = (side * W) / 2;
    const glass = new THREE.Mesh(slab(W - 0.03, H - 0.03, 0.004, 0.06, 0.001), mat.glass());
    glass.position.set((side * W) / 2, 0, D / 2 + 0.001);
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(0.5, 1);
    t.offset.set(side < 0 ? 0 : 0.5, 0);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, H - 0.08), mat.screen(t));
    screen.position.set((side * (W - 0.02)) / 2, 0, D / 2 + 0.0035);
    h.add(body, glass, screen);
    h.rotation.y = -side * 0.28;
    return h;
  };
  g.add(half(-1), half(1));
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, H - 0.02, 32), mat.graphite());
  hinge.position.z = -0.03;
  g.add(hinge);
  g.rotation.set(-0.08, 0.32, 0.04);
  return { group: g, dir: new THREE.Vector3(0, 0.1, 1) };
}

/** True-wireless earbuds with an open charging case. */
function earbuds() {
  const g = new THREE.Group();
  const black = mat.plastic(0x1c1c1f);
  const satin = new THREE.MeshPhysicalMaterial({ color: 0x2a2a2e, metalness: 0.3, roughness: 0.35, clearcoat: 0.8 });
  const caseBase = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.5, 0.48, 8, 0.2), black);
  caseBase.position.set(-0.2, -0.32, -0.2);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.24, 0.48, 8, 0.11), black);
  lid.position.set(-0.2, 0.02, -0.44);
  lid.rotation.x = -1.2;
  g.add(caseBase, lid);
  const bud = (x, rotY) => {
    const b = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.26, 48, 32), satin);
    shell.scale.set(1, 0.86, 0.8);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.15, 40), new THREE.MeshPhysicalMaterial({ color: 0x3a3a40, metalness: 0.8, roughness: 0.25 }));
    face.position.z = 0.206;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 32), mat.matte(0x111113, 0.8));
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.z = -0.24;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
    dot.position.set(0.09, 0.07, 0.212);
    b.add(shell, face, nozzle, dot);
    b.position.set(x, 0.08, 0.45);
    b.rotation.y = rotY;
    return b;
  };
  g.add(bud(-0.32, 0.4), bud(0.38, -0.25));
  g.rotation.set(0.25, -0.3, 0);
  return { group: g, dir: new THREE.Vector3(0, 0.35, 1) };
}

function tvPicture() {
  return canvasTexture(1920, 1080, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#120a2e');
    sky.addColorStop(0.55, '#6d28d9');
    sky.addColorStop(0.75, '#f97316');
    sky.addColorStop(1, '#1a0b05');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.62, h * 0.66, 0, w * 0.62, h * 0.66, 260);
    sun.addColorStop(0, 'rgba(255,236,200,1)');
    sun.addColorStop(0.25, 'rgba(255,170,90,0.9)');
    sun.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#07040f';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 40) ctx.lineTo(x, h * 0.74 - Math.abs(Math.sin(x / 210)) * 160 - Math.sin(x / 90) * 30);
    ctx.lineTo(w, h);
    ctx.fill();
  });
}

/** Slim OLED television on a pedestal stand. */
function tv() {
  const g = new THREE.Group();
  const W = 3.2, H = 1.82;
  const panel = new THREE.Mesh(slab(W, H, 0.04, 0.03, 0.01), mat.graphite());
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.05, H - 0.05), mat.screen(tvPicture()));
  screen.position.z = 0.021;
  const back = new THREE.Mesh(new RoundedBoxGeometry(W * 0.7, H * 0.55, 0.12, 4, 0.04), mat.graphite());
  back.position.set(0, -0.2, -0.08);
  const neck = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.36, 0.08, 4, 0.03), mat.graphite());
  neck.position.set(0, -H / 2 - 0.1, -0.05);
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.05, 0.6, 4, 0.02), mat.graphite());
  base.position.set(0, -H / 2 - 0.29, 0);
  g.add(panel, screen, back, neck, base);
  g.rotation.y = -0.38;
  return { group: g, dir: new THREE.Vector3(0, 0.12, 1) };
}

const headphonesDark = () => headphones({ shell: 0x2a2a2e, cushion: 0x1d1d20 });

const BUILDERS = { smartphone, laptop, headphones, smartwatch, tablet, accessories, foldable, earbuds, tv, headphonesDark };

/* ---------- rendering ---------- */
function lights(scene, accent) {
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  const fill = new THREE.DirectionalLight(0xe9e4ff, 0.7);
  fill.position.set(-4, 1, 3);
  const rim = new THREE.DirectionalLight(accent ? new THREE.Color(accent) : 0xffffff, accent ? 3.2 : 1.6);
  rim.position.set(-2, 3, -5);
  scene.add(key, fill, rim, new THREE.AmbientLight(0xffffff, 0.15));
  return key;
}

function frame(camera, object, dir, aspect, margin = 1.08, offsetY = 0) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const fit = aspect < 1 ? 2 * Math.atan(Math.tan(fov / 2) * aspect) : fov;
  const dist = (sphere.radius * margin) / Math.sin(fit / 2);
  const target = sphere.center.clone().add(new THREE.Vector3(0, offsetY * sphere.radius, 0));
  camera.position.copy(target).add(dir.clone().normalize().multiplyScalar(dist));
  camera.lookAt(target);
  camera.near = dist / 20;
  camera.far = dist * 20;
  camera.updateProjectionMatrix();
  return sphere;
}

window.renderProduct = (name, { size = 1000, yaw = 0 } = {}) => {
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.environment = envTexture;
  lights(scene);
  const { group, dir } = BUILDERS[name]();
  group.rotation.y += yaw;
  group.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
  scene.add(group);
  const camera = new THREE.PerspectiveCamera(28, 1);
  frame(camera, group, dir, 1, 1.02);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
};

window.renderDepartment = (name, { accent, width, height, shiftX = -0.08, shiftY = 0.06, margin = 1.55 }) => {
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  const scene = new THREE.Scene();
  scene.environment = envTexture;
  scene.background = canvasTexture(width, height, (ctx, w, h) => {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#ffffff');
    base.addColorStop(1, '#ececef');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    // faint department tint behind the product
    const glow = ctx.createRadialGradient(w * 0.55, h * 0.42, 0, w * 0.55, h * 0.42, Math.max(w, h) * 0.6);
    glow.addColorStop(0, accent + '1c');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    // soft contact shadow
    const sh = ctx.createRadialGradient(w * 0.5, h * 0.86, 0, w * 0.5, h * 0.86, w * 0.32);
    sh.addColorStop(0, 'rgba(0,0,0,0.10)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(0, h * 0.86);
    ctx.scale(1, 0.14);
    ctx.translate(0, -h * 0.86);
    ctx.fillStyle = sh;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  });
  lights(scene, accent);
  const { group, dir } = BUILDERS[name]();
  scene.add(group);
  const camera = new THREE.PerspectiveCamera(28, width / height);
  // product sits right of centre and slightly high, leaving room for the card copy
  frame(camera, group, dir, width / height, margin, -0.12);
  camera.setViewOffset(width, height, width * shiftX, height * shiftY, width, height);
  renderer.render(scene, camera);
  camera.clearViewOffset();
  return renderer.domElement.toDataURL('image/png');
};

window.__ready = true;
