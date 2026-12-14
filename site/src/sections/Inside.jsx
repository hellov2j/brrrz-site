import { useState } from 'react';
import { inside } from '../content.js';
import { Arrow } from '../ui/icons.jsx';

const pad = (n) => String(n + 1).padStart(2, '0');

// Zapp's numbered card stack, holding what is in the pouch.
export default function Inside() {
  const [order, setOrder] = useState(inside.map((_, i) => i));
  const cur = order[0];
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  const prev = () => setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);

  return (
    <section id="inside" className="inside" data-chrome="cream" aria-labelledby="inside-title">
      <h2 id="inside-title" className="inside__title" data-reveal>
        BRRRZ <span className="tag">Inside</span>
      </h2>
      <div className="inside__stage">
        <button className="round round--lime inside__prev" onClick={prev} aria-label="Previous card"><Arrow dir="left" /></button>
        <div className="deck" aria-hidden="true">
          {order.map((idx, pos) => (
            <div key={idx} className="deck__card" style={{ '--pos': pos, '--c': inside[idx].field, zIndex: inside.length - pos }}>
              <span className="deck__num">{pad(idx)}</span>
              <span className="deck__name">{inside[idx].title}</span>
            </div>
          ))}
        </div>
        <button className="round round--lime inside__next" onClick={next} aria-label="Next card"><Arrow dir="right" /></button>
        <div className="inside__copy" aria-live="polite" data-testid="inside-current">
          <h3><span className="num">{pad(cur)}</span> {inside[cur].title}</h3>
          <p>{inside[cur].body}</p>
          <p className="inside__count">{pad(cur)} of {pad(inside.length - 1)}</p>
        </div>
      </div>
    </section>
  );
}
