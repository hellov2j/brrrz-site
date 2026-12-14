import { createContext, useContext, useMemo, useState } from 'react';
import { lineTotal } from './content.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  const api = useMemo(() => {
    const key = (id, shot) => `${id}:${shot ? 1 : 0}`;
    return {
      items,
      open,
      setOpen,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((n, i) => n + lineTotal(i), 0),
      add(id, qty = 1, shot = false) {
        setItems((list) => {
          const k = key(id, shot);
          const hit = list.find((i) => key(i.id, i.shot) === k);
          if (hit) return list.map((i) => (i === hit ? { ...i, qty: Math.min(20, i.qty + qty) } : i));
          return [...list, { id, qty: Math.min(20, qty), shot }];
        });
      },
      setQty(index, qty) {
        setItems((list) => (qty < 1 ? list.filter((_, n) => n !== index) : list.map((i, n) => (n === index ? { ...i, qty: Math.min(20, qty) } : i))));
      },
    };
  }, [items, open]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
