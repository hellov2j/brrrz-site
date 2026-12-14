# BRRRZ — working notes

## 2026-12-10 — Cycles frame hero (commit 520cbc4)
- Hero/picker/FAQ pouch = Cycles cut-out frames (10 per flavour, ±20°), played by site/src/hero/PouchFrames.jsx.
- Click toppings = 12-frame Cycles sprites (blender/build_toppings.py), site/src/hero/ToppingSprite.jsx.
- Raw PNGs in blender/renders/ (git-ignored, kept on disk); web WebP in site/public/media/seq and /tops (committed).
- After a crash: `bash blender/resume.sh` (skips finished sets), then `node site/scripts/encode.mjs`, `npx vite build`, commit.
- 2026-12-10: cut to 3 flavours (strawberry, mango, rainbow), each 40 smooth frames. Others removed from site + scripts.
