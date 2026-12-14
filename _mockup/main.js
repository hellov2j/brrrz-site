import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/archivo/standard-italic.css';
import './style.css';
import { createPouch, gummyRing } from './pouch.js';

await document.fonts.load('italic 900 80px "Archivo Variable"');

const canvas = document.querySelector('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#050505');
scene.fog = new THREE.Fog('#050505', 9, 22);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;

const STUDIO = new URLSearchParams(location.search).has('studio');
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
camera.position.set(0, 0.4, 9);

// ---------- lab: wall of glowing monitors ----------
function monitorTex(col, seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#050805'; g.fillRect(0, 0, 256, 160);
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = col;
  for (let i = 0; i < 6; i++) { const w = 40 + rnd() * 170; g.globalAlpha = 0.5 + rnd() * 0.5; g.fillRect(16, 18 + i * 22, w, 12); }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const lab = new THREE.Group(); scene.add(lab);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: '#0b0d0b', roughness: 0.9 }));
wall.position.z = -8; lab.add(wall);
const monCols = ['#c6f432', '#ff2d55', '#c6f432', '#ff9f1c', '#c6f432', '#5ee6ff'];
const monitors = [];
for (let side of [-1, 1]) {
  for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) {
    const col = monCols[(r + k + (side > 0 ? 2 : 0)) % monCols.length];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.92), new THREE.MeshBasicMaterial({ map: monitorTex(col, r * 7 + k * 3 + side * 11 + 40), toneMapped: false }));
    m.material.color.setScalar(1.6);
    m.position.set(side * (4.6 + k * 1.75), 2.6 - r * 1.15, -7.9);
    lab.add(m); monitors.push(m);
  }
}
// shelves / racks
for (let side of [-1, 1]) for (let r = 0; r < 5; r++) {
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.6), new THREE.MeshStandardMaterial({ color: '#151815', roughness: 0.6, metalness: 0.5 }));
  shelf.position.set(side * 5.5, 3.2 - r * 1.15, -7.6); lab.add(shelf);
}

// ---------- slush machine below (replaces the cauldron) ----------
const machine = new THREE.Group(); machine.position.set(0, -3.55, -1.2); scene.add(machine);
const steel = new THREE.MeshStandardMaterial({ color: '#2a2d2f', metalness: 1, roughness: 0.32 });
const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.4, 1.3, 96, 1, true), steel);
machine.add(drum);
const rim = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.08, 16, 96), steel); rim.rotation.x = Math.PI / 2; rim.position.y = 0.65; machine.add(rim);
const swirlTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const cols = ['#ff2d55', '#ffd23f', '#ff9f1c', '#c6f432'];
  for (let i = 0; i < 260; i++) {
    g.fillStyle = cols[i % 4]; g.globalAlpha = 0.6;
    const a = i * 0.21, r = (i / 260) * 250;
    g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 26, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const slushTop = new THREE.Mesh(new THREE.CircleGeometry(2.25, 96), new THREE.MeshStandardMaterial({ map: swirlTex, roughness: 0.5, emissive: '#ff2d55', emissiveIntensity: 0.02 }));
slushTop.rotation.x = -Math.PI / 2; slushTop.position.y = 0.5; machine.add(slushTop);
// two neon strips on the drum front (pink + lime, like the reference's red/green glow)
[['#ff2d55', -0.7], ['#c6f432', 0.7]].forEach(([c, x]) => {
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.05), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  strip.material.color.multiplyScalar(2.2);
  strip.position.set(x * 1.9, 0, 2.15); strip.rotation.y = x * 0.35; machine.add(strip);
  const pl = new THREE.PointLight(c, 18, 8, 2); pl.position.set(x * 2, 0.3, 2.8); machine.add(pl);
});

// ---------- lights ----------
const key = new THREE.SpotLight('#ffffff', 34, 20, 0.45, 0.6, 1.5); key.position.set(0.5, 7, 4); key.target.position.set(0, 0, 0); scene.add(key, key.target);
const rimPink = new THREE.PointLight('#ff2d55', 30, 12, 2); rimPink.position.set(-3.5, 1.5, -1.5); scene.add(rimPink);
const rimLime = new THREE.PointLight('#c6f432', 26, 12, 2); rimLime.position.set(3.5, 0.5, -1.5); scene.add(rimLime);
const fillL = new THREE.PointLight('#ffb36b', 8, 14, 2); fillL.position.set(2, 1, 6); scene.add(fillL);

