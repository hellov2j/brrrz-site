import { flavours, prices } from '../content.js';
import { useCart } from '../cart.jsx';
import { Plus } from '../ui/icons.jsx';

export default function Order() {
  const cart = useCart();
  return (
    <section id="order" className="order" data-chrome="cream" aria-labelledby="order-title">
      <div className="order__head" data-reveal>
        <h2 id="order-title" className="h2">Pick up a pouch.</h2>
        <p>Every pouch is 500 ml with sour rings, a ring lolly and two straws. Add a shot at the counter or in your cart.</p>
      </div>
      <ul className="order__grid" data-reveal="kids">
        {flavours.map((f) => (
          <li key={f.id} className="tile" style={{ '--c': f.field, '--a': f.accent }}>
            <div className="tile__media">
              <img src={`/media/cut/${f.id}.webp`} alt={`${f.name} slush pouch`} loading="lazy" width="1080" height="1350" />
            </div>
            <div className="tile__bar">
              <h3>{f.name}</h3>
              <p className="tile__price">₹{prices.pouch}</p>
              <button className="round round--ink" onClick={() => { cart.add(f.id, 1, false); }} aria-label={`Add ${f.name} to cart`}><Plus /></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
