# BRRRZ — frozen slush cocktail site (project 05) — design

Status: DRAFT, awaiting approval together with the hero mockup.
Source pack: `../05-zapp-energy/_source/` (brief, DESIGN.md, recording frames, assets). Reference only.

## Intent
Portfolio showpiece: rebuild the *structure and energy* of the zappenergy.in recording, but more
beautiful, with an original brand. Zapp (and ZALA BAR, whose product inspired the hero) are real live
brands, so **no** name, logo, copy, photo, video, GLB or font file of theirs ships.

## Brand
- Name **BRRRZ**. Tagline: *Freeze your lazy soul.*
- Product: frozen cocktail slush in a frosted stand-up pouch (500 ml), layered colour bands of shaved
  ice, topped with sour candy rings, an ice lolly, two candy-stripe straws, optional unbranded mini
  shot bottle ("+ add a shot", legal drinking age only).
- Flavours (8, user asked for more on 2026-12-09): **Strawberry Sour Lime** (red/lemon/lime — hero),
  **Mango Sunrise** (orange/yellow), **Rainbow Riot** (multi-band), **Blue Raz Blizzard**
  (blue/ice-white), **Watermelon Sour** (pink/green rind), **Piña Colada** (pineapple/coconut cream),
  **Grape Fizz** (purple/magenta), **Cola Lime** (cola brown/lime). Gummy and lolly colours follow
  the flavour. Each gets its own Cycles still for the flavour picker. Prices in ₹ (sample: ₹349 pouch, +₹150 shot) — sample content, client to confirm.

## Look — "orange candy studio" (user choice, 2026-12-09; dark neon lab was tried and rejected)
- Ground: saturated studio orange #EE4F1F, ink #111111, cream #FFF4E0. Whole-section fields of
  sour lime #C6E44A, strawberry #E02B3E and cream; soft studio light, real contact shadows.
- The pouch must match the user's reference photos: tall frosted stand-up pouch with heat-sealed side
  seams, grainy layered shaved-ice slush (lime/yellow with strawberry bands), smile print with three
  round windows, heaped sugared gummy rings, stacked ring lolly on a stick, two striped straws and an
  upside-down 50 ml mini rum bottle (own BRRRZ label — no Bacardi branding).

## 3D pipeline (user choice: Blender + Cycles)
- Model and shade in Blender 5.2 (headless scripts, one heavy job at a time — laptop overheats).
- Cycles renders: a hero turntable/fly-in frame sequence scrubbed on scroll (WebP), product stills
  for cards and flavour variants.
- GLB export with baked textures for the live bits (flavour builder, FAQ spinner) in three.js.
- Type: one family, heavy wide italic display + regular text — Archivo (900 italic, width 125) via
  @fontsource (OFL). Zapp's futuramin file is NOT used.
- Pill buttons (9999px), flat fills; motion 150–300 ms for UI, cinematic for 3D.

## Stack (my call)
React 18 + Vite, three.js via @react-three/fiber + drei + postprocessing (bloom), GSAP ScrollTrigger +
Lenis for scroll; Node/Express server for menu JSON, cart/order mock and the signup form. One fixed
WebGL canvas behind the page; the pouch travels between sections on scroll.

## Sections (order follows the recording)
1. **Hero — the slush lab.** Procedural 3D scene: dark lab wall with glowing candy-colour monitor
   panels (flavour levels), a slush machine drum with a swirling dome below, the pouch floating and
   turning with the cursor, candy rings / lolly / ice crystals orbiting. Top nav (wordmark + ZAPP-style
   links: SLUSH, FLAVOURS, INSIDE, FAQ, WAIVER, ORDER), right vertical index, left socials.
   h1 "Slush, but make it loud." + one line + "Build yours" button.
2. **Manifesto.** Pouch tilts beside a big statement; key words lit in flavour colours on scroll.
3. **Choose your flavour — the live thing.** Full-bleed split fields that slide to the chosen flavour
   colour; the visitor picks flavour, toppings (rings / lolly / shot) and sees the 3D pouch rebuild
   live, with running price. Works by thumb; plain radio-form fallback.
4. **What's inside.** Card deck (the recording's 01–08 stack) re-done as flippable 3D-ish cards:
   shaved ice, real fruit purée, sour candy rings, ice lolly, stripe straws, −6 °C served, reusable
   stand-up pouch, optional shot.
5. **FAQ.** Accordion left, rotating pouch/machine right.
6. **Brain-freeze waiver.** Hands-holding-document scene → signup band (name, email, consent) posting
   to the Node API.
7. **Order.** Menu cards rendered from the 3D model (stills), pack sizes, add to cart, cart drawer,
   `#checkout` stub (no fake payment form).
8. **Footer.** "ORDER NOW" marquee, links, full-width BRRRZ wordmark.

## Non-goals / anti-goals
- No real payments, no accounts. No invented reviews or press quotes (recording had reviews — we show
  none rather than fake them).
- Anti-goal: a 1:1 Zapp clone with a swapped logo; a page that looks finished only while animating.

## Quality bar
Hero 60 fps desktop, ≥30 fps mid phone (DPR cap, reduced effects), LCP < 2.5 s, reduced-motion path,
keyboard-complete controls. Jury pass at the end.

## Left to the builder
Exact copy deck, card stills, easing curves, phone compositions.
