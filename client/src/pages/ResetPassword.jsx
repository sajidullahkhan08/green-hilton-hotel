import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../api';
import { useAuth } from '../context/auth';
import usePageTitle from '../hooks/usePageTitle';
import Wordmark from '../components/brand/Wordmark';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import TopoField from '../components/ui/TopoField';

export default function ResetPassword() {
  usePageTitle('Set a new password');
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setFieldErrors({ confirm: 'The passwords do not match' });
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    try {
      await API.post('/auth/reset-password', { token, password: form.password });
      await refresh();
      toast.success('Password changed. You are signed in.');
      navigate('/profile', { replace: true });
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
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
          <span className="auth__stamp">Reset</span>
        </div>
        <div className="auth__visual-bottom">
          <p className="auth__visual-quote">
            A new key for the same door.
          </p>
          <p className="auth__visual-caption">
            Choose something you will remember without writing it down. The desk will never ask
            you for it, by phone or by email.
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

          {!token ? (
            <>
              <div className="auth__head">
                <p className="eyebrow">Reset</p>
                <h1>This link is incomplete.</h1>
                <p>Reset links carry a token. Request a new link and open it from the email.</p>
              </div>
              <Link to="/forgot-password" className="btn btn--pine btn--block">
                Request a new link
              </Link>
            </>
          ) : (
            <>
              <div className="auth__head">
                <p className="eyebrow">Reset</p>
                <h1>Set a new password.</h1>
                <p>At least 8 characters, with one letter and one number.</p>
              </div>

              {error && (
                <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
                  <Icon name="alert" />
                  <span>{error}</span>
                </div>
              )}

              <form className="auth__form" onSubmit={submit} noValidate>
                <Field label="New password" htmlFor="reset-password" error={fieldErrors.password}>
                  <input
                    id="reset-password"
                    className="field__control"
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors.password)}
                  />
                </Field>
                <Field label="Repeat password" htmlFor="reset-confirm" error={fieldErrors.confirm}>
                  <input
                    id="reset-confirm"
                    className="field__control"
                    type="password"
                    value={form.confirm}
                    onChange={(event) => setForm((current) => ({ ...current, confirm: event.target.value }))}
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors.confirm)}
                  />
                </Field>
                <button type="submit" className="btn btn--signal btn--block" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Set the new password'}
                  {!submitting && <Icon name="arrowRight" />}
                </button>
              </form>
            </>
          )}

          <p className="auth__switch">
            Need a fresh link? <Link to="/forgot-password">Request one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
