import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Hero, { INTERVAL } from './Hero.jsx';

describe('Hero flavour carousel', () => {
  it('starts on Strawberry and moves to Mango after one interval', () => {
    vi.useFakeTimers();
    render(<Hero />);
    expect(screen.getByTestId('hero-flavour')).toHaveTextContent('Strawberry Sour Lime');
    act(() => { vi.advanceTimersByTime(INTERVAL + 10); });
    expect(screen.getByTestId('hero-flavour')).toHaveTextContent('Mango Sunrise');
    vi.useRealTimers();
  });
  it('pause stops the rotation', () => {
    vi.useFakeTimers();
    render(<Hero />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause flavours' }));
    act(() => { vi.advanceTimersByTime(INTERVAL * 3); });
    expect(screen.getByTestId('hero-flavour')).toHaveTextContent('Strawberry Sour Lime');
    vi.useRealTimers();
  });
  it('shows no flavour chart: no dot buttons', () => {
    render(<Hero />);
    expect(screen.queryByRole('button', { name: /^Show / })).toBeNull();
  });
  it('the pouch is described for screen readers', () => {
    render(<Hero />);
    expect(screen.getByRole('img', { name: /Strawberry Sour Lime slush pouch/ })).toBeInTheDocument();
  });
});
