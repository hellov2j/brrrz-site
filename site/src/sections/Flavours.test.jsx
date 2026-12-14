import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CartProvider } from '../cart.jsx';
import Flavours from './Flavours.jsx';

const setup = () => render(<CartProvider><Flavours /></CartProvider>);

describe('Flavours picker', () => {
  it('ArrowRight from Strawberry selects Mango, price stays 349', () => {
    setup();
    const straw = screen.getByRole('radio', { name: 'Strawberry Sour Lime' });
    expect(straw).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(straw, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'Mango Sunrise' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('price')).toHaveTextContent('₹349');
  });
  it('shot adds 150, qty 2 doubles', () => {
    setup();
    fireEvent.click(screen.getByRole('switch', { name: /add a shot/i }));
    expect(screen.getByTestId('price')).toHaveTextContent('₹499');
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getByTestId('price')).toHaveTextContent('₹998');
  });
  it('qty never drops below 1', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Fewer' }));
    expect(screen.getByTestId('qty')).toHaveTextContent('1');
  });
});
