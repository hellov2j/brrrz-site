# BRRRZ Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-page BRRRZ frozen-slush-cocktail site in the structure of the Zapp recording, orange candy studio look, with the locked Blender pouch as hero.

**Architecture:** Blender renders (Cycles) produce transparent cut-out stills per flavour and a 48-frame turntable; the page scrubs the turntable on scroll in a canvas and layers live three.js (react-three-fiber) sugared gummies and ice crystals around it. A small Express server serves the menu and takes cart and signup posts. Content lives in one module so copy and prices change in one place.

**Tech Stack:** Blender 5.2 (headless), Node 22, Vite 6 + React 18, three + @react-three/fiber + @react-three/drei, gsap (ScrollTrigger) + lenis, Express 4, Vitest + @testing-library/react + supertest, sharp (WebP encode).

**Spec:** `docs/specs/2026-12-09-brrrz-design.md`

## Global Constraints
- Ground #EE4F1F, ink #111111, cream #FFF4E0, lime #C6E44A, strawberry #E02B3E; flat fills, pill buttons 9999px.
- One family: Archivo Variable (@fontsource-variable/archivo), heavy wide italic display; no futuramin, no Zapp/ZALA assets or copy.
- 8 flavours, ids: strawberry, mango, rainbow, blueraz, watermelon, pinacolada, grape, colalime. Prices: pouch ₹349, shot +₹150, sample — flagged for client.
- No invented reviews, press or stats; no payment form (`#checkout` stub).
- Blender: one heavy job at a time (laptop overheats); 16:20 aspect stills.
- Every animation has a `prefers-reduced-motion` path; every control keyboard-reachable.

## Review Focus
- Turntable frames not yet loaded when the user scrolls fast → show nearest loaded frame, never blank (Task 3 test `nearestLoaded`).
- Phone (390 px) with WebGL unavailable → static flavour still, page still complete (Task 3 test `fallback renders img`).
- Signup with empty/invalid email or unticked consent → 400 with field errors, form shows them (Task 2 + Task 7 tests).
- Cart quantity 0 or negative, unknown flavour id → server rejects 400 (Task 2 test).
- Flavour picker driven by keyboard only (arrow keys in radiogroup) updates price and still (Task 5 test).

---

### Task 1: Final renders

**Files:**
- Modify: `blender/build_pouch.py` (add `--cutout`, `--turntable N`, `--res WxH`, product parent `GRP-product`)
- Create: `blender/render_all.sh`, `site/scripts/encode.mjs`
- Output: `blender/renders/final/cut_<id>.png` (8), `blender/renders/final/turn/####.png` (48), `blender/renders/final/hero_strawberry.png`

- [ ] Parent every product object without a parent to empty `GRP-product` at origin.
- [ ] `--cutout`: `film_transparent = True`, cyclorama `is_shadow_catcher = True`.
- [ ] `--turntable N`: frames 1..N, `GRP-product.rotation_euler.z` linear 0→2π over N+1, `render(animation=True)`, output `turn/####`.
- [ ] `render_all.sh`: sequential — 8 cut-outs 1080×1350 @128 samples, then turntable 48 frames 800×1000 @40 samples cut-out. Run in background.
- [ ] `encode.mjs`: sharp → `site/public/media/cut/<id>.webp` (q82) and `turn/<nn>.webp` (q78, plus `turn-m/` at 480 w).
- [ ] Verify: 8 + 48 files exist, open 3 frames and 2 cut-outs by eye (transparency + shadow present).

### Task 2: Server

**Files:**
- Create: `site/server/index.js`, `site/server/app.js`, `site/server/store.js`, `site/src/content.js` (shared), `site/server/app.test.js`

**Interfaces:**
- Produces: `GET /api/menu → {flavours:[{id,name,tagline,colours:{field,ink}}], prices:{pouch:349, shot:150}}`; `POST /api/cart {items:[{id,qty,shot:boolean}]} → {total}`; `POST /api/signup {name,email,consent} → 201 {ok:true}` | `400 {errors:{field:msg}}`. `createApp(store)` exported from `app.js`.

- [ ] Tests (supertest): menu returns 8 flavours with ids listed above; cart `[{id:'mango',qty:2,shot:true}]` → total 998; qty 0 → 400; id `'zapp'` → 400; signup missing email → 400 `errors.email`; consent false → 400 `errors.consent`; valid → 201 and store has 1 entry.
- [ ] Implement; store = JSON file `server/data/signups.json` (gitignored), in-memory for tests.
- [ ] Vite dev proxy `/api → :8790`. Commit.

