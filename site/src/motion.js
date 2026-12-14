import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;

// One clock: Lenis and ScrollTrigger both run on GSAP's ticker.
export function startScroll() {
  if (reduced() || lenis) return;
  lenis = new Lenis({ lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

// Same-page anchors go through Lenis so the pinned hero stays in sync.
export function onAnchorClick(e) {
  const href = e.currentTarget.getAttribute('href');
  if (!href?.startsWith('#')) return;
  e.preventDefault();
  scrollToId(href.slice(1));
  history.replaceState(null, '', href);
}

// Heading, then text, then picture: 70 ms stagger, drop-and-settle.
export function revealIn(scope) {
  if (reduced()) return () => {};
  const ctx = gsap.context(() => {
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el.children.length && el.dataset.reveal === 'kids' ? el.children : el, {
        y: 46, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.4)', stagger: 0.07,
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      });
    });
  }, scope);
  return () => ctx.revert();
}

export { gsap, ScrollTrigger };
