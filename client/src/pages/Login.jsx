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

export default function Login() {
  usePageTitle('Sign in');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [staffAccount, setStaffAccount] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/profile';

  useEffect(() => {
    if (user) navigate(user.role === 'guest' ? redirectTo : '/admin', { replace: true });
  }, [user, navigate, redirectTo]);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setStaffAccount(false);

    try {
      const account = await login({ email, password });
      toast.success(`Welcome back, ${account.name.split(' ')[0]}`);
      navigate(account.role === 'guest' ? redirectTo : '/admin', { replace: true });
    } catch (requestError) {
      const message = getErrorMessage(requestError, 'Sign-in failed');
      setError(message);
      setStaffAccount(requestError.response?.status === 403 && /staff/i.test(message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__visual">
        <div className="topofield auth__topo" aria-hidden="true">
          <TopoField />
        </div>
        <div className="auth__visual-top">
          <Wordmark tone="dark" />
          <span className="auth__stamp">Guest entrance</span>
        </div>
        <div className="auth__visual-bottom">
          <p className="auth__visual-quote">
            The register remembers every guest. Sign in to read your page of it.
          </p>
          <p className="auth__visual-caption">
            Your bookings, your inquiries, and the dates you have held at Shangla Top — kept in
            one place, visible only to you.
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
            <p className="eyebrow">Guest sign-in</p>
            <h1>Welcome back.</h1>
            <p>Sign in to see your bookings and inquiries.</p>
          </div>

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
              <Icon name="alert" />
              <span>
                {error}{' '}
                {staffAccount && (
                  <Link className="text-link" to="/admin/login">
                    Open the staff entrance
                  </Link>
                )}
              </span>
            </div>
          )}

          <form className="auth__form" onSubmit={submit} noValidate>
            <Field label="Email" htmlFor="login-email">
              <input
                id="login-email"
                className="field__control"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </Field>
            <Field label="Password" htmlFor="login-password">
              <input
                id="login-password"
                className="field__control"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </Field>
            <button type="submit" className="btn btn--signal btn--block" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
              {!submitting && <Icon name="arrowRight" />}
            </button>
            <div className="auth__meta">
              <Link to="/forgot-password">Forgot your password?</Link>
              <Link to="/register">Create an account</Link>
            </div>
          </form>

          <p className="auth__switch">
            Hotel staff? <Link to="/admin/login">Use the staff entrance</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