### Task 3: Scaffold, tokens, hero turntable

**Files:**
- Create: `site/` (Vite React), `src/styles/tokens.css`, `src/main.jsx`, `src/App.jsx`, `src/hero/Turntable.jsx`, `src/hero/frames.js`, `src/hero/Candy3D.jsx`, `src/nav/Nav.jsx`, `src/nav/SideIndex.jsx`, tests beside files.

**Interfaces:**
- `frames.js`: `frameUrl(i:number, mobile:boolean):string`, `nearestLoaded(i:number, loaded:Set<number>):number`, `progressToFrame(p:number, n=48):number` (wraps, 0≤p≤1).
- `Turntable({progress})` draws to canvas; `Candy3D` = r3f canvas of 10 sugared gummy torus meshes + 300 ice-crystal points drifting, pointer parallax.

- [ ] Tests: `progressToFrame(0)=0`, `(1)=47`, `(0.5)=24`; `nearestLoaded(10,{4,12})=12`, `({4})=4`; Turntable with `matchMedia` reduced-motion or no WebGL renders `<img alt="BRRRZ Strawberry Sour Lime slush pouch">`.
- [ ] Hero layout: h1 "Freeze your lazy soul." (≤2 lines at 390/1440), lede "Frozen cocktail slush in a stand-up pouch, heaped with sour sugar rings. Eight flavours, −6 °C, from ₹349.", button "Build yours" → `#flavours`. Turntable pinned 200vh, rotates with scroll; Candy3D behind/in front layers.
- [ ] Nav: wordmark, SLUSH FLAVOURS INSIDE FAQ WAIVER, "Order now" pill; right SideIndex tracks active section (IntersectionObserver). Commit.

### Task 4: Manifesto
- [ ] Section `#slush`: cut-out pouch tilted left, statement right (≤25 words, `<p>`), key words "real fruit", "shaved ice", "zero chill" highlight on scroll (gsap, reduced-motion = static highlight). Test: statement is a `<p>` and has 3 `<mark>`.

### Task 5: Flavour picker (the live thing)
**Interfaces:** consumes `content.flavours`, `content.prices`.
- [ ] `role="radiogroup"` of 8 swatches; selected flavour sets section field colour (whole-section field, 400ms transition), crossfades cut-out still, shows name/tagline; toggle "+ add a shot (₹150, 21+)"; qty stepper; live total; "Add to cart" → cart context.
- [ ] Tests: ArrowRight from strawberry selects mango and price stays 349; toggling shot → 499; qty 2 + shot → 998.

### Task 6: Inside (card deck) + FAQ
- [ ] `#inside`: 8 stacked cards (shaved ice, real fruit purée, sour sugar rings, ring lolly, striped straws, −6 °C, reusable stand-up pouch, optional shot) fanned; drag/arrow buttons cycle; each card a flat field colour with its own render crop. Test: next button moves card 1 to back, focus stays on button.
- [ ] `#faq`: 7 real questions (what is it, sizes, how cold, allergens, alcohol/age, delivery area, reuse pouch) — `<details>` accordion; right column Candy3D single spinning gummy. Test: each `<summary>` toggles its answer.

### Task 7: Brain-freeze waiver + Order + Footer
- [ ] `#waiver`: printed "Brain-Freeze Waiver" document (HTML, paper texture from render) + lime band form (name, email, consent) → `/api/signup`, shows field errors from server. Test: server 400 errors render beside fields with `aria-describedby`.
- [ ] `#order`: 8 menu cards (cut-out on flavour field, name, ₹349, add), cart drawer (`dialog`), totals from `/api/cart`, "Checkout" → `#checkout` stub. Test: adding 2 items shows count 2 in nav pill.
- [ ] Footer: "ORDER NOW" marquee, links, full-width BRRRZ wordmark, CC0 texture credit not required (note in README).

### Task 8: Motion, QA, ship
- [ ] Entrances per section (heading → text → picture, 70ms stagger), hover/press on all controls, lenis smooth scroll.
- [ ] Gates: `npm test` green; design-taste `inspect.mjs` 0 FAIL at 1440/768/390 on `vite build && vite preview`; jury run, fix top 3; Lighthouse LCP < 2.5 s desktop.
- [ ] `.claude/launch.json` entries `brrrz-dev` (5186), `brrrz-server` (8790); NOTES.md resume file. Commit.
