import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('PhysLab Gear App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Sign In screen when unauthenticated', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'PhysLab Gear' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('toggles to Register mode with Student/Admin role select', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /need an account/i }));
    expect(screen.getByPlaceholderText('Full name')).toBeInTheDocument();
    expect(screen.getByLabelText('Role')).toBeInTheDocument();
  });
});
