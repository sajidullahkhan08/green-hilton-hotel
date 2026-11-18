import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { absoluteApiUrl, getErrorMessage, getFieldErrors } from '../api';
import { useAuth, ROLE_LABELS } from '../context/auth';
import usePageTitle from '../hooks/usePageTitle';
import { formatDate, formatMoney, initials, statusTone } from '../utils/format';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';
import { LoadingBlock } from '../components/ui/Loader';

const TABS = [
  ['bookings', 'Bookings'],
  ['inquiries', 'Inquiries'],
  ['details', 'Details'],
  ['security', 'Password'],
];

const INQUIRY_TYPE_LABELS = {
  general: 'General',
  room: 'A stay',
  restaurant: 'A table',
  hall: 'An event',
};

export default function Profile() {
  usePageTitle('My bookings');
  const { user, refresh, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [details, setDetails] = useState({ name: '', email: '', phone: '' });
  const [detailErrors, setDetailErrors] = useState({});
  const [savingDetails, setSavingDetails] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [bookingsResult, inquiriesResult] = await Promise.allSettled([
        API.get('/bookings/my'),
        API.get('/inquiries/my'),
      ]);
      if (cancelled) return;

      if (bookingsResult.status === 'fulfilled') setBookings(bookingsResult.value.data.data || []);
      if (inquiriesResult.status === 'fulfilled') setInquiries(inquiriesResult.value.data.data || []);
      if (bookingsResult.status === 'rejected' && inquiriesResult.status === 'rejected') {
        setLoadError(getErrorMessage(bookingsResult.reason, 'Your page could not be loaded.'));
      }
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setDetails({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
  }, [user]);

  const cancelBooking = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await API.put(`/bookings/${cancelTarget._id}/cancel`, { reason: cancelReason });
      setBookings((current) =>
        current.map((booking) =>
          booking._id === cancelTarget._id ? { ...booking, status: 'Cancelled', cancellationReason: cancelReason } : booking
        )
      );
      toast.success('Booking cancelled');
      setCancelTarget(null);
      setCancelReason('');
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setCancelling(false);
    }
  };

  const saveDetails = async (event) => {
    event.preventDefault();
    setSavingDetails(true);
    setDetailErrors({});
    try {
      await API.put('/auth/me', details);
      await refresh();
      toast.success('Details saved');
    } catch (requestError) {
      setDetailErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError));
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
      await API.put('/auth/me/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed. Sign in again.');
      await logout();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setPasswordErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError));
    } finally {
      setSavingPassword(false);
    }
  };

  if (!user) return null;

  const activeBookings = bookings.filter((booking) =>
    ['Pending Confirmation', 'Confirmed'].includes(booking.status)
  );

  const renderBookings = () => {
    if (loading) return <LoadingBlock label="Reading your page" />;
    if (loadError) {
      return (
        <div className="form-error" role="alert">
          <Icon name="alert" />
          <span>{loadError}</span>
        </div>
      );
    }
    if (!bookings.length) {
      return (
        <div className="empty">
          <span className="empty__mark">
            <Icon name="calendar" />
          </span>
          <span className="empty__eyebrow">No bookings yet</span>
          <h3 className="empty__title">The register has no dates for you.</h3>
          <p>When you send a request it will appear here, with its reference and deposit status.</p>
          <Link to="/booking" className="btn btn--signal">
            Check dates <Icon name="arrowRight" />
          </Link>
        </div>
      );
    }

    return (
      <div className="booking-list">
        {bookings.map((booking) => {
          const tone = statusTone(booking.status);
          const toneClass = tone === 'pending' || tone === 'confirmed' ? ` booking-card--${tone}` : '';
          const cancellable = ['Pending Confirmation', 'Confirmed'].includes(booking.status);
          const reason = booking.rejectionReason || booking.cancellationReason;

          return (
            <article className={`booking-card${toneClass}`} key={booking._id}>
              <div className="booking-card__head">
                <div>
                  <span className="booking-card__code">{booking.code}</span>
                  <p className="ink-muted" style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
                    {booking.room?.name || 'The house'} {booking.serviceType === 'hall' ? '· event day' : ''}
                  </p>
                </div>
                <StatusBadge status={booking.status} />
              </div>

              <div className="booking-card__grid">
                <div>
                  <span className="booking-card__label">Arrive</span>
                  <span className="booking-card__value">{formatDate(booking.checkIn)}</span>
                </div>
                <div>
                  <span className="booking-card__label">{booking.serviceType === 'hall' ? 'Event ends' : 'Depart'}</span>
                  <span className="booking-card__value">{formatDate(booking.checkOut)}</span>
                </div>
                <div>
                  <span className="booking-card__label">Guests</span>
                  <span className="booking-card__value">{booking.guests}</span>
                </div>
                <div>
                  <span className="booking-card__label">Total / deposit</span>
                  <span className="booking-card__value">
                    {formatMoney(booking.totalPrice)} · {formatMoney(booking.depositAmount)}
                  </span>
                </div>
              </div>

              {reason && <p className="booking-card__reason">{reason}</p>}

              <div className="booking-card__actions">
                <Link
                  to={`/track?code=${booking.code}&email=${encodeURIComponent(booking.guestEmail || user.email || '')}`}
                  className="btn btn--quiet btn--sm"
                >
                  Track
                </Link>
                {booking.paymentProofPublicId || booking.paymentProofUrl ? (
                  <a
                    href={absoluteApiUrl(`/bookings/${booking._id}/proof`)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--quiet btn--sm"
                  >
                    <Icon name="file" size={14} /> Deposit receipt
                  </a>
                ) : null}
                {cancellable && (
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setCancelTarget(booking)}>
                    Cancel booking
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">Guest register · {ROLE_LABELS[user.role] || 'Guest'}</p>
            <h1>Your page of the register.</h1>
            <p className="lead page-head__lead">
              {activeBookings.length
                ? `${activeBookings.length} booking${activeBookings.length === 1 ? '' : 's'} currently held or pending.`
                : 'No dates held at the moment. The house is open year-round.'}
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Signed in as</span>
            <strong>{user.name}</strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell profile-layout">
          <aside>
            <div className="user-chip" style={{ marginBottom: '1.25rem' }}>
              <span className="avatar" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span>
                <span className="user-chip__name">{user.name}</span>
                <span className="user-chip__role">{user.email}</span>
              </span>
            </div>

            <nav className="profile-nav" aria-label="Account sections">
              {TABS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`profile-nav__link${tab === key ? ' is-active' : ''}`}
                  aria-current={tab === key ? 'true' : undefined}
                  onClick={() => setTab(key)}
                >
                  {label}
                  {key === 'bookings' && <span className="profile-nav__count">{bookings.length}</span>}
                  {key === 'inquiries' && <span className="profile-nav__count">{inquiries.length}</span>}
                </button>
              ))}
            </nav>

            <button
              type="button"
              className="btn btn--quiet btn--block"
              style={{ marginTop: '1rem' }}
              onClick={async () => {
                await logout();
                navigate('/');
              }}
            >
              <Icon name="logout" size={15} /> Sign out
            </button>
          </aside>

          <div className="profile-main">
            {tab === 'bookings' && (
              <>
                <div className="profile-head">
                  <div>
                    <h2>Bookings</h2>
                    <p>Requests and confirmed dates, newest first.</p>
                  </div>
                  <Link to="/booking" className="btn btn--signal btn--sm">
                    New request
                  </Link>
                </div>
                {renderBookings()}
              </>
            )}

            {tab === 'inquiries' && (
              <>
                <div className="profile-head">
                  <div>
                    <h2>Inquiries</h2>
                    <p>Notes you have sent the desk, with their replies.</p>
                  </div>
                  <Link to="/contact" className="btn btn--signal btn--sm">
                    Write to the desk
                  </Link>
                </div>
                {loading ? (
                  <LoadingBlock label="Reading your inquiries" />
                ) : inquiries.length === 0 ? (
                  <div className="empty">
                    <span className="empty__mark">
                      <Icon name="mail" />
                    </span>
                    <span className="empty__eyebrow">No inquiries</span>
                    <h3 className="empty__title">The desk has not heard from you yet.</h3>
                    <p>Questions about dates, menus or the road — send them through the contact page.</p>
                  </div>
                ) : (
                  <div className="inquiry-list">
                    {inquiries.map((inquiry) => (
                      <article className="inquiry-card" key={inquiry._id}>
                        <div className="inquiry-card__head">
                          <span className="inquiry-card__type">
                            {INQUIRY_TYPE_LABELS[inquiry.serviceType] || 'Inquiry'} ·{' '}
                            {formatDate(inquiry.createdAt)}
                          </span>
                          <StatusBadge status={inquiry.status} />
                        </div>
                        <p>{inquiry.message}</p>
                        {inquiry.staffResponse && (
                          <div className="inquiry-card__answer">
                            <strong>From the desk</strong>
                            {inquiry.staffResponse}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}

            {tab === 'details' && (
              <>
                <div className="profile-head">
                  <div>
                    <h2>Your details</h2>
                    <p>The desk uses these for confirmations and arrival records.</p>
                  </div>
                </div>
                <form className="form-section" onSubmit={saveDetails} noValidate>
                  <div className="form-grid">
                    <Field label="Full name" htmlFor="profile-name" error={detailErrors.name}>
                      <input
                        id="profile-name"
                        className="field__control"
                        value={details.name}
                        onChange={(event) => setDetails((current) => ({ ...current, name: event.target.value }))}
                        autoComplete="name"
                      />
                    </Field>
                    <Field label="Email" htmlFor="profile-email" error={detailErrors.email}>
                      <input
                        id="profile-email"
                        className="field__control"
                        type="email"
                        value={details.email}
                        onChange={(event) => setDetails((current) => ({ ...current, email: event.target.value }))}
                        autoComplete="email"
                      />
                    </Field>
                    <Field label="Phone" htmlFor="profile-phone" error={detailErrors.phone} className="field--full">
                      <input
                        id="profile-phone"
                        className="field__control"
                        type="tel"
                        value={details.phone}
                        onChange={(event) => setDetails((current) => ({ ...current, phone: event.target.value }))}
                        autoComplete="tel"
                      />
                    </Field>
                  </div>
                  <button type="submit" className="btn btn--pine" disabled={savingDetails} style={{ marginTop: '1.25rem' }}>
                    {savingDetails ? 'Saving…' : 'Save details'}
                  </button>
                </form>
              </>
            )}

            {tab === 'security' && (
              <>
                <div className="profile-head">
                  <div>
                    <h2>Password</h2>
                    <p>Changing it signs you out everywhere. You will sign in again.</p>
                  </div>
                </div>
                <form className="form-section" onSubmit={savePassword} noValidate>
                  <div className="form-grid">
                    <Field label="Current password" htmlFor="password-current" error={passwordErrors.currentPassword} className="field--full">
                      <input
                        id="password-current"
                        className="field__control"
                        type="password"
                        value={passwords.currentPassword}
                        onChange={(event) => setPasswords((current) => ({ ...current, currentPassword: event.target.value }))}
                        autoComplete="current-password"
                      />
                    </Field>
                    <Field
                      label="New password"
                      htmlFor="password-new"
                      error={passwordErrors.newPassword}
                      hint="At least 8 characters, with one letter and one number."
                    >
                      <input
                        id="password-new"
                        className="field__control"
                        type="password"
                        value={passwords.newPassword}
                        onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))}
                        autoComplete="new-password"
                      />
                    </Field>
                    <Field label="Repeat new password" htmlFor="password-confirm" error={passwordErrors.confirm}>
                      <input
                        id="password-confirm"
                        className="field__control"
                        type="password"
                        value={passwords.confirm}
                        onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))}
                        autoComplete="new-password"
                      />
                    </Field>
                  </div>
                  <button type="submit" className="btn btn--pine" disabled={savingPassword} style={{ marginTop: '1.25rem' }}>
                    {savingPassword ? 'Changing…' : 'Change password'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => {
          setCancelTarget(null);
          setCancelReason('');
        }}
        title="Cancel this booking?"
        description={
          cancelTarget
            ? `${cancelTarget.code} · ${cancelTarget.room?.name || 'The house'} · ${formatDate(cancelTarget.checkIn)}`
            : ''
        }
        footer={
          <div className="cluster" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                setCancelTarget(null);
                setCancelReason('');
              }}
            >
              Keep the booking
            </button>
            <button type="button" className="btn btn--signal" onClick={cancelBooking} disabled={cancelling}>
              {cancelling ? 'Cancelling…' : 'Cancel the booking'}
            </button>
          </div>
        }
      >
        <p className="ink-muted">
          This releases the dates immediately. The desk will contact you about the deposit. If
          this is a mistake, call before confirming.
        </p>
        <Field label="Reason" htmlFor="cancel-reason" optional>
          <textarea
            id="cancel-reason"
            className="field__control"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            placeholder="Plans changed, dates moved…"
            maxLength={500}
          />
        </Field>
      </Modal>
    </>
  );
}
