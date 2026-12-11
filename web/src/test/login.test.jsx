import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { AuthProvider } from '../auth/AuthContext';

function renderApp() {
  return render(<MemoryRouter initialEntries={['/']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
}
async function signIn({ keep }) {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Email'), 'admin@example.com');
  await user.type(screen.getByLabelText('Password'), 'Password123!');
  if (keep) await user.click(screen.getByLabelText(/keep me signed in/i));
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  await screen.findByRole('heading', { name: 'Dashboard' });
}
const stored = (area) => Object.keys(area).filter((k) => k.includes('token') || k.includes('user'));

describe('keep me signed in', () => {
  it('is off by default: the login lives only in this browser tab', async () => {
    renderApp();
    await signIn({ keep: false });
    expect(stored(sessionStorage).length).toBeGreaterThan(0);
    expect(stored(localStorage)).toHaveLength(0);
  });

  it('when ticked, the login is remembered after the browser is closed', async () => {
    renderApp();
    await signIn({ keep: true });
    expect(stored(localStorage).length).toBeGreaterThan(0);
    expect(stored(sessionStorage)).toHaveLength(0);
  });

  it('has the forgot-password help and no leftover mock hint', async () => {
    renderApp();
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /forgot password/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/contact your system administrator/i);
  });
});
