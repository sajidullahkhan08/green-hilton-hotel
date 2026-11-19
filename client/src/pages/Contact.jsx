import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { useAuth } from '../context/auth';
import { CONTACT_FALLBACK } from '../data/hotel';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import PageLoader from '../components/ui/Loader';
import Plaque from '../components/ui/Plaque';
import TopoField from '../components/ui/TopoField';

const INQUIRY_TYPES = [
  ['general', 'A general question'],
  ['room', 'A stay in the house'],
  ['restaurant', 'A table in the kitchen'],
  ['hall', 'An event at The Ridge Hall'],
];

const INITIAL = {
  name: '',
  email: '',
  phone: '',
  serviceType: 'general',
  eventDate: '',
  guestCount: '',
  message: '',
};

export default function Contact() {
  usePageTitle('Contact the desk');
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(() => ({
    ...INITIAL,
    serviceType: INQUIRY_TYPES.some(([key]) => key === params.get('type')) ? params.get('type') : 'general',
    eventDate: params.get('date') || '',
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    API.get('/content/contact')
      .then(({ data }) => {
        if (!cancelled) setDetails(data.data?.content || null);
      })
      .catch(() => {
        if (!cancelled) setDetails(CONTACT_FALLBACK);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      name: current.name || user.name || '',
      email: current.email || user.email || '',
      phone: current.phone || user.phone || '',
    }));
  }, [user]);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const showEventFields = form.serviceType === 'hall' || form.serviceType === 'restaurant';

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      serviceType: form.serviceType,
      message: form.message,
    };
    if (showEventFields && form.eventDate) payload.eventDate = form.eventDate;
    if (showEventFields && form.guestCount) payload.guestCount = Number(form.guestCount);

    try {
      await API.post('/inquiries', payload);
      setSent(true);
      toast.success('Your message reached the desk');
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Finding the desk" />;

  const phone = details?.phone || '0348 109 3662';
  const email = details?.email || 'reservations@greenhilton.pk';
  const coords = details?.coordinates;
  const coordinates =
    coords && typeof coords === 'object'
      ? [
          coords.latitude != null ? `N ${coords.latitude}°` : null,
          coords.longitude != null ? `E ${coords.longitude}°` : null,
          coords.elevation || null,
        ]
          .filter(Boolean)
          .join(' · ') || 'N 34°46′ · E 72°50′'
      : coords || 'N 34°46′ · E 72°50′';

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">Front desk · open 24 hours</p>
            <h1>A person answers, not a form.</h1>
            <p className="lead page-head__lead">
              Call for anything urgent — the road, a late arrival, a lost bag. The house is at the
              top of the hill beside the main road into Shangla. For dates, menus and events, send a
              note below and the desk replies within one working day.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Direct line</span>
            <strong>{phone}</strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell contact-grid">
          <div>
            <h2 className="display-3">The desk</h2>
            {details?.address && <p className="ink-muted" style={{ marginTop: '0.9rem' }}>{details.address}</p>}

            <dl className="contact-list">
              <div className="contact-row">
                <dt>Telephone</dt>
                <dd>
                  <a className="text-link" href={`tel:${String(phone).replace(/[^+0-9]/g, '')}`}>
                    {phone}
                  </a>
                </dd>
              </div>
              <div className="contact-row">
                <dt>Email</dt>
                <dd>
                  <a className="text-link" href={`mailto:${email}`}>
                    {email}
                  </a>
                </dd>
              </div>
              <div className="contact-row">
                <dt>Hours</dt>
                <dd>{details?.hours || 'Reception open 24 hours'}</dd>
              </div>
              <div className="contact-row">
                <dt>Bookings</dt>
                <dd>
                  Deposits verified by hand ·{' '}
                  <Link className="text-link" to="/track">
                    track a booking
                  </Link>
                </dd>
              </div>
            </dl>

            <div className="location-plate">
              <div className="topofield location-plate__topo" aria-hidden="true">
                <TopoField rings={7} />
              </div>
              <span className="location-plate__label">Shangla Top · beside the main road</span>
              <span className="location-plate__coord">{coordinates}</span>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <Plaque coordinates={coordinates} />
            </div>
          </div>

          <div className="form-section">
            {sent ? (
              <div className="stack">
                <span className="eyebrow">Message received</span>
                <h2 className="display-4">It is with the desk.</h2>
                <p className="ink-muted">
                  We reply within one working day. If the matter is urgent, call{' '}
                  <a className="text-link" href={`tel:${String(phone).replace(/[^+0-9]/g, '')}`}>
                    {phone}
                  </a>{' '}
                  and someone will pick up.
                </p>
                <div className="cluster">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => {
                      setForm((current) => ({ ...INITIAL, name: current.name, email: current.email, phone: current.phone }));
                      setSent(false);
                    }}
                  >
                    Send another note
                  </button>
                  {user?.role === 'guest' && (
                    <Link to="/profile" className="btn btn--quiet">
                      My inquiries
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="form-section__head">
                  <span className="form-section__num">01</span>
                  <h2 className="form-section__title">Write to the desk</h2>
                </div>

                {error && (
                  <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
                    <Icon name="alert" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="form-grid">
                  <Field label="Your name" htmlFor="contact-name" error={fieldErrors.name}>
                    <input
                      id="contact-name"
                      className="field__control"
                      value={form.name}
                      onChange={update('name')}
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.name)}
                    />
                  </Field>
                  <Field label="Email" htmlFor="contact-email" error={fieldErrors.email}>
                    <input
                      id="contact-email"
                      className="field__control"
                      type="email"
                      value={form.email}
                      onChange={update('email')}
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                  </Field>
                  <Field label="Phone" htmlFor="contact-phone" error={fieldErrors.phone}>
                    <input
                      id="contact-phone"
                      className="field__control"
                      type="tel"
                      value={form.phone}
                      onChange={update('phone')}
                      autoComplete="tel"
                      aria-invalid={Boolean(fieldErrors.phone)}
                    />
                  </Field>
                  <Field label="This is about" htmlFor="contact-type" error={fieldErrors.serviceType}>
                    <select id="contact-type" className="field__control" value={form.serviceType} onChange={update('serviceType')}>
                      {INQUIRY_TYPES.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  {showEventFields && (
                    <>
                      <Field label="Preferred date" htmlFor="contact-date" optional error={fieldErrors.eventDate}>
                        <input
                          id="contact-date"
                          className="field__control"
                          type="date"
                          value={form.eventDate}
                          onChange={update('eventDate')}
                        />
                      </Field>
                      <Field label="Guests" htmlFor="contact-guests" optional error={fieldErrors.guestCount}>
                        <input
                          id="contact-guests"
                          className="field__control"
                          type="number"
                          min="1"
                          max="5000"
                          value={form.guestCount}
                          onChange={update('guestCount')}
                        />
                      </Field>
                    </>
                  )}
                </div>

                <Field
                  label="Message"
                  htmlFor="contact-message"
                  error={fieldErrors.message}
                  hint="10 characters or more. Tell us what you need and we will reply with a straight answer."
                  className="field--full"
                >
                  <textarea
                    id="contact-message"
                    className="field__control"
                    value={form.message}
                    onChange={update('message')}
                    aria-invalid={Boolean(fieldErrors.message)}
                    placeholder="Dates, questions about the road, dietary needs, event plans…"
                  />
                </Field>

                <button
                  type="submit"
                  className="btn btn--signal btn--block"
                  disabled={submitting}
                  style={{ marginTop: '1.25rem' }}
                >
                  {submitting ? 'Sending…' : 'Send to the desk'}
                  {!submitting && <Icon name="arrowRight" />}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
