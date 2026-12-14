// Generates the print textures used by build_pouch.py (pouch print, mini bottle label).
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');
GlobalFonts.registerFromPath(path.join(__dirname, 'archivo-latin-standard-normal.woff2'), 'ArchivoV');
const out = path.join(__dirname, '..', 'tex');
fs.mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2;

// Pouch print. u = arc length around the pouch (front centre at u = 0.75), v = height (0 bottom).
{
  const W = 4096, H = 4096, c = createCanvas(W, H), g = c.getContext('2d');
  const fx = W * 0.75, y = (t) => H - t * H;
  // smile (yellow) with three round windows above it
  g.strokeStyle = '#f2d43a'; g.lineWidth = 26; g.lineCap = 'round';
  g.beginPath(); g.moveTo(fx - 640, y(0.74)); g.quadraticCurveTo(fx, y(0.6), fx + 640, y(0.74)); g.stroke();
  g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,0.9)';
  [[-400, 0.80], [0, 0.785], [400, 0.80]].forEach(([dx, t]) => { g.beginPath(); g.arc(fx + dx, y(t), 120, 0, TAU); g.stroke(); });
  // wordmark: light wide BRRR + heavy Z
  g.fillStyle = '#121212'; g.textBaseline = 'middle';
  const size = 300;
  g.font = `500 ${size}px ArchivoV`; const wa = g.measureText('BRRR').width;
  g.font = `900 ${size}px ArchivoV`; const wb = g.measureText('Z').width;
  g.save(); g.translate(fx, y(0.3)); g.scale(1.3, 1);
  const x0 = -(wa + wb + 12) / 2;
  g.font = `500 ${size}px ArchivoV`; g.fillText('BRRR', x0, 0);
  g.font = `900 ${size}px ArchivoV`; g.fillText('Z', x0 + wa + 12, 0);
  g.restore();
  g.font = `600 58px ArchivoV`; g.textAlign = 'center';
  g.fillText('FROZEN SLUSH COCKTAIL · 500 ML', fx, y(0.235));
  fs.writeFileSync(path.join(out, 'pouch_print.png'), c.toBuffer('image/png'));
}

// Mini bottle label — white-rum miniature, Carta Blanca style (user supplied the brand choice).
// u wraps the bottle once; the label face is drawn at u = 0.25 and u = 0.75.
{
  const W = 2048, H = 560, c = createCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#b8962e'; g.fillRect(0, 10, W, 6); g.fillRect(0, H - 16, W, 6);
  for (const fx of [W * 0.25, W * 0.75]) {
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#111'; g.font = 'bold 30px Georgia'; g.fillText('ESTABLISHED 1862', fx, 70);
    // emblem: red disc with gold ring (no bat artwork)
    g.fillStyle = '#c8102e'; g.beginPath(); g.arc(fx, 150, 58, 0, TAU); g.fill();
    g.strokeStyle = '#b8962e'; g.lineWidth = 6; g.beginPath(); g.arc(fx, 150, 64, 0, TAU); g.stroke();
    g.fillStyle = '#111'; g.font = 'bold 128px Georgia'; g.fillText('BACARDÍ', fx, 320);
    g.fillStyle = '#c8102e'; g.font = 'bold 46px Georgia'; g.fillText('CARTA BLANCA', fx, 384);
    g.fillStyle = '#111'; g.font = 'italic 32px Georgia'; g.fillText('Superior White Rum', fx, 432);
    g.font = '26px Georgia'; g.fillText('50 ml  ·  37.5% vol', fx, 500);
  }
  fs.writeFileSync(path.join(out, 'bottle_label.png'), c.toBuffer('image/png'));
}
console.log('textures written to', out);
