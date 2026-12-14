// BRRRZ pouch v2 — tall frosted stand-up pouch, grainy layered slush, heaped sugared gummies,
// ring lolly, striped straws and an upside-down mini bottle. All procedural, photoreal PBR.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// stops: [t, colour] bottom→top; blobs: bands of irregular patches [t, colour, spread]
export const FLAVOURS = {
  strawberry: {
    name: 'Strawberry Sour Lime',
    stops: [[0, '#e9e04a'], [0.3, '#e6e650'], [0.65, '#dbe84e'], [1, '#c4e044']],
    blobs: [[0.06, '#d81f3a', 0.07], [0.48, '#e02b3e', 0.06], [0.93, '#e9e04a', 0.05]],
    glow: '#e02b3e',
  },
  mango: {
    name: 'Mango Sunrise',
    stops: [[0, '#ff6a1a'], [0.2, '#ff8a1c'], [0.45, '#ffb21e'], [0.6, '#ff7d3a'], [0.8, '#ffc02a'], [1, '#ffd84a']],
    blobs: [[0.3, '#ffcf3a', 0.08], [0.55, '#ff5f6d', 0.06], [0.75, '#ffffff', 0.05]],
    glow: '#ff9f1c',
  },
  rainbow: {
    name: 'Rainbow Riot',
    stops: [[0, '#b45cff'], [0.18, '#ff4f9a'], [0.36, '#ff8a1c'], [0.54, '#ffe14a'], [0.72, '#7fe04a'], [0.9, '#4fd2ff'], [1, '#7f8cff']],
    blobs: [[0.27, '#ff6a6a', 0.06], [0.63, '#c6f432', 0.06]],
    glow: '#c6f432',
  },
};

