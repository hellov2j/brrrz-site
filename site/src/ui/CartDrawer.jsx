import { useEffect, useRef, useState } from 'react';
import { flavours, lineTotal } from '../content.js';
import { useCart } from '../cart.jsx';
import { Close, Minus, Plus } from './icons.jsx';

const byId = Object.fromEntries(flavours.map((f) => [f.id, f]));
const rupee = (n) => `₹${n.toLocaleString('en-IN')}`;

export default function CartDrawer() {
  const cart = useCart();
  const [note, setNote] = useState('');
  const closeBtn = useRef(null);

  useEffect(() => {
    if (!cart.open) return;
    setNote('');
    closeBtn.current?.focus();
    const esc = (e) => e.key === 'Escape' && cart.setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [cart.open]);

  if (!cart.open) return null;

  // Server re-checks the total. Payment is not live yet, so the stub says so.
  const checkout = async () => {
    try {
      const res = await fetch('/api/cart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart.items }) });
      const body = await res.json();
      setNote(res.ok ? `Total confirmed: ${rupee(body.total)}. Online payment opens at launch, so show this cart at the counter for now.` : body.error);
    } catch {
      setNote('We could not reach the counter. Try again in a moment.');
    }
  };

  return (
    <div className="drawer-wrap" onClick={(e) => e.target === e.currentTarget && cart.setOpen(false)}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Your cart">
        <header className="drawer__head">
          <h2 className="h3">Cart</h2>
          <button ref={closeBtn} className="round" onClick={() => cart.setOpen(false)} aria-label="Close cart"><Close /></button>
        </header>
        {cart.items.length === 0 ? (
          <p className="drawer__empty">Your pouch is empty. Pick a flavour and come back cold.</p>
        ) : (
          <ul className="drawer__list">
            {cart.items.map((it, i) => (
              <li key={`${it.id}${it.shot}`} className="line">
                <img src={`/media/cut/${it.id}.webp`} alt="" width="64" height="80" />
                <div>
                  <p className="line__name">{byId[it.id].name}</p>
                  <p className="line__meta">{it.shot ? 'With a shot' : 'No shot'}</p>
                </div>
                <div className="stepper">
                  <button className="round round--sm" aria-label={`One fewer ${byId[it.id].name}`} onClick={() => cart.setQty(i, it.qty - 1)}><Minus /></button>
                  <span>{it.qty}</span>
                  <button className="round round--sm" aria-label={`One more ${byId[it.id].name}`} onClick={() => cart.setQty(i, it.qty + 1)}><Plus /></button>
                </div>
                <p className="line__total">{rupee(lineTotal(it))}</p>
              </li>
            ))}
          </ul>
        )}
        <footer className="drawer__foot">
          <p className="drawer__total"><span>Total</span> <b data-testid="cart-total">{rupee(cart.total)}</b></p>
          <button className="btn btn--ink btn--wide" onClick={checkout} disabled={!cart.items.length}>Checkout</button>
          {note && <p className="drawer__note" role="status">{note}</p>}
        </footer>
      </aside>
    </div>
  );
}
