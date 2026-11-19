import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { HALL_FALLBACK } from '../data/hotel';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import Lightbox from '../components/ui/Lightbox';
import PageLoader from '../components/ui/Loader';
import Reveal from '../components/ui/Reveal';
import Plaque from '../components/ui/Plaque';
import { formatMoney } from '../utils/format';

const STEPS = [
  {
    title: 'Choose your date',
    body: 'One event per day. The hall is yours from morning tea to the last guest.',
  },
  {
    title: 'Send the request',
    body: 'Tell us the date and the guest count. We hold the date for 48 hours while the deposit is arranged.',
  },
  {
    title: 'Verify the deposit',
    body: 'Upload the deposit receipt with your request. A person at the desk checks it and confirms by email.',
  },
];

export default function WeddingHall() {
  usePageTitle('The Ridge Hall');
  const [hall, setHall] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    let cancelled = false;

    API.get('/hall')
      .then(({ data }) => {
        if (!cancelled) setHall(data.data);
      })
      .catch(() => {
        if (!cancelled) {
          setHall(HALL_FALLBACK);
          setOffline(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <PageLoader label="Opening the hall" />;

  const images = hall?.images || [];

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">The Ridge Hall · one event a day</p>
            <h1>One long table, one date, one family at a time.</h1>
            <p className="lead page-head__lead">
              A long hall at the top of the hill, with a wall of windows onto the valley. Weddings,
              walimas, aqeeqas and family dinners — the Swat side in the afternoon, the Shangla
              hills at dusk.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Seats up to</span>
            <strong>{hall?.capacity || 500} guests</strong>
          </div>
        </div>
      </header>

      {!hall ? (
        <section className="section">
          <div className="shell">
            <EmptyState
              eyebrow="Hall"
              title="The hall details are being updated."
              action={
                <Link to="/contact?type=hall" className="btn btn--pine">
                  Ask the desk
                </Link>
              }
            >
              Call the front desk and we will talk you through the dates that are open.
            </EmptyState>
          </div>
        </section>
      ) : (
        <section className="detail">
          <div className="shell">
            {offline && (
              <div className="notice" role="status" style={{ marginBottom: '1.5rem' }}>
                <Icon name="info" />
                <span>
                  Live hall details are unavailable. Showing the hall record and photographs saved
                  with the site; confirm dates with the desk.
                </span>
              </div>
            )}
            <div className="detail__grid">
              <div>
                {images.length ? (
                  <div className="gallery">
                    <div className="gallery__main">
                      <img src={images[activeImage]?.url} alt={images[activeImage]?.alt || hall.name} loading="eager" />
                      <button
                        type="button"
                        className="gallery__main-button"
                        onClick={() => setLightbox(true)}
                        aria-label="Open photo viewer"
                      />
                      <span className="gallery__count">
                        Plate {String(activeImage + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
                      </span>
                    </div>
                    {images.length > 1 && (
                      <div className="gallery__thumbs">
                        {images.map((image, index) => (
                          <button
                            type="button"
                            key={image.url}
                            className="gallery__thumb"
                            aria-current={index === activeImage}
                            aria-label={`Show photo ${index + 1}`}
                            onClick={() => setActiveImage(index)}
                          >
                            <img src={image.url} alt={image.alt || `${hall.name} photo ${index + 1}`} loading="lazy" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="imageplate imageplate--wide">
                    <div className="imageplate__fallback" aria-hidden="true">
                      <Icon name="hall" size={64} />
                    </div>
                    <span className="imageplate__caption">The Ridge Hall</span>
                  </div>
                )}

                <div className="detail-facts">
                  <div>
                    <span className="detail-fact__label">Capacity</span>
                    <span className="detail-fact__value num">{hall.capacity}</span>
                  </div>
                  <div>
                    <span className="detail-fact__label">Rate</span>
                    <span className="detail-fact__value num">{formatMoney(hall.price)}</span>
                  </div>
                  <div>
                    <span className="detail-fact__label">Hire</span>
                    <span className="detail-fact__value">Per event day</span>
                  </div>
                  <div>
                    <span className="detail-fact__label">Status</span>
                    <span className="detail-fact__value">{hall.isAvailable ? 'Taking dates' : 'Closed'}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h2>The room</h2>
                  <div className="prose">
                    <p>{hall.description}</p>
                  </div>
                </div>

                {!!hall.amenities?.length && (
                  <div className="detail-section">
                    <h2>Included with the hall</h2>
                    <ul className="amenity-grid">
                      {hall.amenities.map((amenity) => (
                        <li className="amenity" key={amenity}>
                          {amenity}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Reveal className="detail-section">
                  <h2>How a date is held</h2>
                  <div className="menu-columns">
                    {STEPS.map((step, index) => (
                      <div className="dish" key={step.title}>
                        <span className="dish__name">
                          <span className="num ink-muted">{String(index + 1).padStart(2, '0')}</span>
                          {step.title}
                        </span>
                        <span className="dish__desc">{step.body}</span>
                      </div>
                    ))}
                  </div>
                </Reveal>
              </div>

              <aside className="detail-aside" aria-label="Reserve the hall">
                <div className="booking-panel">
                  <div className="booking-panel__head">
                    <span className="booking-panel__price">
                      {formatMoney(hall.price)}
                      <br />
                      <span>per event day</span>
                    </span>
                    <span className="plaque plaque--signal">25% deposit</span>
                  </div>
                  <p className="ink-muted" style={{ fontSize: '0.9rem', marginTop: '1rem' }}>
                    Menus and décor are arranged with the kitchen after the date is held. The hall
                    fee covers the room, tables, chairs and lighting.
                  </p>
                  <Link to="/booking?type=hall" className="btn btn--signal btn--block" style={{ marginTop: '1.1rem' }}>
                    Reserve a date <Icon name="arrowRight" />
                  </Link>
                  <Link to="/contact?type=hall" className="btn btn--ghost btn--block" style={{ marginTop: '0.6rem' }}>
                    Ask about menus
                  </Link>
                  <p className="booking-panel__fine">
                    For events above 50 guests, send an inquiry first. The kitchen and the desk
                    plan larger functions together.
                  </p>
                </div>

                <div className="notice" style={{ marginTop: '0.9rem' }}>
                  <Icon name="phone" />
                  <span>
                    Weddings are planned by phone:{' '}
                    <a className="text-link" href="tel:03481093662">
                      0348 109 3662
                    </a>
                    .
                  </span>
                </div>
                <Plaque />
              </aside>
            </div>
          </div>
        </section>
      )}

      {lightbox && images.length > 0 && (
        <Lightbox
          images={images.map((image) => ({ url: image.url, alt: image.alt, caption: image.alt || hall.name }))}
          index={activeImage}
          onIndexChange={setActiveImage}
          onClose={() => setLightbox(false)}
        />
      )}
    </>
  );
}
