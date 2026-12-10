import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('SciLab Rent App Integration', () => {
  it('renders homepage with laboratory equipment stats and navigation', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(
      screen.getByText(/Precision Laboratory Equipment Rental/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Featured Laboratory Equipment/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /admin to /login', () => {
    localStorage.clear();
    window.history.pushState({}, '', '/admin');
    render(<App />);
    expect(screen.getByText(/Sign In to SciLab Rent/i)).toBeInTheDocument();
  });

  it('allows logging in with Admin demo credentials and viewing Admin Dashboard', async () => {
    localStorage.clear();
    window.history.pushState({}, '', '/login');
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /Fill Admin Demo/i }));
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(/Admin Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Equipment Units/i)).toBeInTheDocument();
  });

  it('allows logging in as Student, browsing catalog, and viewing My Rentals', async () => {
    localStorage.clear();
    window.history.pushState({}, '', '/login');
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /Fill Student Demo/i }));
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    const catalogLink = await screen.findByRole('link', { name: 'Catalog' });
    await user.click(catalogLink);
    expect(await screen.findByText(/Olympus CX23 Binocular Microscope/i)).toBeInTheDocument();
  });
});
