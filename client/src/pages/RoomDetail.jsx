import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API, { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { ROOMS_FALLBACK } from '../data/hotel';
import { addDaysInput, formatDateRange, formatMoney, todayInput } from '../utils/format';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import Lightbox from '../components/ui/Lightbox';
import PageLoader from '../components/ui/Loader';
import Reveal from '../components/ui/Reveal';

export default function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [dates, setDates] = useState({
    checkIn: addDaysInput(7),
    checkOut: addDaysInput(9),
    guests: '2',
  });
  const [checking, setChecking] = useState(false);
  const [check, setCheck] = useState(null);
  const [checkError, setCheckError] = useState('');

  usePageTitle(room?.name || 'Room');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get(`/rooms/${id}`);
        if (!cancelled) {
          setRoom(data.data);
          setDates((current) => ({ ...current, guests: String(Math.min(2, data.data.capacity || 2)) }));
        }
      } catch (requestError) {
        if (!cancelled) {
          const localRoom = ROOMS_FALLBACK.find((entry) => entry._id === id);
          if (localRoom) {
            setRoom(localRoom);
            setOffline(true);
            setDates((current) => ({ ...current, guests: String(Math.min(2, localRoom.capacity || 2)) }));
          } else {
            setError(getErrorMessage(requestError, 'That room could not be found.'));
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <PageLoader label="Opening the room" />;

  if (error || !room) {
    return (
      <section className="section">
        <div className="shell">
          <EmptyState
            eyebrow="Not in the register"
            title="That room could not be found."
            action={
              <Link to="/rooms" className="btn btn--pine">
                See all rooms
              </Link>
            }
          >
            {error || 'It may have been renamed. The rest of the house is still here.'}
          </EmptyState>
        </div>
      </section>
    );
  }

  const images = room.images || [];
  const quote = check?.quote;

  const runCheck = async (event) => {
    event.preventDefault();
    setChecking(true);
    setCheck(null);
    setCheckError('');
    try {
      const { data } = await API.get('/availability', {
        params: { room: room._id, checkIn: dates.checkIn, checkOut: dates.checkOut, guests: dates.guests },
      });
      setCheck(data);
    } catch (requestError) {
      setCheckError(getErrorMessage(requestError));
    } finally {
      setChecking(false);
    }
  };

  const bookingLink = () => {
    const query = new URLSearchParams({
      room: room._id,
      checkIn: dates.checkIn,
      checkOut: dates.checkOut,
      guests: dates.guests,
    });
    return `/booking?${query.toString()}`;
  };

  return (
    <>
      <div className="shell">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">The house</Link>
          <span className="breadcrumb__sep">/</span>
          <Link to="/rooms">Rooms</Link>
          <span className="breadcrumb__sep">/</span>
          <span aria-current="page">{room.name}</span>
        </nav>
      </div>

      <section className="detail">
        <div className="shell">
          <div className="detail__grid">
            <div>
              <div className="detail-head">
                <div>
                  <p className="eyebrow">{room.roomNumber ? `Room ${room.roomNumber}` : 'The house'}</p>
                  <h1>{room.name}</h1>
                  <div className="detail-head__meta">
                    <span className="badge">
                      <Icon name="users" size={12} /> Sleeps {room.capacity}
                    </span>
                    <span className="badge">
                      <Icon name="bed" size={12} /> {formatMoney(room.price)} / night
                    </span>
                    <span className={`badge badge--${room.isAvailable ? 'confirmed' : 'cancelled'}`}>
                      <span className="badge__dot" /> {room.isAvailable ? 'Taking bookings' : 'Closed'}
                    </span>
                  </div>
                </div>
                {offline ? (
                  <a href="tel:03481093662" className="btn btn--signal">
                    Call the desk <Icon name="phone" />
                  </a>
                ) : (
                  <Link to={bookingLink()} className="btn btn--signal">
                    Reserve these dates <Icon name="arrowRight" />
                  </Link>
                )}
              </div>

              {images.length ? (
                <div className="gallery">
                  <div className="gallery__main">
                    <img
                      src={images[activeImage]?.url}
                      alt={images[activeImage]?.alt || room.name}
                      loading="eager"
                    />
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
                          <img src={image.url} alt={image.alt || `${room.name} photo ${index + 1}`} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <ImagePlate
                  ratio="wide"
                  fallbackLabel={`${room.name} · field plate`}
                />
              )}

              <div className="detail-facts">
                <div>
                  <span className="detail-fact__label">Sleeps</span>
                  <span className="detail-fact__value num">{room.capacity}</span>
                </div>
                <div>
                  <span className="detail-fact__label">Rate</span>
                  <span className="detail-fact__value num">{formatMoney(room.price)}</span>
                </div>
                <div>
                  <span className="detail-fact__label">Room</span>
                  <span className="detail-fact__value num">{room.roomNumber || '—'}</span>
                </div>
                <div>
                  <span className="detail-fact__label">Breakfast</span>
                  <span className="detail-fact__value">Included</span>
                </div>
              </div>

              <Reveal className="detail-section">
                <h2>About this room</h2>
                <div className="prose">
                  <p>{room.description}</p>
                </div>
              </Reveal>

              {!!room.amenities?.length && (
                <div className="detail-section">
                  <h2>In the room</h2>
                  <ul className="amenity-grid">
                    {room.amenities.map((amenity) => (
                      <li className="amenity" key={amenity}>
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!!room.bookedRanges?.length && (
                <div className="detail-section">
                  <h2>Already reserved</h2>
                  <div className="notice">
                    <Icon name="calendar" />
                    <span>
                      The room is taken on these dates:{' '}
                      {room.bookedRanges
                        .slice(0, 4)
                        .map((range) => formatDateRange(range.checkIn, range.checkOut))
                        .join(' · ')}
                      . Choose other dates in the panel to check availability.
                    </span>
                  </div>
                </div>
              )}
            </div>

            <aside className="detail-aside" aria-label="Check availability">
              <div className="booking-panel">
                <div className="booking-panel__head">
                  <span className="booking-panel__price">
                    {formatMoney(room.price)}
                    <br />
                    <span>per night</span>
                  </span>
                  <span className="plaque plaque--signal">25% deposit</span>
                </div>

                {offline && (
                  <div className="notice" role="status">
                    <Icon name="info" />
                    <span>
                      Live availability is unavailable. These details and photographs are saved
                      with the site; call the desk to hold a date.
                    </span>
                  </div>
                )}

                {!offline && (
                  <>
                <form className="booking-panel__form" onSubmit={runCheck}>
                  <div className="booking-panel__row">
                    <Field label="Arrive" htmlFor="detail-checkin">
                      <input
                        id="detail-checkin"
                        className="field__control"
                        type="date"
                        min={todayInput()}
                        value={dates.checkIn}
                        onChange={(event) => setDates((current) => ({ ...current, checkIn: event.target.value }))}
                      />
                    </Field>
                    <Field label="Depart" htmlFor="detail-checkout">
                      <input
                        id="detail-checkout"
                        className="field__control"
                        type="date"
                        min={dates.checkIn}
                        value={dates.checkOut}
                        onChange={(event) => setDates((current) => ({ ...current, checkOut: event.target.value }))}
                      />
                    </Field>
                  </div>
                  <Field label="Guests" htmlFor="detail-guests">
                    <select
                      id="detail-guests"
                      className="field__control"
                      value={dates.guests}
                      onChange={(event) => setDates((current) => ({ ...current, guests: event.target.value }))}
                    >
                      {Array.from({ length: Math.min(room.capacity, 6) }, (_, index) => index + 1).map((count) => (
                        <option key={count} value={count}>
                          {count} {count === 1 ? 'guest' : 'guests'}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <button type="submit" className="btn btn--pine btn--block" disabled={checking}>
                    {checking ? 'Checking…' : 'Check these dates'}
                  </button>

                  {checkError && (
                    <p className="field__error" role="alert">
                      {checkError}
                    </p>
                  )}

                  {check && (
                    <div className={`check-result ${check.available ? 'check-result--ok' : 'check-result--no'}`}>
                      {check.available ? (
                        <>
                          <strong>Available.</strong>
                          <br />
                          {quote.nights} night{quote.nights === 1 ? '' : 's'} · total {formatMoney(quote.totalPrice)}
                          <br />
                          Deposit {formatMoney(quote.depositAmount)} to hold.
                        </>
                      ) : (
                        check.reason || 'Those dates are not available.'
                      )}
                    </div>
                  )}
                </form>

                <Link
                  to={bookingLink()}
                  className={`btn ${check?.available ? 'btn--signal' : 'btn--ghost'} btn--block`}
                  style={{ marginTop: '0.9rem' }}
                >
                  Continue to booking
                </Link>
                  </>
                )}
                <p className="booking-panel__fine">
                  No card details are taken here. You send a deposit receipt with the request and we
                  verify it by hand before confirming.
                </p>
              </div>

              <div className="notice" style={{ marginTop: '0.9rem' }}>
                <Icon name="phone" />
                <span>
                  Prefer to speak to someone? Call the desk on{' '}
                  <a className="text-link" href="tel:03481093662">
                    0348 109 3662
                  </a>
                  .
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {lightbox && images.length > 0 && (
        <Lightbox
          images={images.map((image) => ({
            url: image.url,
            alt: image.alt,
            caption: image.alt || room.name,
          }))}
          index={activeImage}
          onIndexChange={setActiveImage}
          onClose={() => setLightbox(false)}
        />
      )}
    </>
  );
}
