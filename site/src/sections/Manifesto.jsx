import { useLayoutEffect, useRef } from 'react';
import { manifesto } from '../content.js';
import { gsap, reduced } from '../motion.js';

// Rotating pouch + statement; the three marked words light up as you read.
export default function Manifesto() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.manifesto__pouch img', { rotate: -28, yPercent: 12 }, {
        rotate: 14, yPercent: -10, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
      });
      gsap.utils.toArray('.manifesto__text mark').forEach((m) => {
        gsap.fromTo(m, { '--lit': 0 }, { '--lit': 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top 75%', end: 'top 50%', scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const [a, b, c] = manifesto.marks;
  return (
    <section id="slush" ref={root} className="manifesto" data-chrome="cream" aria-labelledby="manifesto-title">
      <h2 id="manifesto-title" className="sr-only">Why BRRRZ</h2>
      <figure className="manifesto__pouch">
        <img src="/media/cut/strawberry.webp" alt="" width="1080" height="1350" loading="lazy" />
      </figure>
      <p className="manifesto__text">
        {manifesto.before}<mark className="m-red">{a}</mark>, <mark className="m-lime">{b}</mark> and <mark className="m-yellow">{c}</mark>{manifesto.after}
      </p>
    </section>
  );
}
