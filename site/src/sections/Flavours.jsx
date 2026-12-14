import { useEffect, useRef, useState } from 'react';
import { flavours, prices, lineTotal } from '../content.js';
import { useCart } from '../cart.jsx';
import { reduced } from '../motion.js';
import PouchFrames from '../hero/PouchFrames.jsx';
import { Plus, Minus } from '../ui/icons.jsx';

const rupee = (n) => `₹${n.toLocaleString('en-IN')}`;

// "Choose your flavour": the whole chapter floods with the picked flavour.
export default function Flavours() {
  const cart = useCart();
  const [index, setIndex] = useState(0);
  const [shot, setShot] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const radios = useRef([]);
  const root = useRef(null);
  const f = flavours[index];

  useEffect(() => {
    const chrome = f.ink === '#FFFFFF' ? 'cream' : 'ink';
    root.current.dataset.chrome = chrome;
    if (document.documentElement.dataset.section === 'flavours') document.documentElement.dataset.chrome = chrome;
  }, [f]);

  const [still, setStill] = useState(false);
  useEffect(() => { setStill(reduced()); }, []);

  const select = (i) => {
    const n = (i + flavours.length) % flavours.length;
    setIndex(n);
    radios.current[n]?.focus();
  };

  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); select(index + step); }
    if (e.key === 'Home') { e.preventDefault(); select(0); }
    if (e.key === 'End') { e.preventDefault(); select(flavours.length - 1); }
  };

  const add = () => {
    cart.add(f.id, qty, shot);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <section id="flavours" ref={root} className="pick" style={{ '--field': f.field, '--accent': f.accent }} aria-labelledby="pick-title">
      <div className="pick__split" aria-hidden="true" />
      <p className="pick__giant" aria-hidden="true">Choose<br />your<br />flavour</p>

      <div className="pick__list card" data-reveal>
        <h2 id="pick-title" className="h3">Choose your flavour</h2>
        <div role="radiogroup" aria-labelledby="pick-title" className="swatches">
          {flavours.map((fl, i) => (
            <button
              key={fl.id}
              ref={(el) => (radios.current[i] = el)}
              role="radio"
              aria-checked={i === index}
              aria-label={fl.name}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              onKeyDown={onKey}
              className="swatch"
              style={{ '--c': fl.field }}
            >
              <span className="swatch__dot" />
              <span className="swatch__name" aria-hidden="true">{fl.name}</span>
            </button>
          ))}
        </div>
      </div>

      <figure className="pick__pouch">
        <div className="pick__gl" role="img" aria-label={`${f.name} slush pouch`}>
          <PouchFrames flavour={f.id} next={flavours[(index + 1) % flavours.length].id} paused={still} />
        </div>
      </figure>

      <div className="pick__detail card" data-reveal>
        <p className="pick__name" aria-live="polite">{f.name}</p>
        <p className="pick__tag">{f.tagline}</p>
        <div className="pick__row">
          <span className="label" id="shot-label">Add a shot <small>₹{prices.shot}, 21+ only</small></span>
          <button role="switch" aria-checked={shot} aria-labelledby="shot-label" className="switch" onClick={() => setShot((s) => !s)}>
            <span />
          </button>
        </div>
        <div className="pick__row">
          <span className="label">Pouches</span>
          <div className="stepper">
            <button className="round round--sm" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus /></button>
            <span data-testid="qty" aria-live="polite">{qty}</span>
            <button className="round round--sm" aria-label="More" onClick={() => setQty((q) => Math.min(20, q + 1))}><Plus /></button>
          </div>
        </div>
        <div className="pick__buy">
          <p className="pick__price" data-testid="price">{rupee(lineTotal({ qty, shot }))}</p>
          <button className="btn btn--ink" onClick={add}>{added ? 'Added to cart' : 'Add to cart'}</button>
        </div>
      </div>
    </section>
  );
}
