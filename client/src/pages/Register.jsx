import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/auth';
import { getErrorMessage, getFieldErrors } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import Wordmark from '../components/brand/Wordmark';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import TopoField from '../components/ui/TopoField';

export default function Register() {
  usePageTitle('Create an account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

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
      const account = await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      toast.success(`Welcome to the house, ${account.name.split(' ')[0]}`);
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
          <span className="auth__stamp">New guest</span>
        </div>
        <div className="auth__visual-bottom">
          <p className="auth__visual-quote">
            An account is a page in the register, not a mailing list.
          </p>
          <p className="auth__visual-caption">
            Keep every booking, receipt and inquiry together. We write only when it concerns a
            stay you have asked about — never with offers.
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
            <p className="eyebrow">Guest register</p>
            <h1>Open an account.</h1>
            <p>Two minutes now saves questions at the desk later.</p>
          </div>

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
              <Icon name="alert" />
              <span>{error}</span>
            </div>
          )}

          <form className="auth__form" onSubmit={submit} noValidate>
            <Field label="Full name" htmlFor="register-name" error={fieldErrors.name}>
              <input
                id="register-name"
                className="field__control"
                value={form.name}
                onChange={update('name')}
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
              />
            </Field>
            <Field label="Email" htmlFor="register-email" error={fieldErrors.email}>
              <input
                id="register-email"
                className="field__control"
                type="email"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
              />
            </Field>
            <Field label="Phone" htmlFor="register-phone" error={fieldErrors.phone} hint="Pakistani mobile or landline, including the code.">
              <input
                id="register-phone"
                className="field__control"
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                autoComplete="tel"
                aria-invalid={Boolean(fieldErrors.phone)}
              />
            </Field>
            <Field
              label="Password"
              htmlFor="register-password"
              error={fieldErrors.password}
              hint="At least 8 characters, with one letter and one number."
            >
              <input
                id="register-password"
                className="field__control"
                type="password"
                value={form.password}
                onChange={update('password')}
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.password)}
              />
            </Field>
            <Field label="Repeat password" htmlFor="register-confirm" error={fieldErrors.confirm}>
              <input
                id="register-confirm"
                className="field__control"
                type="password"
                value={form.confirm}
                onChange={update('confirm')}
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.confirm)}
              />
            </Field>

            <button type="submit" className="btn btn--signal btn--block" disabled={submitting}>
              {submitting ? 'Opening the page…' : 'Create my account'}
              {!submitting && <Icon name="arrowRight" />}
            </button>
            <p className="field__hint">
              By creating an account you accept that the desk keeps your booking details for as
              long as the law requires.
            </p>
          </form>

          <p className="auth__switch">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
