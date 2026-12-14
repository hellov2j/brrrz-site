import { useEffect, useRef } from 'react';
import { gsap } from '../motion.js';

// A click-topping: a 12-frame Cycles turn (blender/render_tops.sh) that pops in
// where you clicked, turns slowly, then shrinks away.

export const TOPPINGS = [
  { id: 'gummy', name: 'Sour sugar ring' },
  { id: 'lime', name: 'Lime wheel' },
  { id: 'strawberry', name: 'Strawberry' },
  { id: 'ice', name: 'Ice cube' },
  { id: 'mango', name: 'Mango cube' },
];
const N = 12;
const frame = (id, i) => `/media/tops/${id}/f${String(i).padStart(2, '0')}.webp`;

let preloaded = false;
export function preloadToppings() {
  if (preloaded) return; preloaded = true;
  TOPPINGS.forEach(({ id }) => { for (let i = 0; i < N; i++) { const im = new Image(); im.src = frame(id, i); } });
}

export default function ToppingSprite({ item, onGone }) {
  const box = useRef(null); const img = useRef(null);
  useEffect(() => {
    let f = 0, acc = 0;
    const tick = (t, dt) => { acc += dt; if (acc > 90) { acc = 0; f = (f + 1) % N; img.current.src = frame(item.id, f); } };
    gsap.ticker.add(tick);
    const tl = gsap.timeline({ onComplete: onGone })
      .fromTo(box.current, { scale: 0.05, rotate: -20, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.9, ease: 'elastic.out(1, 0.55)' })
      .to(box.current, { y: -10, duration: 1.9, ease: 'sine.inOut' }, '<')
      .to(box.current, { scale: 0.05, autoAlpha: 0, duration: 0.5, ease: 'back.in(1.6)' }, '+=1.0');
    return () => { gsap.ticker.remove(tick); tl.kill(); };
  }, [item, onGone]);
  return (
    <div ref={box} className="topping" style={{ left: item.x, top: item.y }} aria-hidden="true">
      <img ref={img} src={frame(item.id, 0)} alt="" width="480" height="480" />
    </div>
  );
}
