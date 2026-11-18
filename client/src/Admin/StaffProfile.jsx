import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../api';
import { useAuth, ROLE_LABELS } from '../context/auth';
import usePageTitle from '../hooks/usePageTitle';
import { formatDate, initials } from '../utils/format';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { LoadingBlock } from '../components/ui/Loader';

const EMPTY_DETAILS = { name: '', email: '', phone: '' };
const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirm: '' };

export default function StaffProfile() {
  usePageTitle('My profile');
  const navigate = useNavigate();
  const { refresh, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [detailErrors, setDetailErrors] = useState({});
  const [savingDetails, setSavingDetails] = useState(false);

  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const { data } = await API.get('/admin/profile');
        if (cancelled) return;
        setProfile(data.data);
        setDetails({
          name: data.data.name || '',
          email: data.data.email || '',
          phone: data.data.phone || '',
        });
      } catch (requestError) {
        if (!cancelled) setLoadError(getErrorMessage(requestError, 'Your profile could not be read.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const updateDetails = (field) => (event) => {
    setDetails((current) => ({ ...current, [field]: event.target.value }));
  };

  const updatePassword = (field) => (event) => {
    setPasswords((current) => ({ ...current, [field]: event.target.value }));
  };

  const saveDetails = async (event) => {
    event.preventDefault();
    setDetailErrors({});
    setSavingDetails(true);
    try {
      const { data } = await API.put('/admin/profile', details);
      setProfile(data.data);
      await refresh();
      toast.success('Profile saved');
    } catch (requestError) {
      setDetailErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'Your profile could not be saved.'));
    } finally {
      setSavingDetails(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordErrors({});
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordErrors({ confirm: 'The passwords do not match' });
      return;
    }
    setSavingPassword(true);
    try {
      await API.put('/admin/profile/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed. Sign in again.');
      await logout();
      navigate('/admin/login', { replace: true });
    } catch (requestError) {
      setPasswordErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'The password could not be changed.'));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <LoadingBlock label="Reading your staff file" />;

  if (loadError || !profile) {
    return (
      <EmptyState icon="user" eyebrow="The staff file" title="Your profile could not be read.">
        <p>{loadError || 'Try again in a moment.'}</p>
        <button type="button" className="btn btn--signal" onClick={() => setReloadKey((key) => key + 1)}>
          Try again
        </button>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>My profile.</h1>
          <p>Your contact details and the password that opens the staff entrance.</p>
        </div>
        <span className="admin-count">On the desk since {formatDate(profile.createdAt)}</span>
      </div>

      <div className="dash-grid">
        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2 className="admin-panel__title">Details</h2>
            <span className="admin-panel__meta">Account</span>
          </div>
          <form className="admin-panel__body editor-grid" onSubmit={saveDetails}>
            <div className="form-grid">
              <Field label="Full name" htmlFor="profile-name" error={detailErrors.name}>
                <input
                  id="profile-name"
                  className="field__control"
                  value={details.name}
                  onChange={updateDetails('name')}
                  required
                />
              </Field>
              <Field label="Phone" htmlFor="profile-phone" error={detailErrors.phone}>
                <input
                  id="profile-phone"
                  className="field__control"
                  value={details.phone}
                  onChange={updateDetails('phone')}
                  placeholder="0348 109 3662"
                  required
                />
              </Field>
              <Field label="Email" htmlFor="profile-email" error={detailErrors.email} className="field--full">
                <input
                  id="profile-email"
                  className="field__control"
                  type="email"
                  value={details.email}
                  onChange={updateDetails('email')}
                  required
                />
              </Field>
            </div>
            <div className="admin-actions">
              <button type="submit" className="btn btn--pine btn--sm" disabled={savingDetails}>
                <Icon name="check" size={14} />
                {savingDetails ? 'Saving…' : 'Save details'}
              </button>
              <button
                type="button"
                className="btn btn--quiet btn--sm"
                onClick={() =>
                  setDetails({ name: profile.name || '', email: profile.email || '', phone: profile.phone || '' })
                }
                disabled={savingDetails}
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2 className="admin-panel__title">The person on file</h2>
            <span className="admin-panel__meta">Signed in</span>
          </div>
          <div className="admin-panel__body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.1rem' }}>
              <span className="avatar" aria-hidden="true">
                {initials(profile.name)}
              </span>
              <div className="user-chip">
                <span className="user-chip__name">{profile.name}</span>
                <span className="user-chip__role">{ROLE_LABELS[profile.role] || profile.role}</span>
              </div>
            </div>
            <dl className="detail-list">
              <dt>Email</dt>
              <dd>{profile.email}</dd>
              <dt>Phone</dt>
              <dd>{profile.phone || 'Not recorded'}</dd>
              <dt>Role</dt>
              <dd>
                <span className="badge badge--role">{ROLE_LABELS[profile.role] || profile.role}</span>
              </dd>
              <dt>Joined</dt>
              <dd>{formatDate(profile.createdAt)}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="admin-panel" style={{ marginTop: '1rem' }}>
        <div className="admin-panel__head">
          <h2 className="admin-panel__title">Change the password</h2>
          <span className="admin-panel__meta">Security</span>
        </div>
        <form className="admin-panel__body editor-grid" onSubmit={savePassword}>
          <div className="form-grid">
            <Field
              label="Current password"
              htmlFor="profile-current-password"
              error={passwordErrors.currentPassword}
              className="field--full"
            >
              <input
                id="profile-current-password"
                className="field__control"
                type="password"
                value={passwords.currentPassword}
                onChange={updatePassword('currentPassword')}
                autoComplete="current-password"
                required
              />
            </Field>
            <Field
              label="New password"
              htmlFor="profile-new-password"
              error={passwordErrors.newPassword}
              hint="8–72 characters, at least one letter and one number."
            >
              <input
                id="profile-new-password"
                className="field__control"
                type="password"
                value={passwords.newPassword}
                onChange={updatePassword('newPassword')}
                autoComplete="new-password"
                required
              />
            </Field>
            <Field label="Repeat the new password" htmlFor="profile-confirm-password" error={passwordErrors.confirm}>
              <input
                id="profile-confirm-password"
                className="field__control"
                type="password"
                value={passwords.confirm}
                onChange={updatePassword('confirm')}
                autoComplete="new-password"
                required
              />
            </Field>
          </div>
          <div className="notice">
            <Icon name="key" />
            <span>Changing the password signs you out everywhere. You will sign in again at the staff entrance.</span>
          </div>
          <div className="admin-actions">
            <button type="submit" className="btn btn--signal btn--sm" disabled={savingPassword}>
              <Icon name="key" size={14} />
              {savingPassword ? 'Changing…' : 'Change password'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
