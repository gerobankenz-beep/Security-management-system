import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, CalendarCheck, MapPinCheck, BellRing, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { homeFor } from '../auth/roles';
import { APP_NAME, APP_TAGLINE } from '../brand';
import Logo from '../components/Logo';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showResetHelp, setShowResetHelp] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError(null);
    setBusy(true);
    try {
      const loggedIn = await login(email, password, remember);
      const from = location.state && location.state.from;
      navigate(from && from !== '/login' ? from : homeFor(loggedIn.role), { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-split">
      <section className="login-brand" aria-label={APP_NAME}>
        <img className="login-photo" src="/assets/patrol-night.webp" alt="" />
        <div className="login-logo">
          <span className="login-logo-mark"><Logo variant="emerald" /></span>
          <span>Guard &amp; Patrol Operations</span>
        </div>
        <div className="login-hero">
          <h1>{APP_NAME}</h1>
          <p>{APP_TAGLINE}. Know who is on duty, and know every round was walked.</p>
          <ul className="login-points">
            <li><span className="pt-icon"><CalendarCheck size={18} aria-hidden="true" /></span>Rosters that follow rest and coverage rules</li>
            <li><span className="pt-icon"><MapPinCheck size={18} aria-hidden="true" /></span>Checkpoint scans that prove patrols were walked</li>
            <li><span className="pt-icon"><BellRing size={18} aria-hidden="true" /></span>Alerts for no-shows and missed rounds</li>
          </ul>
        </div>
        <div className="login-preview" aria-label="Tonight's coverage preview">
          <div className="lp-head">
            <span><strong>Tonight's coverage</strong><small>Night shift · 22:00 – 06:00</small></span>
            <em>Sample view</em>
          </div>
          <div className="lp-row"><span>Head office</span><b>4 / 4</b><i><u style={{ width: '100%' }} /></i></div>
          <div className="lp-row"><span>Warehouse</span><b>3 / 4</b><i><u className="is-short" style={{ width: '75%' }} /></i></div>
          <div className="lp-row"><span>North gate</span><b>2 / 2</b><i><u style={{ width: '100%' }} /></i></div>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={handleSubmit}>
          <header className="login-card-header">
            <span className="login-eyebrow">Operations portal</span>
            <h2>Welcome back</h2>
            <p>Sign in to your account to continue.</p>
          </header>

          {error && <div className="error-box" role="alert">{error.message}</div>}
          {showResetHelp && (
            <div className="login-help" role="status">
              Contact your system administrator to reset your password.
            </div>
          )}

          <div className="login-field">
            <label htmlFor="email">Email</label>
            <div className="input-icon">
              <Mail size={18} aria-hidden="true" />
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="you@company.com" required />
            </div>
          </div>

          <div className="login-field">
            <div className="login-label-row">
              <label htmlFor="password">Password</label>
              <button type="button" className="login-forgot" onClick={() => setShowResetHelp((value) => !value)}>
                Forgot password?
              </button>
            </div>
            <div className="input-icon">
              <Lock size={18} aria-hidden="true" />
              <input id="password" className="has-peek" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Enter your password" required />
              <button type="button" className="peek" onClick={() => setShowPassword((v) => !v)} aria-pressed={showPassword} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <label className="login-remember">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <span>Keep me signed in on this terminal</span>
          </label>

          <button className="btn btn-primary" type="submit" disabled={busy}>
            <LogIn size={17} aria-hidden="true" />{busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <footer className="login-security">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>Security that matters</span>
        </footer>
      </section>
    </div>
  );
}
