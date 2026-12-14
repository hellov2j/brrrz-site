import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { CartProvider } from '../cart.jsx';
import Manifesto from './Manifesto.jsx';
import Inside from './Inside.jsx';
import Faq from './Faq.jsx';
import Waiver from './Waiver.jsx';
import Order from './Order.jsx';
import Nav from '../ui/Nav.jsx';
import CartDrawer from '../ui/CartDrawer.jsx';

describe('Manifesto', () => {
  it('is one paragraph with three marked words', () => {
    const { container } = render(<Manifesto />);
    const p = container.querySelector('p.manifesto__text');
    expect(p.querySelectorAll('mark')).toHaveLength(3);
  });
});

describe('Inside deck', () => {
  it('next moves card 1 to the back and keeps focus on the button', () => {
    render(<Inside />);
    expect(screen.getByTestId('inside-current')).toHaveTextContent('Hand-shaved ice');
    const next = screen.getByRole('button', { name: 'Next card' });
    next.focus();
    fireEvent.click(next);
    expect(screen.getByTestId('inside-current')).toHaveTextContent('Real fruit purée');
    expect(document.activeElement).toBe(next);
  });
  it('previous wraps from card 1 to card 8', () => {
    render(<Inside />);
    fireEvent.click(screen.getByRole('button', { name: 'Previous card' }));
    expect(screen.getByTestId('inside-current')).toHaveTextContent('Optional shot');
  });
});

describe('FAQ', () => {
  it('uses details/summary for each of 7 questions', () => {
    const { container } = render(<Faq />);
    expect(container.querySelectorAll('details')).toHaveLength(7);
    expect(container.querySelectorAll('summary')).toHaveLength(7);
  });
});

describe('Waiver form', () => {
  it('shows server field errors next to the fields', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ errors: { email: 'Enter an email we can reach you on.' } }) });
    render(<Waiver />);
    fireEvent.click(screen.getByRole('button', { name: /sign it/i }));
    const msg = await screen.findByText('Enter an email we can reach you on.');
    const email = screen.getByLabelText('Email');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email.getAttribute('aria-describedby')).toBe(msg.id);
  });
  it('shows the signed state on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 201, json: async () => ({ ok: true }) });
    render(<Waiver />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Asha' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.co' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /sign it/i }));
    expect(await screen.findByText(/signed, asha/i)).toBeInTheDocument();
  });
});

describe('Order', () => {
  it('adding two pouches shows 2 in the nav cart', () => {
    render(<CartProvider><Nav /><Order /><CartDrawer /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add Mango Sunrise to cart' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add Rainbow Riot to cart' }));
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
  });
  it('cart drawer lists items with a total', () => {
    render(<CartProvider><Nav /><Order /><CartDrawer /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add Mango Sunrise to cart' }));
    fireEvent.click(screen.getByRole('button', { name: /open cart/i }));
    const dlg = screen.getByRole('dialog', { name: 'Your cart' });
    expect(within(dlg).getByText('Mango Sunrise')).toBeInTheDocument();
    expect(within(dlg).getByTestId('cart-total')).toHaveTextContent('₹349');
  });
});