// ---------- the pouch ----------
const pouch = createPouch('strawberry');
pouch.scale.setScalar(0.66);
scene.add(pouch);

// orbiting candy
const orbiters = [];
['#e0283c', '#3fae3a', '#f2c230', '#ff8a1c'].forEach((a, i) => {
  const r = gummyRing(a, 0.2); scene.add(r);
  orbiters.push({ m: r, ph: i * 1.7, rad: 2.0 + (i % 2) * 0.5, y: -0.6 + i * 0.5, sp: 0.25 + i * 0.05 });
});

// ice crystals
const N = 700;
const pts = new Float32Array(N * 3), spd = new Float32Array(N);
for (let i = 0; i < N; i++) { pts[i * 3] = (Math.random() - 0.5) * 14; pts[i * 3 + 1] = (Math.random() - 0.5) * 9; pts[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1; spd[i] = 0.1 + Math.random() * 0.35; }
const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
const spark = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(190,240,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const crystals = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.06, map: spark, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#bff3ff' }));
scene.add(crystals);

if (STUDIO) {
  document.body.classList.add('studio');
  scene.background = new THREE.Color('#ee4f1f'); scene.fog = null;
  scene.traverse((o) => { if (o.isLight) o.visible = false; });
  lab.visible = false; machine.visible = false; crystals.visible = false; orbiters.forEach((o) => (o.m.visible = false));
  scene.environmentIntensity = 1.0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#ff5a24', roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.12; floor.receiveShadow = true; scene.add(floor);
  const wallS = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), floor.material); wallS.position.z = -6; scene.add(wallS);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const k = new THREE.DirectionalLight('#fff4e6', 2.0); k.position.set(-3, 6, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 6; scene.add(k);
  const f = new THREE.DirectionalLight('#ffd0b0', 0.8); f.position.set(4, 2, 3); scene.add(f);
  pouch.traverse((o) => { if (o.isMesh) o.castShadow = true; });
}

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.5, 0.97);
if (!STUDIO) composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h;
  const phone = w < 760;
  camera.position.z = phone ? 12.5 : 9;
  pouch.position.x = STUDIO ? 0 : phone ? 0 : 1.35;
  pouch.position.y = STUDIO ? 0.0 : phone ? 0.9 : -0.75;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const mouse = new THREE.Vector2();
addEventListener('pointermove', (e) => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();
function tick() {
  const t = reduce ? 1.2 : clock.getElapsedTime();
  pouch.rotation.y += ((mouse.x * 0.6 + Math.sin(t * 0.4) * 0.35) - pouch.rotation.y) * 0.05;
  pouch.rotation.x += ((-mouse.y * 0.15) - pouch.rotation.x) * 0.05;
  pouch.rotation.z = Math.sin(t * 0.7) * 0.06 - 0.08;
  pouch.children[0].position.y = -1.7 + Math.sin(t * 1.1) * 0.08;
  orbiters.forEach((o) => {
    const a = t * o.sp + o.ph;
    o.m.position.set(pouch.position.x + Math.cos(a) * o.rad, o.y + Math.sin(t + o.ph) * 0.2, Math.sin(a) * o.rad * 0.6);
    o.m.rotation.x = t * 0.6 + o.ph; o.m.rotation.y = t * 0.4;
  });
  const p = pg.attributes.position.array;
  for (let i = 0; i < N; i++) { p[i * 3 + 1] += spd[i] * 0.006; if (p[i * 3 + 1] > 4.5) p[i * 3 + 1] = -4.5; }
  pg.attributes.position.needsUpdate = true;
  slushTop.rotation.z = t * 0.3;
  camera.position.x += (mouse.x * 0.25 - camera.position.x) * 0.03;
  camera.lookAt(0, 0, 0);
  composer.render();
  if (!reduce) requestAnimationFrame(tick);
}
tick();
document.body.classList.add('ready');
