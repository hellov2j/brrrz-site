// Blender renders -> web media. Run after render_all.sh: `npm run encode`.
// A flavour whose cut-out is not rendered yet borrows strawberry and is listed as a stand-in.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { flavourIds } from '../src/content.js';

const SRC = path.resolve('../blender/renders/final');
const OUT = path.resolve('public/media');
const mk = (d) => fs.mkdirSync(path.join(OUT, d), { recursive: true });
mk('cut');

const standIns = [];
for (const id of flavourIds) {
  let src = path.join(SRC, `cut_${id}.png`);
  if (!fs.existsSync(src)) { standIns.push(id); src = path.join(SRC, 'cut_strawberry.png'); }
  if (!fs.existsSync(src)) continue;
  await sharp(src).resize({ width: 900 }).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT, 'cut', `${id}.webp`));
}

const hero = path.join(SRC, 'hero_strawberry.png');
if (fs.existsSync(hero)) await sharp(hero).resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' }).jpeg({ quality: 82 }).toFile(path.join(OUT, 'og.jpg'));

console.log(`cut-outs: ${flavourIds.length - standIns.length} real, stand-ins: ${standIns.join(', ') || 'none'}`);

// Hero/picker/FAQ pouch frames and click-topping sprites, straight from Cycles.
// A flavour uses the smooth 40-frame set (renders/seq40) once it is complete, else the
// old 10-frame set; src/hero/seq-manifest.json tells the player how many each has.
const R = path.resolve('../blender/renders');
const pngs = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((n) => n.endsWith('.png')).sort() : []);
let seqN = 0, topN = 0; const counts = {};
const enc = async (src, outDir, w) => {
  fs.rmSync(path.join(OUT, outDir), { recursive: true, force: true }); mk(outDir);
  for (const f of pngs(src)) await sharp(path.join(src, f)).resize({ width: w }).webp({ quality: 84, alphaQuality: 92, effort: 5 }).toFile(path.join(OUT, outDir, f.replace('.png', '.webp')));
  return pngs(src).length;
};
fs.rmSync(path.join(OUT, 'seq'), { recursive: true, force: true });
for (const id of flavourIds) {
  const smooth = path.join(R, 'seq40', id);
  const src = pngs(smooth).length >= 40 ? smooth : path.join(R, 'seq', id);
  counts[id] = await enc(src, path.join('seq', id), 720); seqN += counts[id];
}
fs.writeFileSync(path.resolve('src/hero/seq-manifest.json'), JSON.stringify(counts, null, 2) + '\n');
for (const id of fs.existsSync(path.join(R, 'tops')) ? fs.readdirSync(path.join(R, 'tops')) : []) topN += await enc(path.join(R, 'tops', id), path.join('tops', id), 480);
console.log(`frames: ${seqN} pouch, ${topN} topping`);
