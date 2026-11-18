import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/auth';
import { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import Wordmark from '../components/brand/Wordmark';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import TopoField from '../components/ui/TopoField';

export default function AdminLogin() {
  usePageTitle('Staff sign-in');
  const { user, adminLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [guestAccount, setGuestAccount] = useState(false);

  const redirectTo = location.state?.from?.pathname?.startsWith('/admin')
    ? location.state.from.pathname
    : '/admin';

  useEffect(() => {
    if (user && user.role !== 'guest') navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setGuestAccount(false);

    try {
      const account = await adminLogin({ email, password });
      toast.success(`Signed in as ${account.name.split(' ')[0]}`);
      navigate('/admin', { replace: true });
    } catch (requestError) {
      const message = getErrorMessage(requestError, 'Sign-in failed');
      setError(message);
      setGuestAccount(requestError.response?.status === 403 && /guest/i.test(message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth auth--staff">
      <div className="auth__visual">
        <div className="topofield auth__topo" aria-hidden="true">
          <TopoField />
        </div>
        <div className="auth__visual-top">
          <Wordmark tone="dark" />
          <span className="auth__stamp">Staff entrance</span>
        </div>
        <div className="auth__visual-bottom">
          <p className="auth__visual-quote">
            The desk keeps the register. The register keeps the house.
          </p>
          <p className="auth__visual-caption">
            Confirm arrivals, verify deposits, answer enquiries and keep the rooms, kitchen and
            hall in order.
          </p>
        </div>
      </div>

      <div className="auth__form-side">
        <div className="auth__card">
          <div className="auth__mobile-mark">
            <Wordmark />
            <Link to="/" className="text-link" style={{ fontSize: '0.8rem' }}>
              Back to the house
            </Link>
          </div>

          <div className="auth__head">
            <p className="eyebrow">Staff sign-in</p>
            <h1>Take the desk.</h1>
            <p>Owner, manager and front-desk accounts only.</p>
          </div>

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
              <Icon name="alert" />
              <span>
                {error}{' '}
                {guestAccount && (
                  <Link className="text-link" to="/login">
                    Open the guest entrance
                  </Link>
                )}
              </span>
            </div>
          )}

          <form className="auth__form" onSubmit={submit} noValidate>
            <Field label="Staff email" htmlFor="admin-email">
              <input
                id="admin-email"
                className="field__control"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </Field>
            <Field label="Password" htmlFor="admin-password">
              <input
                id="admin-password"
                className="field__control"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </Field>
            <button type="submit" className="btn btn--signal btn--block" disabled={submitting}>
              {submitting ? 'Opening the desk…' : 'Sign in to the desk'}
              {!submitting && <Icon name="arrowRight" />}
            </button>
            <div className="auth__meta">
              <Link to="/forgot-password">Forgot your password?</Link>
              <Link to="/">Return to the house</Link>
            </div>
          </form>

          <p className="auth__switch">
            Booking as a guest? <Link to="/login">Use the guest entrance</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
