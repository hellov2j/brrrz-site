import { nav } from '../content.js';
import { onAnchorClick } from '../motion.js';

export default function Footer() {
  const word = Array.from({ length: 10 }, (_, i) => <span key={i}>Order now</span>);
  return (
    <footer className="foot" data-chrome="cream">
      <a className="marquee" href="#order" onClick={onAnchorClick} aria-label="Order now">
        <span className="marquee__track" aria-hidden="true">{word}{word}</span>
      </a>
      <div className="foot__grid">
        <p className="foot__line">Freeze your lazy soul.</p>
        <nav aria-label="Footer">
          <h2 className="foot__h">Quick links</h2>
          <ul>{nav.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={onAnchorClick}>{n.label}</a></li>)}</ul>
        </nav>
        <div>
          <h2 className="foot__h">About</h2>
          <p>BRRRZ is a 500 ml frozen slush made from hand-shaved ice and real fruit purée, topped with sour sugar rings and served in a stand-up pouch.</p>
        </div>
      </div>
      <p className="foot__word" aria-hidden="true">BRRRZ</p>
      <p className="foot__legal">© 2026 BRRRZ. Alcohol sold only to customers of legal drinking age. Please enjoy responsibly.</p>
    </footer>
  );
}
