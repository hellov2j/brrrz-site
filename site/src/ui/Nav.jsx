import { useEffect, useState } from 'react';
import { nav } from '../content.js';
import { useCart } from '../cart.jsx';
import { onAnchorClick } from '../motion.js';
import { Bag, Close } from './icons.jsx';

// Top bar + right-edge index (the Zapp furniture). Chrome colour follows the
// section under it through html[data-chrome].
export default function Nav() {
  const cart = useCart();
  const [active, setActive] = useState('top');
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        setActive(e.target.id);
        document.documentElement.dataset.chrome = e.target.dataset.chrome || 'ink';
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => { document.documentElement.dataset.section = active; }, [active]);

  const go = (e) => { setMenu(false); onAnchorClick(e); };

  return (
    <>
      <header className="nav">
        <a className="nav__logo" href="#top" onClick={go} aria-label="BRRRZ, back to top">BRRR<b>Z</b></a>
        <nav aria-label="Sections" className="nav__links">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go} aria-current={active === n.id ? 'true' : undefined}>{n.label}</a>
          ))}
        </nav>
        <button className="nav__cart btn btn--chrome" onClick={() => cart.setOpen(true)} aria-label={`Open cart, ${cart.count} item${cart.count === 1 ? '' : 's'}`}>
          <Bag /> <span>Cart</span> <span className="nav__count" data-testid="cart-count">{cart.count}</span>
        </button>
        <button className="nav__menu btn btn--chrome" onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="menu-sheet">Menu</button>
      </header>

      <ol className="index" aria-label="Page index">
        {nav.map((n) => (
          <li key={n.id}><a href={`#${n.id}`} onClick={go} className={active === n.id ? 'is-on' : ''} tabIndex={-1} aria-hidden="true">{n.label}</a></li>
        ))}
      </ol>

      {menu && (
        <div className="sheet" id="menu-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="sheet__close round" onClick={() => setMenu(false)} aria-label="Close menu" autoFocus><Close /></button>
          <nav aria-label="Sections (menu)">
            {nav.map((n) => <a key={n.id} href={`#${n.id}`} onClick={go}>{n.label}</a>)}
          </nav>
        </div>
      )}
    </>
  );
}
