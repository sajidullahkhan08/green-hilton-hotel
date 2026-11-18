import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API, { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDate, formatDateTime, formatMoney } from '../utils/format';

const STATUS_STEPS = {
  'Pending Confirmation': 1,
  Confirmed: 2,
  Completed: 3,
  Rejected: -1,
  Cancelled: -1,
};

export default function TrackBooking() {
  usePageTitle('Track a booking');
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    code: (params.get('code') || '').toUpperCase(),
    email: params.get('email') || '',
  });
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const autoRef = useRef(false);

  const lookup = async (code, email) => {
    setLoading(true);
    setError('');
    setBooking(null);
    try {
      const { data } = await API.get('/bookings/track', { params: { code, email } });
      setBooking(data.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'No booking matches that reference and email.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoRef.current) return;
    const code = params.get('code');
    const email = params.get('email');
    if (!code || !email) return;
    autoRef.current = true;
    lookup(code, email);
    // The query string only seeds the first lookup; later searches run from the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event) => {
    event.preventDefault();
    lookup(form.code.trim().toUpperCase(), form.email.trim());
  };

  const stage = booking ? STATUS_STEPS[booking.status] ?? 0 : 0;
  const negative = booking && (booking.status === 'Rejected' || booking.status === 'Cancelled');

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">The register</p>
            <h1>Track a booking.</h1>
            <p className="lead page-head__lead">
              Your reference begins with GHH. It is in the email the desk sent when your request
              arrived.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Reference format</span>
            <strong>GHH-2026-000000</strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell track-layout">
          <div className="track-form">
            <h2>Find your page</h2>
            <p>Enter the reference and the email used on the booking.</p>
            <form onSubmit={submit} noValidate>
              <Field label="Booking reference" htmlFor="track-code">
                <input
                  id="track-code"
                  className="field__control"
                  value={form.code}
                  onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
                  placeholder="GHH-2026-000000"
                  autoComplete="off"
                  spellCheck="false"
                  required
                />
              </Field>
              <Field label="Email on the booking" htmlFor="track-email">
                <input
                  id="track-email"
                  className="field__control"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  autoComplete="email"
                  required
                />
              </Field>
              <button type="submit" className="btn btn--signal btn--block" disabled={loading}>
                {loading ? 'Reading the register…' : 'Find my booking'}
                {!loading && <Icon name="arrowRight" />}
              </button>
            </form>

            {error && (
              <div className="form-error" role="alert" style={{ marginTop: '1rem' }}>
                <Icon name="alert" />
                <span>{error}</span>
              </div>
            )}

            <div className="notice" style={{ marginTop: '1.25rem' }}>
              <Icon name="info" />
              <span>
                Cannot find it? Call the desk on{' '}
                <a className="text-link" href="tel:03481093662">
                  0348 109 3662
                </a>{' '}
                with your dates.
              </span>
            </div>
          </div>

          {booking ? (
            <div className="track-result">
              <div className="track-result__head">
                <div>
                  <span className="meta-grid__label">Booking reference</span>
                  <span className="track-result__code">{booking.code}</span>
                </div>
                <StatusBadge status={booking.status} />
              </div>

              <div className="meta-grid">
                <div>
                  <span className="meta-grid__label">{booking.serviceType === 'hall' ? 'Hall' : 'Room'}</span>
                  <span className="meta-grid__value">{booking.room || '—'}</span>
                </div>
                <div>
                  <span className="meta-grid__label">Dates</span>
                  <span className="meta-grid__value">
                    {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
                  </span>
                </div>
                <div>
                  <span className="meta-grid__label">Nights</span>
                  <span className="meta-grid__value">{booking.nights}</span>
                </div>
                <div>
                  <span className="meta-grid__label">Guests</span>
                  <span className="meta-grid__value">{booking.guests}</span>
                </div>
                <div>
                  <span className="meta-grid__label">Total</span>
                  <span className="meta-grid__value">{formatMoney(booking.totalPrice)}</span>
                </div>
                <div>
                  <span className="meta-grid__label">Deposit</span>
                  <span className="meta-grid__value">{formatMoney(booking.depositAmount)}</span>
                </div>
                <div>
                  <span className="meta-grid__label">Requested</span>
                  <span className="meta-grid__value">{formatDateTime(booking.createdAt)}</span>
                </div>
              </div>

              <div className="timeline">
                <div className={`timeline__step${stage >= 0 ? ' is-done' : ''}`}>
                  <span className="timeline__dot">
                    <Icon name="check" size={12} />
                  </span>
                  <div>
                    <p className="timeline__title">Request received</p>
                    <p className="timeline__desc">The desk has your dates and deposit receipt.</p>
                  </div>
                </div>

                <div
                  className={`timeline__step${
                    negative ? ' is-negative' : stage >= 2 ? ' is-done' : ' is-current'
                  }`}
                >
                  <span className="timeline__dot">
                    {negative ? <Icon name="close" size={12} /> : stage >= 2 ? <Icon name="check" size={12} /> : '02'}
                  </span>
                  <div>
                    <p className="timeline__title">
                      {booking.status === 'Rejected' ? 'Deposit not verified' : 'Deposit under review'}
                    </p>
                    <p className="timeline__desc">
                      {booking.status === 'Rejected'
                        ? booking.rejectionReason || 'The desk could not match the receipt. Call to arrange another transfer.'
                        : 'A person at the desk checks the receipt against the account.'}
                    </p>
                  </div>
                </div>

                <div
                  className={`timeline__step${
                    booking.status === 'Cancelled'
                      ? ' is-negative'
                      : stage >= 2
                        ? ' is-done'
                        : ''
                  }`}
                >
                  <span className="timeline__dot">
                    {stage >= 2 ? <Icon name="check" size={12} /> : '03'}
                  </span>
                  <div>
                    <p className="timeline__title">
                      {booking.status === 'Cancelled' ? 'Booking cancelled' : 'Confirmed by email'}
                    </p>
                    <p className="timeline__desc">
                      {booking.status === 'Cancelled'
                        ? 'This booking is closed. Send a new request or call the desk to rebook.'
                        : 'Once verified, the desk confirms and sends the arrival details.'}
                    </p>
                  </div>
                </div>

                <div className={`timeline__step${stage >= 3 ? ' is-done' : stage === 2 ? ' is-current' : ''}`}>
                  <span className="timeline__dot">{stage >= 3 ? <Icon name="check" size={12} /> : '04'}</span>
                  <div>
                    <p className="timeline__title">{booking.serviceType === 'hall' ? 'The event' : 'The stay'}</p>
                    <p className="timeline__desc">
                      {stage >= 3
                        ? 'Completed. Thank you for staying with us.'
                        : 'Arrive after 14:00. The desk is open all night.'}
                    </p>
                  </div>
                </div>
              </div>

              {booking.rejectionReason && booking.status === 'Rejected' && (
                <div className="notice notice--signal" role="status">
                  <Icon name="alert" />
                  <span>{booking.rejectionReason}</span>
                </div>
              )}

              <div className="cluster">
                <Link to="/booking" className="btn btn--ghost">
                  Send a new request
                </Link>
                <a href="tel:03481093662" className="btn btn--quiet">
                  <Icon name="phone" size={15} /> Call the desk
                </a>
              </div>
            </div>
          ) : (
            <div className="track-result" style={{ alignContent: 'start' }}>
              <span className="eyebrow">How it works</span>
              <h2 className="display-4">One reference, four steps.</h2>
              <div className="timeline">
                {[
                  ['Request received', 'You send dates and a deposit receipt.'],
                  ['Deposit under review', 'A person checks the receipt by hand.'],
                  ['Confirmed by email', 'The desk confirms the booking in writing.'],
                  ['The stay', 'Arrive after 14:00; breakfast is included.'],
                ].map(([title, body], index) => (
                  <div className="timeline__step" key={title} style={{ color: 'var(--ink-muted)' }}>
                    <span className="timeline__dot">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="timeline__title">{title}</p>
                      <p className="timeline__desc">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
