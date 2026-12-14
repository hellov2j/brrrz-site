# BRRRZ — DESIGN.md

Reference: zappenergy.in screen recording (structure, energy, section order). Product, brand, copy
and media are original. Spec: `docs/specs/2026-12-09-brrrz-design.md`. Plan:
`docs/superpowers/plans/2026-12-09-brrrz-site.md`.

## Concept card
- **Idea:** A brain-freeze you scroll into: the real slush pouch spins and drops through the page
  while sugared candy rains around it.
- **Metaphor:** a slush-bar counter: pour, top, seal, hand over.
- **Signature:** Zapp-style hero. The real Cycles pouch floats and swaps flavour every 3.2 s
  (drop-in, jelly wobble), the studio glow and the live three.js sugared gummies take that flavour's
  colours, and a tap anywhere bursts sugared rings and ice cubes from the tap point. Dots + pause
  button control the rotation (WCAG 2.2.2). Pouch cut-outs have no shadow (client request).
  The scroll turntable was dropped on 2026-12-09 at the client's request.
- **Emotion:** sugar rush, cold hit, grin.
- **Motion verb:** *drop and wobble like jelly* (overshoot ease `back.out(1.6)`, settle 500 ms).
- **Screenshot:** the orange hero, the pouch mid-spin, gummies frozen mid-air.

## Zapp → BRRRZ section map (recording order)
| Zapp | BRRRZ |
|---|---|
| Dark lab hero, bottle floats and swaps flavour on a timer, fruit flies, right index, round arrow button | Orange studio hero, pouch floats and swaps flavour every 3.2 s, glow + 3D gummies follow, tap bursts toppings, same furniture |
| Rotating bottle + manifesto, words lit red/yellow | Pouch tilted + manifesto, words lit strawberry/lime |
| "CHOOSE YOUR FLAVOR" split lime/red fields, 2 bottles | "CHOOSE YOUR FLAVOUR" split fields, 8 flavours, live builder (price, shot add-on) |
| "ZAPP Features" tag + numbered card stack 01–08 | "BRRRZ Inside" tag + numbered card stack 01–08 (user asked for Zapp's style; numbers kept on purpose) |
| FAQ accordion + spinning 3D box | FAQ accordion + spinning 3D sugared gummy |
| "Kill your lazy soul" agreement + lime signup band | "Brain-Freeze Waiver" document + lime signup band |
| Big logo | Big BRRRZ wordmark |
| Shop cards, product page, cart, "ORDER NOW" marquee, footer | Order cards, product drawer, cart drawer, marquee, footer "Freeze your lazy soul" |

## System
- Palette: ground `#EE4F1F` (studio orange), ink `#111111`, cream `#FFF4E0`, lime `#C6E44A`,
  strawberry `#E02B3E`, white `#FFFFFF`. Each chapter owns one field colour (ui-ux-pro-max pattern:
  scroll storytelling, colour per chapter). Its suggested black/gold + Cormorant was rejected: the
  orange candy look is locked by the client.
- Type: Archivo Variable only. Display 900, width 125, italic, tracking -0.04em, leading 0.88.
  Text 400/500, 17px/1.5. Small UI 13px 700 italic uppercase (nav, Zapp-style).
- Shape: pills 9999px for actions; cards 22px radius (Zapp cards were rounded); media square.
- Motion: one ease family (`power3.out` UI, `back.out(1.6)` drops), 150–300 ms UI, staggers 60 ms.
  One clock (GSAP ticker drives Lenis and r3f frameloop "demand" invalidation). Reduced motion: no
  scrub, no GL, static frame, all text visible.
- Idle: gummies keep a slow tumble at rest; paused off-screen.

## Genericness check
A generic model would centre a product shot over a gradient with three feature cards. Changed:
real Cycles turntable as the scroll driver, flavour fields that flood the whole chapter, waiver
document as signup, no feature cards.
