import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { useAuth } from '../context/auth';
import { formatDate, formatMoney, nightsBetween, todayInput } from '../utils/format';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import PageLoader from '../components/ui/Loader';

const nextDay = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};

export default function BookingForm() {
  usePageTitle('Book a stay');
  const { user } = useAuth();
  const [params] = useSearchParams();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(() => ({
    listingId: params.get('room') || '',
    checkIn: params.get('checkIn') || '',
    checkOut: params.get('checkOut') || '',
    guests: params.get('guests') || '2',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    guestCnic: '',
    specialRequests: '',
  }));
  const [proof, setProof] = useState(null);
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState(null);
  const [quote, setQuote] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [roomsResult, hallResult] = await Promise.allSettled([API.get('/rooms'), API.get('/hall')]);
      if (cancelled) return;

      const rooms = roomsResult.status === 'fulfilled' ? roomsResult.value.data.data || [] : [];
      const hall = hallResult.status === 'fulfilled' ? hallResult.value.data.data : null;
      const all = hall ? [...rooms, hall] : rooms;

      if (!all.length) {
        setLoadError('The register could not be read. Please call the desk.');
      }

      setListings(all);
      const requestedHall = params.get('type') === 'hall';
      const requested = all.find((listing) => listing._id === params.get('room'));
      const fallback = requested || (requestedHall && hall) || rooms[0] || hall || null;

      if (fallback) {
        setForm((current) => {
          const today = todayInput();
          const checkIn = current.checkIn || today;
          const checkOut =
            current.checkOut ||
            (fallback.type === 'hall' ? checkIn : nextDay(checkIn));
          return {
            ...current,
            listingId: fallback._id,
            checkIn,
            checkOut,
            guests: current.guests || (fallback.type === 'hall' ? '100' : String(Math.min(2, fallback.capacity || 2))),
          };
        });
      }

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [params]);

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      guestName: current.guestName || user.name || '',
      guestEmail: current.guestEmail || user.email || '',
      guestPhone: current.guestPhone || user.phone || '',
    }));
  }, [user]);

  const listing = useMemo(
    () => listings.find((entry) => entry._id === form.listingId) || null,
    [listings, form.listingId]
  );
  const isHall = listing?.type === 'hall';
  const rooms = listings.filter((entry) => entry.type === 'room');

  useEffect(() => {
    if (!listing || !form.checkIn) {
      setAvailability(null);
      setQuote(null);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setChecking(true);

    const timer = window.setTimeout(async () => {
      try {
        const { data } = await API.get('/availability', {
          params: {
            room: listing._id,
            checkIn: form.checkIn,
            checkOut: isHall ? form.checkIn : form.checkOut,
            guests: form.guests || 1,
          },
          signal: controller.signal,
        });
        if (cancelled) return;
        setAvailability(data);
        setQuote(data.available ? data.quote : null);
      } catch (requestError) {
        if (cancelled || requestError.code === 'ERR_CANCELED') return;
        setAvailability({ available: false, reason: getErrorMessage(requestError) });
        setQuote(null);
      } finally {
        if (!cancelled) setChecking(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [listing, form.checkIn, form.checkOut, form.guests, isHall]);

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => {
      if (field === 'listingId') {
        const next = listings.find((entry) => entry._id === value);
        const hall = next?.type === 'hall';
        return {
          ...current,
          listingId: value,
          guests: hall ? '100' : String(Math.min(Number(current.guests) || 2, next?.capacity || 2)),
          checkOut: hall ? current.checkIn : current.checkOut,
        };
      }
      if (field === 'checkIn' && value) {
        const checkOut = current.checkOut && current.checkOut > value ? current.checkOut : nextDay(value);
        return { ...current, checkIn: value, checkOut };
      }
      return { ...current, [field]: value };
    });
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!quote) {
      setError('Choose dates that are available before sending the request.');
      return;
    }
    if (!proof) {
      setFieldErrors((current) => ({ ...current, paymentProof: 'Attach the deposit receipt' }));
      setError('Attach the deposit receipt so the desk can verify it.');
      return;
    }

    setSubmitting(true);
    setError('');
    setFieldErrors({});

    const payload = new FormData();
    payload.append('room', form.listingId);
    payload.append('serviceType', isHall ? 'hall' : 'room');
    payload.append('checkIn', form.checkIn);
    payload.append('checkOut', isHall ? form.checkIn : form.checkOut);
    payload.append('guests', form.guests);
    payload.append('guestName', form.guestName);
    payload.append('guestEmail', form.guestEmail);
    payload.append('guestPhone', form.guestPhone);
    payload.append('guestCnic', form.guestCnic);
    payload.append('specialRequests', form.specialRequests);
    payload.append('paymentProof', proof);

    try {
      const { data } = await API.post('/bookings', payload);
      setSuccess({ ...data.data, guestEmail: form.guestEmail });
      toast.success('Request sent to the desk');
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
      setError(getErrorMessage(requestError));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Opening the register" />;

  if (success) {
    return (
      <section className="section">
        <div className="shell">
          <div className="booking-success">
            <span className="booking-success__mark">
              <Icon name="check" />
            </span>
            <p className="eyebrow" style={{ justifyContent: 'center' }}>
              Request received
            </p>
            <h1>The desk has your dates.</h1>
            <p>
              Your reference is below. Keep it — it is how you track the booking. We verify the
              deposit by hand and confirm by email, usually within one working day.
            </p>
            <span className="booking-code">{success.code}</span>
            <div className="booking-success__meta">
              <div>
                <span className="meta-grid__label">Dates</span>
                <span className="meta-grid__value">
                  {formatDate(success.checkIn)} → {formatDate(success.checkOut)}
                </span>
              </div>
              <div>
                <span className="meta-grid__label">Total</span>
                <span className="meta-grid__value">{formatMoney(success.totalPrice)}</span>
              </div>
              <div>
                <span className="meta-grid__label">Deposit</span>
                <span className="meta-grid__value">{formatMoney(success.depositAmount)}</span>
              </div>
              <div>
                <span className="meta-grid__label">Status</span>
                <span className="meta-grid__value">Pending confirmation</span>
              </div>
            </div>
            <div className="booking-success__actions">
              <Link
                to={`/track?code=${success.code}&email=${encodeURIComponent(success.guestEmail || '')}`}
                className="btn btn--signal"
              >
                Track this booking <Icon name="arrowRight" />
              </Link>
              {user ? (
                <Link to="/profile" className="btn btn--ghost">
                  My bookings
                </Link>
              ) : (
                <Link to="/register" className="btn btn--ghost">
                  Create an account
                </Link>
              )}
              <Link to="/" className="btn btn--quiet">
                Back to the house
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const nights = isHall ? 1 : nightsBetween(form.checkIn, form.checkOut);
  const canSend = Boolean(quote) && !checking && !submitting;

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">The register · 25% deposit</p>
            <h1>Send the dates. We hold them.</h1>
            <p className="lead page-head__lead">
              A request holds nothing until the deposit is verified. No card details are taken
              online — attach the transfer receipt and the desk checks it by hand.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Front desk</span>
            <strong>
              <a className="text-link" href="tel:03481093662">
                0348 109 3662
              </a>
            </strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell booking-layout">
          <form className="booking-main" onSubmit={submit} noValidate>
            {error && (
              <div className="form-error" role="alert">
                <Icon name="alert" />
                <span>{error}</span>
              </div>
            )}
            {loadError && (
              <div className="form-error" role="alert">
                <Icon name="alert" />
                <span>{loadError}</span>
              </div>
            )}

            <div className="form-section">
              <div className="form-section__head">
                <span className="form-section__num">01</span>
                <h2 className="form-section__title">{isHall ? 'The date' : 'The stay'}</h2>
              </div>

              <div className="form-grid">
                <Field label="Room or hall" htmlFor="booking-listing" className="field--full">
                  <select id="booking-listing" className="field__control" value={form.listingId} onChange={update('listingId')}>
                    <optgroup label="Rooms">
                      {rooms.map((room) => (
                        <option key={room._id} value={room._id}>
                          {room.name} — {formatMoney(room.price)} / night · sleeps {room.capacity}
                        </option>
                      ))}
                    </optgroup>
                    {listings.some((entry) => entry.type === 'hall') && (
                      <optgroup label="The hall">
                        {listings
                          .filter((entry) => entry.type === 'hall')
                          .map((hall) => (
                            <option key={hall._id} value={hall._id}>
                              {hall.name} — {formatMoney(hall.price)} / event day
                            </option>
                          ))}
                      </optgroup>
                    )}
                  </select>
                </Field>

                <Field label={isHall ? 'Event date' : 'Arrival'} htmlFor="booking-checkin" error={fieldErrors.checkIn}>
                  <input
                    id="booking-checkin"
                    className="field__control"
                    type="date"
                    min={todayInput()}
                    value={form.checkIn}
                    onChange={update('checkIn')}
                    aria-invalid={Boolean(fieldErrors.checkIn)}
                  />
                </Field>

                {isHall ? (
                  <Field label="Guests" htmlFor="booking-guests" hint="The hall seats up to 500. Over 50, ask the desk about menus first.">
                    <input
                      id="booking-guests"
                      className="field__control"
                      type="number"
                      min="1"
                      max="5000"
                      value={form.guests}
                      onChange={update('guests')}
                    />
                  </Field>
                ) : (
                  <>
                    <Field label="Departure" htmlFor="booking-checkout" error={fieldErrors.checkOut}>
                      <input
                        id="booking-checkout"
                        className="field__control"
                        type="date"
                        min={form.checkIn || todayInput()}
                        value={form.checkOut}
                        onChange={update('checkOut')}
                        aria-invalid={Boolean(fieldErrors.checkOut)}
                      />
                    </Field>
                    <Field label="Guests" htmlFor="booking-guests" hint={listing ? `This room sleeps ${listing.capacity}.` : undefined}>
                      <select id="booking-guests" className="field__control" value={form.guests} onChange={update('guests')}>
                        {Array.from({ length: Math.min(listing?.capacity || 2, 8) }, (_, index) => index + 1).map((count) => (
                          <option key={count} value={count}>
                            {count} {count === 1 ? 'guest' : 'guests'}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </>
                )}
              </div>
            </div>

            <div className="form-section">
              <div className="form-section__head">
                <span className="form-section__num">02</span>
                <h2 className="form-section__title">Who is coming</h2>
              </div>
              <div className="form-grid">
                <Field label="Full name" htmlFor="booking-name" error={fieldErrors.guestName}>
                  <input
                    id="booking-name"
                    className="field__control"
                    value={form.guestName}
                    onChange={update('guestName')}
                    autoComplete="name"
                    aria-invalid={Boolean(fieldErrors.guestName)}
                  />
                </Field>
                <Field label="Email" htmlFor="booking-email" error={fieldErrors.guestEmail}>
                  <input
                    id="booking-email"
                    className="field__control"
                    type="email"
                    value={form.guestEmail}
                    onChange={update('guestEmail')}
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors.guestEmail)}
                  />
                </Field>
                <Field label="Phone" htmlFor="booking-phone" error={fieldErrors.guestPhone}>
                  <input
                    id="booking-phone"
                    className="field__control"
                    type="tel"
                    value={form.guestPhone}
                    onChange={update('guestPhone')}
                    autoComplete="tel"
                    aria-invalid={Boolean(fieldErrors.guestPhone)}
                  />
                </Field>
                <Field label="CNIC" htmlFor="booking-cnic" optional hint="Required at check-in for Pakistani nationals.">
                  <input
                    id="booking-cnic"
                    className="field__control"
                    value={form.guestCnic}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        guestCnic: event.target.value.replace(/[^0-9]/g, '').slice(0, 13),
                      }))
                    }
                    inputMode="numeric"
                    placeholder="1234567890123"
                  />
                </Field>
                <Field label="Anything the desk should know" htmlFor="booking-requests" optional className="field--full">
                  <textarea
                    id="booking-requests"
                    className="field__control"
                    value={form.specialRequests}
                    onChange={update('specialRequests')}
                    placeholder="Early arrival, dietary needs, a quiet room, the reason for the stay…"
                  />
                </Field>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section__head">
                <span className="form-section__num">03</span>
                <h2 className="form-section__title">The deposit</h2>
              </div>
              <p className="ink-muted" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                Transfer 25% of the total to the hotel account and attach the receipt here. The desk
                verifies it by hand; the remaining balance is settled at the property.
              </p>
              <label className="file-drop" htmlFor="booking-proof">
                <input
                  id="booking-proof"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(event) => {
                    setProof(event.target.files?.[0] || null);
                    setFieldErrors((current) => ({ ...current, paymentProof: undefined }));
                  }}
                />
                <span className="file-drop__title">
                  <Icon name="upload" size={15} /> Attach the deposit receipt
                </span>
                <span className="file-drop__meta">JPEG, PNG or PDF · up to 5 MB</span>
                {proof && <span className="file-drop__name">{proof.name}</span>}
              </label>
              {fieldErrors.paymentProof && (
                <span className="field__error" role="alert" style={{ marginTop: '0.5rem' }}>
                  {fieldErrors.paymentProof}
                </span>
              )}

              <button type="submit" className="btn btn--signal btn--block" disabled={!canSend} style={{ marginTop: '1.25rem' }}>
                {submitting ? 'Sending the request…' : 'Send the request'}
                {!submitting && <Icon name="arrowRight" />}
              </button>
              <p className="field__hint" style={{ marginTop: '0.6rem' }}>
                {checking
                  ? 'Checking availability…'
                  : !quote
                    ? 'Choose available dates to continue.'
                    : 'Sending a request does not charge anything. The desk confirms by email.'}
              </p>
            </div>
          </form>

          <aside className="booking-aside" aria-label="Booking summary">
            <div className="summary-card">
              <ImagePlate
                src={listing?.images?.[0]?.url}
                alt={listing?.name || 'The house'}
                ratio="wide"
                fallbackLabel={listing?.name || 'The house'}
              />
              <div className="summary-card__body">
                <span className="summary-card__eyebrow">{isHall ? 'The Ridge Hall' : 'Room request'}</span>
                <p className="summary-card__title">{listing?.name || 'Choose a room'}</p>

                <div className="quote" style={{ marginTop: '1rem' }}>
                  <div className="quote__row">
                    <span>{isHall ? 'Event day' : 'Dates'}</span>
                    <span className="num">
                      {form.checkIn
                        ? isHall
                          ? formatDate(form.checkIn)
                          : `${formatDate(form.checkIn)} → ${formatDate(form.checkOut)}`
                        : '—'}
                    </span>
                  </div>
                  <div className="quote__row">
                    <span>{isHall ? 'Hall fee' : `Rate × ${nights} night${nights === 1 ? '' : 's'}`}</span>
                    <span className="num">{listing ? formatMoney(isHall ? listing.price : listing.price * nights) : '—'}</span>
                  </div>
                  {quote && (
                    <>
                      <div className="quote__row quote__row--total">
                        <span>Total</span>
                        <span className="num">{formatMoney(quote.totalPrice)}</span>
                      </div>
                      <div className="quote__row quote__row--deposit">
                        <span>Deposit due now</span>
                        <span className="num">{formatMoney(quote.depositAmount)}</span>
                      </div>
                    </>
                  )}
                </div>

                {availability && !availability.available && (
                  <div className="notice notice--signal" style={{ marginTop: '0.9rem' }} role="status">
                    <Icon name="alert" />
                    <span>{availability.reason || 'Those dates are not available.'}</span>
                  </div>
                )}
                {quote && (
                  <div className="notice notice--success" style={{ marginTop: '0.9rem' }} role="status">
                    <Icon name="check" />
                    <span>
                      Available · {quote.nights} {isHall ? 'event day' : `night${quote.nights === 1 ? '' : 's'}`} ·{' '}
                      {formatMoney(quote.totalPrice)}
                    </span>
                  </div>
                )}

                <div className="deposit-note" style={{ marginTop: '0.9rem' }}>
                  <strong>How confirmation works</strong>
                  <span>
                    Deposit verified by hand → booking confirmed by email → balance settled at the
                    property. No online payment is taken here.
                  </span>
                </div>
                <p className="summary-card__note">
                  Need help? Call 0348 109 3662. Reception answers around the clock.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