// ---------- texture helpers ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, { srgb = true, repeat } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// height field of ice / sugar granules → tangent-space normal map
function granuleHeight(size, count, rMin, rMax) {
  const c = canvas(size, size), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  for (let i = 0; i < count; i++) {
    const x = rnd() * size, y = rnd() * size, r = rMin + rnd() * (rMax - rMin);
    for (const [dx, dy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) {
      const gr = g.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.3, 0, x + dx, y + dy, r);
      const v = 0.55 + rnd() * 0.45;
      gr.addColorStop(0, `rgba(255,255,255,${v})`); gr.addColorStop(0.7, `rgba(200,200,200,${v * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill();
    }
  }
  return c;
}
function heightToNormal(hc, strength = 2) {
  const w = hc.width, h = hc.height;
  const src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const out = canvas(w, h), og = out.getContext('2d'), img = og.createImageData(w, h);
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  og.putImageData(img, 0, 0);
  return out;
}

const ICE_H = granuleHeight(512, 5200, 1.5, 6);
const ICE_N = heightToNormal(ICE_H, 5);
const SUGAR_N = heightToNormal(granuleHeight(256, 2600, 0.8, 2.6), 4);
const FROST_N = heightToNormal(granuleHeight(256, 1600, 0.6, 2.2), 0.7);

const iceNormal = (rep) => tex(ICE_N, { srgb: false, repeat: rep });
const sugarNormal = tex(SUGAR_N, { srgb: false, repeat: [6, 2] });
const frostNormal = tex(FROST_N, { srgb: false, repeat: [8, 10] });
const iceRough = tex(ICE_H, { srgb: false, repeat: [3, 5] });

function slushColour(fl) {
  const c = canvas(1024, 2048), g = c.getContext('2d'), W = 1024, Hh = 2048;
  const lg = g.createLinearGradient(0, Hh, 0, 0);
  fl.stops.forEach(([t, col]) => lg.addColorStop(t, col));
  g.fillStyle = lg; g.fillRect(0, 0, W, Hh);
  // hand-poured layers: wavy soft-edged bands wrapping the pouch
  g.filter = 'blur(18px)';
  for (const [t, col, spread] of fl.blobs) {
    const f1 = 2 + Math.floor(rnd() * 3), f2 = 5 + Math.floor(rnd() * 4), p1 = rnd() * TAU, p2 = rnd() * TAU;
    const amp = 0.035 * Hh;
    g.fillStyle = col; g.globalAlpha = 0.92;
    g.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const u = (x / W) * TAU;
      g.lineTo(x, Hh - (t + spread) * Hh + Math.sin(u * f1 + p1) * amp + Math.sin(u * f2 + p2) * amp * 0.4);
    }
    for (let x = W; x >= 0; x -= 8) {
      const u = (x / W) * TAU;
      g.lineTo(x, Hh - (t - spread) * Hh + Math.sin(u * f1 + p2) * amp + Math.sin(u * f2 + p1) * amp * 0.4);
    }
    g.closePath(); g.fill();
  }
  g.filter = 'none'; g.globalAlpha = 1;
  // shaved-ice grains: each one a lit crystal with a shadow under it
  for (let k = 0; k < 60000; k++) {
    const x = rnd() * W, y = rnd() * Hh, r = 1.6 + rnd() * 3.6;
    g.fillStyle = `rgba(70,20,0,${0.10 + rnd() * 0.12})`; g.beginPath(); g.arc(x + r * 0.35, y + r * 0.35, r, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,255,235,${0.18 + rnd() * 0.4})`; g.beginPath(); g.arc(x, y, r * 0.75, 0, TAU); g.fill();
  }
  return tex(c);
}

// ---------- pouch shape ----------
export const H = 3.4;           // tall pouch
const FILL = 0.86;              // slush level
function widthAt(t) { return 0.74 + 0.24 * Math.pow(t, 1.35) - 0.03 * Math.sin(t * Math.PI * 1.2); }
function depthAt(t) { return 0.5 - 0.08 * t + 0.04 * Math.sin(t * Math.PI); }
function bottomRound(t) { const r = 0.07; return t >= r ? 1 : Math.sqrt(1 - Math.pow((r - t) / r, 2)); }

// lens cross-section: flat-ish faces, pinched seams at the sides
function section(a, w, d) {
  const c = Math.cos(a), s = Math.sin(a);
  return [w * c, d * Math.sign(s) * Math.pow(Math.abs(s), 0.72) * (0.86 + 0.14 * Math.abs(s))];
}

function bodyGeometry({ inset = 1, t1 = 1, segA = 128, segY = 90, mound = 0 } = {}) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= segY; j++) {
    const t = (j / segY) * t1, k = bottomRound(t);
    const ring = [];
    for (let i = 0; i <= segA; i++) ring.push(section((i / segA) * TAU, widthAt(t) * inset * k, depthAt(t) * inset * k));
    const len = [0];
    for (let i = 1; i <= segA; i++) len.push(len[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
    for (let i = 0; i <= segA; i++) { pos.push(ring[i][0], t * H, ring[i][1]); uv.push(len[i] / (len[segA] || 1), t); }
  }
  for (let j = 0; j < segY; j++) for (let i = 0; i < segA; i++) {
    const a = j * (segA + 1) + i, b = a + segA + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  if (mound) {
    // heaped, lumpy slush top
    const rings = 10, base = pos.length / 3;
    for (let r = 1; r <= rings; r++) {
      const kk = 1 - r / rings;
      for (let i = 0; i <= segA; i++) {
        const a = (i / segA) * TAU;
        const [x, z] = section(a, widthAt(t1) * inset * kk, depthAt(t1) * inset * kk);
        const lump = (Math.sin(a * 5 + r) * 0.5 + Math.sin(a * 11 - r * 2) * 0.3) * 0.04 * (1 - kk);
        pos.push(x, t1 * H + mound * (1 - kk * kk) + lump, z); uv.push(i / segA, t1 + (1 - kk) * 0.05);
      }
    }
    const top = (segY) * (segA + 1);
    for (let r = 0; r < rings; r++) {
      const r0 = r === 0 ? top : base + (r - 1) * (segA + 1), r1 = base + r * (segA + 1);
      for (let i = 0; i < segA; i++) idx.push(r0 + i, r1 + i, r0 + i + 1, r1 + i, r1 + i + 1, r0 + i + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// heat-sealed flat seams down both sides
function seamGeometry(width = 0.075, segY = 90) {
  const pos = [], uv = [], idx = [];
  for (const side of [-1, 1]) {
    const base = pos.length / 3;
    for (let j = 0; j <= segY; j++) {
      const t = j / segY, w = widthAt(t) * bottomRound(t);
      pos.push(side * w * 0.995, t * H, 0, side * (w + width * Math.max(bottomRound(t), 0.2)), t * H, 0);
      uv.push(0, t, 1, t);
    }
    for (let j = 0; j < segY; j++) { const a = base + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// the print: wordmark + the yellow smile with three round windows
function printTexture() {
  const W = 2048, Hh = 2048, c = canvas(W, Hh), g = c.getContext('2d');
  g.translate(W, 0); g.scale(-1, 1);           // arc-length u runs right→left seen from outside
  const fx = W * 0.75;                          // front centre
  const yAt = (t) => Hh - t * Hh;
  // smile
  g.strokeStyle = '#f2d43a'; g.lineWidth = 15; g.lineCap = 'round';
  g.beginPath(); g.moveTo(fx - 330, yAt(0.76)); g.quadraticCurveTo(fx, yAt(0.66), fx + 330, yAt(0.76)); g.stroke();
  // three round windows (clear film, thin outline)
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.75)';
  [-210, 0, 210].forEach((dx, i) => { g.beginPath(); g.arc(fx + dx, yAt(i === 1 ? 0.8 : 0.82), 58, 0, TAU); g.stroke(); });
  // wordmark: light wide "BRRR" + heavy "Z"
  g.fillStyle = '#121212'; g.textBaseline = 'middle';
  g.font = '500 150px "Archivo Variable", sans-serif';
  const a = 'BRRR', b = 'Z';
  g.save(); g.translate(0, yAt(0.33)); g.scale(1.25, 1);
  const wa = g.measureText(a).width; g.font = '900 150px "Archivo Variable", sans-serif'; const wb = g.measureText(b).width;
  const x0 = fx / 1.25 - (wa + wb) / 2;
  g.font = '500 150px "Archivo Variable", sans-serif'; g.fillText(a, x0, 0);
  g.font = '900 150px "Archivo Variable", sans-serif'; g.fillText(b, x0 + wa + 6, 0);
  g.restore();
  return tex(c);
}

// ---------- toppings ----------
function sugaredMaterial(colour, { light = '#ffffff', transmission = 0.25 } = {}) {
  const c = canvas(256, 128), g = c.getContext('2d');
  const lg = g.createLinearGradient(0, 0, 0, 128);
  lg.addColorStop(0, light); lg.addColorStop(0.35, colour); lg.addColorStop(0.65, colour); lg.addColorStop(1, light);
  g.fillStyle = lg; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.5})`; g.fillRect(rnd() * 256, rnd() * 128, 1.5, 1.5); }
  return new THREE.MeshPhysicalMaterial({
    map: tex(c), roughness: 0.62, normalMap: sugarNormal, normalScale: new THREE.Vector2(1.1, 1.1),
    sheen: 0.6, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.5,
    transmission, thickness: 0.25, ior: 1.45,
  });
}

export function gummyRing(colour = '#e0283c', r = 0.2, tube = 0.42) {
  const light = new THREE.Color(colour).lerp(new THREE.Color('#fff7d6'), 0.55).getStyle();
  return new THREE.Mesh(new THREE.TorusGeometry(r, r * tube, 28, 72), sugaredMaterial(colour, { light }));
}

function ringLolly() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#e6c48f', roughness: 0.8 });
  const stick = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1.5, 0.045, 4, 0.04), wood);
  stick.position.y = 0.45; g.add(stick);
  ['#b9df4c', '#f4f0d8', '#c8e45a', '#f6e7a8', '#a9d941'].forEach((c, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.1, 28, 72), sugaredMaterial(c, { light: '#fbfbea', transmission: 0.1 }));
    ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1, 1.15);
    ring.position.y = -0.05 + i * 0.19; ring.rotation.z = rnd() * 3;
    g.add(ring);
  });
  return g;
}

function straws() {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.045, 0.045, 2.3, 32, 1, true);
  [['#e8283c', '#ffffff'], ['#3aa34a', '#ffffff']].forEach(([a, b], i) => {
    const c = canvas(64, 512), x = c.getContext('2d');
    x.fillStyle = b; x.fillRect(0, 0, 64, 512);
    x.fillStyle = a; for (let y = -64; y < 576; y += 64) { x.save(); x.translate(0, y); x.transform(1, 0.45, 0, 1, 0, 0); x.fillRect(0, 0, 64, 26); x.restore(); }
    const m = new THREE.MeshPhysicalMaterial({ map: tex(c, { repeat: [1, 3] }), roughness: 0.3, clearcoat: 0.5, side: THREE.DoubleSide });
    const s = new THREE.Mesh(geo, m); s.position.x = i * 0.11; g.add(s);
  });
  return g;
}

function miniBottle() {
  // 50 ml miniature: flat-shouldered flask, our own label (no third-party branding)
  const g = new THREE.Group();
  const prof = [[0, 0.004], [0.2, 0], [0.225, 0.03], [0.225, 0.62], [0.2, 0.7], [0.1, 0.8], [0.075, 0.86], [0.075, 1.0], [0.085, 1.02], [0.085, 1.06], [0, 1.06]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transmission: 1, roughness: 0.03, thickness: 0.35, ior: 1.52, clearcoat: 1, specularIntensity: 1, envMapIntensity: 1.6,
  }));
  glass.scale.set(1, 1, 0.62); g.add(glass);
  // inverted, so the spirit sits in the neck end (which is down)
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(2, 8).map((v) => new THREE.Vector2(Math.max(v.x - 0.015, 0), v.y)), 48), new THREE.MeshPhysicalMaterial({
    color: '#fff3cf', transmission: 0.9, roughness: 0.05, thickness: 0.4, ior: 1.36,
  }));
  liquid.scale.set(1, 1, 0.6); g.add(liquid);
  const lc = canvas(1024, 256), x = lc.getContext('2d');
  x.fillStyle = '#f5f2ea'; x.fillRect(0, 0, 1024, 256);
  x.translate(1024, 0); x.scale(-1, 1);
  x.fillStyle = '#c8102e'; x.beginPath(); x.arc(256, 92, 52, 0, TAU); x.fill();
  x.fillStyle = '#fff'; x.font = '900 60px "Archivo Variable", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('❄', 256, 94);
  x.fillStyle = '#111'; x.font = '900 46px "Archivo Variable", sans-serif'; x.fillText('BRRRZ', 256, 178);
  x.font = '600 20px "Archivo Variable", sans-serif'; x.fillText('RON BLANCO · 50 ML', 256, 214);
  x.fillStyle = '#c8102e'; x.fillRect(0, 238, 1024, 18);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.228, 0.42, 64, 1, true), new THREE.MeshStandardMaterial({ map: tex(lc), roughness: 0.55 }));
  label.scale.set(1, 1, 0.62); label.position.y = 0.34; g.add(label);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.16, 32), new THREE.MeshStandardMaterial({ color: '#cfcfcf', metalness: 1, roughness: 0.22 }));
  cap.position.y = 1.0; g.add(cap);
  return g;
}

// ---------- assemble ----------
export function createPouch(flavour = 'strawberry') {
  seed = 11;
  const fl = FLAVOURS[flavour];
  const root = new THREE.Group();

  const slushMat = new THREE.MeshPhysicalMaterial({
    map: slushColour(fl), normalMap: iceNormal([3, 5]), normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: iceRough, roughness: 0.8,
    emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.0,
  });
  const slush = new THREE.Mesh(bodyGeometry({ inset: 0.965, t1: FILL, mound: 0.22 }), slushMat);
  root.add(slush);

  const filmMat = new THREE.MeshPhysicalMaterial({
    color: '#fbfbf7', transmission: 1, roughness: 0.38, thickness: 0.06, ior: 1.46,
    normalMap: frostNormal, normalScale: new THREE.Vector2(0.35, 0.35),
    clearcoat: 0.3, clearcoatRoughness: 0.5, specularIntensity: 0.7, side: THREE.DoubleSide,
  });
  root.add(new THREE.Mesh(bodyGeometry({ inset: 1 }), filmMat));
  const seamMat = filmMat.clone(); seamMat.roughness = 0.55; seamMat.transmission = 0.85;
  root.add(new THREE.Mesh(seamGeometry(), seamMat));
  root.add(new THREE.Mesh(bodyGeometry({ inset: 1.004 }), new THREE.MeshStandardMaterial({ map: printTexture(), transparent: true, roughness: 0.45, depthWrite: false })));

  // toppings, heaped on the slush
  const top = new THREE.Group(); top.position.y = H * FILL + 0.12; root.add(top);
  const lolly = ringLolly(); lolly.position.set(-0.42, 0.25, 0.02); lolly.rotation.z = 0.2; lolly.rotation.x = -0.08; top.add(lolly);
  const st = straws(); st.position.set(-0.05, 0.75, -0.25); st.rotation.z = -0.12; st.rotation.x = -0.1; top.add(st);
  const bottle = miniBottle(); bottle.scale.setScalar(1.25);
  bottle.position.set(0.45, 1.25, 0.05); bottle.rotation.z = Math.PI - 0.45; top.add(bottle); // upside down, neck into the slush
  const cols = ['#e0283c', '#3fae3a', '#f2c230', '#e0283c', '#7ccf3c', '#f2c230', '#e0283c', '#3fae3a', '#ff8a1c', '#f2c230', '#e0283c', '#7ccf3c'];
  cols.forEach((c, i) => {
    const r = gummyRing(c, 0.17 + rnd() * 0.04);
    const a = (i / cols.length) * TAU * 1.3 + rnd() * 0.4;
    const rad = 0.18 + (i % 3) * 0.2;
    r.position.set(Math.cos(a) * rad * 1.4, 0.02 + (i > 6 ? 0.22 : 0) + rnd() * 0.1, Math.sin(a) * rad * 0.5);
    r.rotation.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
    top.add(r);
  });

  root.position.y = -H / 2;
  const wrap = new THREE.Group(); wrap.add(root);
  wrap.userData = { slushMat };
  return wrap;
}
