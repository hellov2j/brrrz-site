import { useEffect, useRef } from 'react';
import { gsap } from '../motion.js';
import COUNTS from './seq-manifest.json';

// The hero pouch as real Cycles renders (blender/render_seq.sh): each flavour is
// N cut-outs of the product sweeping -12..+12 deg (0.6 deg a step). They play as a slow
// sine swing, neighbouring frames blended by true linear interpolation (additive, so
// transparent edges never double), which keeps it smooth at any frame rate.
// A flavour change wipes the new render up from the bottom behind a soft frost edge.

const frames = (id) => COUNTS[id] || 10;
const PERIOD = 10; // seconds for one full swing there and back
const src = (id, i) => `/media/seq/${id}/f${String(i).padStart(2, '0')}.webp`;

const cache = new Map();
function load(id) {
  if (!cache.has(id)) {
    // decoded off the main thread into ImageBitmaps, so the first draw never stalls on a
    // decode or upload (that stall was the glitch on the first flavour wipe)
    const imgs = Array.from({ length: frames(id) }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.src = src(id, i); return im; });
    const entry = { imgs, ready: null };
    entry.ready = Promise.all(imgs.map(async (im, i) => {
      if (!im.decode) return;
      try { await im.decode(); if (typeof createImageBitmap === 'function') imgs[i] = await createImageBitmap(im); } catch { /* keep the <img> */ }
    }));
    cache.set(id, entry);
  }
  return cache.get(id);
}

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

export default function PouchFrames({ flavour, next, paused, glow }) {
  const glowRef = useRef(glow);
  glowRef.current = glow;
  const canvas = useRef(null);
  const glowCanvas = useRef(null);
  const st = useRef({ cur: flavour, to: null, wipe: 0 });
  const hold = useRef(paused);
  hold.current = paused;

  // preload the one coming up so the wipe never waits
  useEffect(() => { if (next) load(next); }, [next]);

  useEffect(() => {
    const s = st.current;
    if (flavour === s.cur && !s.to) { load(flavour); return; }
    let tw;
    let alive = true;
    load(flavour).ready.then(() => {
      if (!alive) return;
      s.to = flavour; s.wipe = 0;
      tw = gsap.to(s, { wipe: 1, duration: 1.8, ease: 'power2.inOut', onComplete: () => { s.cur = flavour; s.to = null; s.wipe = 0; } });
    });
    return () => { alive = false; tw?.kill(); };
  }, [flavour]);

  useEffect(() => {
    const c = canvas.current; const ctx = c.getContext?.('2d');
    if (!ctx || typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined; // no 2D canvas (tests): nothing to draw
    const off = document.createElement('canvas'); const octx = off.getContext('2d');
    const s = st.current;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);

    const fit = () => {
      const r = c.getBoundingClientRect(); const d = Math.min(window.devicePixelRatio || 1, 2);
      c.width = off.width = Math.round(r.width * d); c.height = off.height = Math.round(r.height * d);
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(c);
    // warm the offscreen layer once (allocation + gradient/composite paths) before any wipe needs it
    octx.globalCompositeOperation = 'destination-in'; octx.fillStyle = octx.createLinearGradient(0, 0, 0, 1); octx.fillRect(0, 0, 1, 1);
    octx.globalCompositeOperation = 'source-over'; octx.drawImage(c, 0, 0, 1, 1); ctx.drawImage(off, 0, 0, 1, 1); octx.clearRect(0, 0, off.width, off.height);

    // draw one flavour (onto a CLEARED context) at swing phase u (0..1): frames a and b
    // mixed as (1-k)*a + k*b with 'lighter', the exact blend for premultiplied alpha
    const drawPouch = (g, id, u) => {
      const { imgs } = load(id);
      const p = u * (imgs.length - 1);
      const a = Math.floor(p), b = Math.min(imgs.length - 1, a + 1), k = p - a;
      const ok = (im) => im.width > 0 && (im.complete !== false);
      const im = imgs[a]; if (!ok(im)) return;
      const scale = c.height / im.height; const w = im.width * scale; const x = (c.width - w) / 2;
      if (k < 0.002 || !ok(imgs[b])) { g.drawImage(im, x, 0, w, c.height); return; }
      g.globalAlpha = 1 - k; g.drawImage(im, x, 0, w, c.height);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.drawImage(imgs[b], x, 0, w, c.height);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    };

    const gw = glowCanvas.current; const gc = gw?.getContext('2d'); let glowCol = '';
    let swingT = 0, last = performance.now();
    const tick = () => {
      const now = performance.now(); const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!visible) return;
      if (!hold.current) swingT += dt;
      const p = (Math.sin((swingT / PERIOD) * Math.PI * 2) + 1) / 2;
      ctx.clearRect(0, 0, c.width, c.height);
      drawPouch(ctx, s.cur, p);
      // the flavour's own glow, on its own canvas behind; repainted only while it changes
      // (a full-screen CSS gradient swap repainted the hero and hitched)
      const gl = glowRef.current;
      if (gl && gl[s.cur] && gc) {
        const A = rgb(gl[s.cur]); const B = s.to ? rgb(gl[s.to]) : A; const k = s.to ? s.wipe : 0;
        const col = A.map((v, n) => Math.round(v + (B[n] - v) * k)).join(',');
        if (col !== glowCol || gw.width !== c.width) {
          glowCol = col; gw.width = c.width; gw.height = c.height;
          gc.save(); gc.translate(gw.width * 0.5, gw.height * 0.5); gc.scale(gw.width * 0.34, gw.height * 0.48);
          const rg = gc.createRadialGradient(0, 0, 0, 0, 0, 1);
          rg.addColorStop(0, `rgba(${col},0.7)`); rg.addColorStop(0.72, `rgba(${col},0)`);
          gc.fillStyle = rg; gc.fillRect(-1, -1, 2, 2); gc.restore();
        }
      }
      if (s.to) {
        // new flavour on an offscreen layer, masked by a feathered edge rising from the bottom
        octx.clearRect(0, 0, off.width, off.height);
        drawPouch(octx, s.to, p);
        const edge = c.height * (1.08 - s.wipe * 1.16); const feather = c.height * 0.07;
        octx.globalCompositeOperation = 'destination-in';
        const g = octx.createLinearGradient(0, edge - feather, 0, edge + feather);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        octx.fillStyle = g; octx.fillRect(0, 0, off.width, off.height);
        octx.globalCompositeOperation = 'source-over';
        ctx.drawImage(off, 0, 0);
        // frost line riding the edge, clipped to the pouch itself
        octx.clearRect(0, 0, off.width, off.height);
        drawPouch(octx, s.to, p);
        octx.globalCompositeOperation = 'source-in';
        const f = octx.createLinearGradient(0, edge - feather * 0.6, 0, edge + feather * 0.6);
        f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.5, 'rgba(250,253,255,0.85)'); f.addColorStop(1, 'rgba(255,255,255,0)');
        octx.fillStyle = f; octx.fillRect(0, 0, off.width, off.height);
        octx.globalCompositeOperation = 'source-over';
        ctx.drawImage(off, 0, 0);
      }
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <>
      {glow && <canvas ref={glowCanvas} className="pouch-frames pouch-frames--glow" aria-hidden="true" />}
      <canvas ref={canvas} className="pouch-frames" aria-hidden="true" />
    </>
  );
}
