import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, reduced, onAnchorClick } from '../motion.js';
import { flavours } from '../content.js';
import { Arrow } from '../ui/icons.jsx';
import PouchFrames from '../hero/PouchFrames.jsx';
import ToppingSprite, { TOPPINGS, preloadToppings } from '../hero/ToppingSprite.jsx';

export const INTERVAL = 6500;
const GLOW = Object.fromEntries(flavours.map((x) => [x.id, x.field]));

// Zapp's hero with the BRRRZ product, shown as the real Cycles render: the pouch
// swings slowly, its flavour wipes to the next every 6.5 s, and each click shows
// one topping (pre-rendered too) that turns, then vanishes; the next click brings
// the next one.
export default function Hero() {
  const root = useRef(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [motion, setMotion] = useState(false);
  const [item, setItem] = useState(null);
  const [topping, setTopping] = useState('');
  const count = useRef(0);
  const f = flavours[i];
  const next = flavours[(i + 1) % flavours.length];

  useEffect(() => { setMotion(!reduced()); }, []);

  useEffect(() => {
    if (paused || reduced()) return;
    const t = setTimeout(() => setI((n) => (n + 1) % flavours.length), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused]);

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero__word span', { yPercent: 110, duration: 0.9, ease: 'power3.out', stagger: 0.06 });
      gsap.from('.hero__copy > *', { y: 30, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07, delay: 0.3 });
      gsap.from('.hero__stage', { yPercent: 6, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.1 });
      gsap.to('.hero__word', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__stage', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  // one topping at a time, beside the pouch (never over it)
  const placeAt = (clientX, clientY) => {
    const r = root.current.getBoundingClientRect();
    let x = clientX - r.left; const cx = r.width / 2; const gap = Math.max(170, r.width * 0.17);
    if (Math.abs(x - cx) < gap) x = cx + (x < cx ? -gap : gap);
    const y = Math.min(r.height * 0.78, Math.max(r.height * 0.18, clientY - r.top));
    const t = TOPPINGS[count.current++ % TOPPINGS.length];
    setItem({ key: count.current, id: t.id, x, y });
    setTopping(t.name);
  };

  const onStageClick = (e) => {
    if (!motion || e.target.closest('a, button')) return;
    placeAt(e.clientX, e.clientY);
  };

  const nextTopping = () => {
    const r = root.current.getBoundingClientRect();
    placeAt(r.left + r.width * (count.current % 2 ? 0.3 : 0.7), r.top + r.height * 0.42);
  };

  const gone = useCallback(() => setItem(null), []);

  return (
    <section id="top" ref={root} className={`hero ${motion ? 'hero--live' : ''}`} onPointerEnter={preloadToppings} data-chrome="ink" aria-labelledby="hero-title" onClick={onStageClick}>
      <div className="hero__light" aria-hidden="true" />
      <p className="hero__word" aria-hidden="true">
        {'BRRRZ'.split('').map((c, n) => <span key={n}>{c}</span>)}
      </p>
      <div className="hero__stage" role="img" aria-label={`${f.name} slush pouch, heaped with sugared gummy rings, a ring lolly and two straws`}>
        <PouchFrames flavour={f.id} next={next.id} paused={paused || !motion} glow={GLOW} />
      </div>
      {item && <ToppingSprite key={item.key} item={item} onGone={gone} />}
      <div className="hero__copy">
        <h1 id="hero-title">Freeze your lazy&nbsp;soul.</h1>
        <p>Frozen cocktail slush in a stand-up pouch, heaped with sour sugar rings. Three flavours, served at −6&nbsp;°C, from ₹349.</p>
        <a className="btn btn--ink" href="#flavours" onClick={onAnchorClick}>Build yours</a>
      </div>
      <p className="sr-only" data-testid="hero-flavour" aria-live="polite">{f.name}</p>
      <div className="hero__now">
        {motion && <button className="hero__hint" onClick={nextTopping}>Click for a topping{topping ? `: ${topping}` : ''}</button>}
        <button className="hero__pause" aria-pressed={paused} aria-label={paused ? 'Play flavours' : 'Pause flavours'} onClick={() => setPaused((p) => !p)}>
          {paused ? <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
            : <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /></svg>}
        </button>
      </div>
      <a className="hero__next round" href="#slush" onClick={onAnchorClick} aria-label="Scroll to the story">
        <Arrow />
      </a>
    </section>
  );
}
