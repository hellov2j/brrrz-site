import { useEffect, useState } from 'react';
import { faq } from '../content.js';
import { reduced } from '../motion.js';
import PouchFrames from '../hero/PouchFrames.jsx';

export default function Faq() {
  const [still, setStill] = useState(false);
  useEffect(() => { setStill(reduced()); }, []);
  return (
    <section id="faq" className="faq" data-chrome="ink" aria-labelledby="faq-title">
      <div className="faq__list">
        <h2 id="faq-title" className="h2" data-reveal>Questions, answered cold.</h2>
        {faq.map((f) => (
          <details key={f.q} className="faq__item">
            <summary>{f.q}<span className="faq__icon" aria-hidden="true" /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <div className="faq__gummy" aria-hidden="true">
        <div className="faq__gl"><PouchFrames flavour="rainbow" paused={still} /></div>
      </div>
    </section>
  );
}
