import { useEffect } from 'react';
import { CartProvider } from './cart.jsx';
import { startScroll, revealIn, ScrollTrigger } from './motion.js';
import Nav from './ui/Nav.jsx';
import CartDrawer from './ui/CartDrawer.jsx';
import Footer from './ui/Footer.jsx';
import Hero from './sections/Hero.jsx';
import Manifesto from './sections/Manifesto.jsx';
import Flavours from './sections/Flavours.jsx';
import Inside from './sections/Inside.jsx';
import Faq from './sections/Faq.jsx';
import Waiver from './sections/Waiver.jsx';
import Order from './sections/Order.jsx';

export default function App() {
  useEffect(() => {
    startScroll();
    const undo = revealIn(document.querySelector('main'));
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => { undo(); window.removeEventListener('load', refresh); };
  }, []);

  return (
    <CartProvider>
      <a className="skip" href="#flavours">Skip to the flavours</a>
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Flavours />
        <Inside />
        <Faq />
        <Waiver />
        <Order />
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
