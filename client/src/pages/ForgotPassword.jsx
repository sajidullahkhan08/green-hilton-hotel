import { useState } from 'react';
import { Link } from 'react-router-dom';
import API, { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import Wordmark from '../components/brand/Wordmark';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import TopoField from '../components/ui/TopoField';

export default function ForgotPassword() {
  usePageTitle('Reset your password');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await API.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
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
          <span className="auth__stamp">Lost key</span>
        </div>
        <div className="auth__visual-bottom">
          <p className="auth__visual-quote">
            The mountain does not keep secrets. Neither does the desk.
          </p>
          <p className="auth__visual-caption">
            Reset links expire in thirty minutes and work once. If the email does not arrive,
            call the front desk and we will sort it out in person.
          </p>
        </div>
      </div>

      <div className="auth__form-side">
        <div className="auth__card">
          <div className="auth__mobile-mark">
            <Wordmark />
            <Link to="/login" className="text-link" style={{ fontSize: '0.8rem' }}>
              Back to sign-in
            </Link>
          </div>

          <div className="auth__head">
            <p className="eyebrow">Password</p>
            <h1>Choose a new key.</h1>
            <p>Enter the email on your account and we will send a reset link.</p>
          </div>

          {sent ? (
            <div className="stack">
              <div className="notice notice--success" role="status">
                <Icon name="mail" />
                <span>
                  If that email belongs to an account, a reset link is on its way. Check the spam
                  folder before calling the desk.
                </span>
              </div>
              <Link to="/login" className="btn btn--pine btn--block">
                Back to sign-in
              </Link>
            </div>
          ) : (
            <form className="auth__form" onSubmit={submit} noValidate>
              {error && (
                <div className="form-error" role="alert">
                  <Icon name="alert" />
                  <span>{error}</span>
                </div>
              )}
              <Field label="Email" htmlFor="forgot-email">
                <input
                  id="forgot-email"
                  className="field__control"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </Field>
              <button type="submit" className="btn btn--signal btn--block" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send the reset link'}
                {!submitting && <Icon name="arrowRight" />}
              </button>
            </form>
          )}

          <p className="auth__switch">
            Remembered it? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
