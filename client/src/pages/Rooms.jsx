import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { ROOMS_FALLBACK } from '../data/hotel';
import { formatMoney } from '../utils/format';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import { LoadingBlock } from '../components/ui/Loader';
import Reveal from '../components/ui/Reveal';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Rate, low to high' },
  { value: 'price_desc', label: 'Rate, high to low' },
  { value: 'capacity_desc', label: 'Sleeps, most first' },
];

const blankFilters = { q: '', minPrice: '', maxPrice: '', capacity: '', sort: 'newest' };

export default function Rooms() {
  usePageTitle('Rooms & rates');
  const [params] = useSearchParams();
  const stay = useMemo(
    () => ({
      checkIn: params.get('checkIn') || '',
      checkOut: params.get('checkOut') || '',
      guests: params.get('guests') || '',
    }),
    [params]
  );
  const [filters, setFilters] = useState(blankFilters);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const query = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
        const { data } = await API.get('/rooms', { params: query, signal: controller.signal });
        if (!cancelled) {
          setRooms(data.data || []);
          setOffline(false);
        }
      } catch (requestError) {
        if (!cancelled && requestError.name !== 'CanceledError') {
          setRooms(ROOMS_FALLBACK);
          setOffline(true);
          setError('');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [filters, reloadKey]);

  const update = (field) => (event) => setFilters((current) => ({ ...current, [field]: event.target.value }));

  const clear = () => setFilters(blankFilters);

  const bookingQuery = (roomId) => {
    const query = new URLSearchParams({ room: roomId });
    if (stay.checkIn) query.set('checkIn', stay.checkIn);
    if (stay.checkOut) query.set('checkOut', stay.checkOut);
    if (stay.guests) query.set('guests', stay.guests);
    return `/booking?${query.toString()}`;
  };

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">Rooms & rates</p>
            <h1>Four rooms, all facing the weather.</h1>
            <p className="lead page-head__lead">
              One rate card for the year. Breakfast, hot water and heating are included; the
              window seat and the view come as standard.
            </p>
          </div>
          <div className="page-head__aside">
            <span>In the house</span>
            <strong className="num">{String(rooms.length || 4).padStart(2, '0')} rooms</strong>
            <span style={{ marginTop: '0.75rem' }}>Deposit</span>
            <strong className="num">25%</strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell">
          <form
            className="filters"
            onSubmit={(event) => {
              event.preventDefault();
              setReloadKey((key) => key + 1);
            }}
          >
            <div className="filters__grid">
              <Field label="Search" htmlFor="room-q">
                <input
                  id="room-q"
                  className="field__control"
                  type="search"
                  placeholder="Room name"
                  value={filters.q}
                  onChange={update('q')}
                />
              </Field>
              <Field label="Min rate" htmlFor="room-min">
                <input
                  id="room-min"
                  className="field__control"
                  type="number"
                  min="0"
                  step="500"
                  placeholder="Any"
                  value={filters.minPrice}
                  onChange={update('minPrice')}
                />
              </Field>
              <Field label="Max rate" htmlFor="room-max">
                <input
                  id="room-max"
                  className="field__control"
                  type="number"
                  min="0"
                  step="500"
                  placeholder="Any"
                  value={filters.maxPrice}
                  onChange={update('maxPrice')}
                />
              </Field>
              <Field label="Sleeps at least" htmlFor="room-capacity">
                <select id="room-capacity" className="field__control" value={filters.capacity} onChange={update('capacity')}>
                  <option value="">Any</option>
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </Field>
              <button type="submit" className="btn btn--pine">
                Apply filters
              </button>
            </div>
            <div className="filters__foot">
              <span>{loading ? 'Counting…' : `${rooms.length} room${rooms.length === 1 ? '' : 's'} found`}</span>
              <div className="cluster" style={{ gap: '1rem' }}>
                <label className="visually-hidden" htmlFor="room-sort-select">
                  Sort rooms
                </label>
                <select
                  id="room-sort-select"
                  className="field__control"
                  style={{ minHeight: 36, padding: '0.35rem 2.2rem 0.35rem 0.7rem', fontSize: '0.72rem' }}
                  value={filters.sort}
                  onChange={update('sort')}
                >
                  {SORTS.map((sort) => (
                    <option key={sort.value} value={sort.value}>
                      {sort.label}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn--quiet" onClick={clear}>
                  Clear
                </button>
              </div>
            </div>
          </form>

          {stay.checkIn && (
            <div className="notice" style={{ marginBottom: '1.5rem' }}>
              <Icon name="calendar" />
              <span>
                Dates carried from the front page: {stay.checkIn} to {stay.checkOut || '—'}
                {stay.guests ? `, ${stay.guests} guests` : ''}. They will follow you into the booking form.
              </span>
            </div>
          )}

          {offline && (
            <div className="notice" role="status" style={{ marginBottom: '1.5rem' }}>
              <Icon name="info" />
              <span>
                The live register is unavailable. Showing the rooms and photographs saved with the
                site; verify rates at the desk before booking.
              </span>
            </div>
          )}

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: '1.5rem' }}>
              <span>{error}</span>
              <button type="button" className="btn btn--quiet" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <LoadingBlock label="Walking the corridors" />
          ) : rooms.length === 0 ? (
            <EmptyState
              eyebrow="No rooms match"
              title="The filter is too tight."
              action={
                <button type="button" className="btn btn--ghost" onClick={clear}>
                  Clear the filters
                </button>
              }
            >
              Widen the rate or the number of guests and the register will open again.
            </EmptyState>
          ) : (
            <div className="room-grid">
              {rooms.map((room, index) => (
                <Reveal key={room._id} delay={index * 60}>
                  <article className="room-card media-hover">
                    <Link to={`/rooms/${room._id}`} aria-label={`View ${room.name}`} style={{ display: 'block' }}>
                      <ImagePlate
                        src={room.images?.[0]?.url}
                        alt={room.images?.[0]?.alt || room.name}
                        fallbackLabel={`${room.roomNumber ? `Room ${room.roomNumber} · ` : ''}${room.name}`}
                      />
                    </Link>
                    <div className="room-card__body">
                      <div className="room-card__top">
                        <h2 className="room-card__title">
                          <Link to={`/rooms/${room._id}`} className="text-link" style={{ textDecoration: 'none' }}>
                            {room.name}
                          </Link>
                        </h2>
                        <span className="room-card__number">
                          {room.roomNumber ? `No. ${room.roomNumber}` : `Sleeps ${room.capacity}`}
                        </span>
                      </div>
                      <p className="room-card__desc">{room.description}</p>
                      <div className="room-card__amenities">
                        {(room.amenities || []).slice(0, 4).map((amenity) => (
                          <span className="pill" key={amenity}>
                            {amenity}
                          </span>
                        ))}
                      </div>
                      <div className="room-card__footer">
                        <span className="room-card__price">
                          {formatMoney(room.price)}
                          <span>per night · breakfast included</span>
                        </span>
                        <div className="cluster" style={{ gap: '0.4rem' }}>
                          <Link to={`/rooms/${room._id}`} className="btn btn--ghost btn--sm">
                            The room
                          </Link>
                          <Link to={bookingQuery(room._id)} className="btn btn--pine btn--sm">
                            Reserve
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <div className="cta-band__inner">
            <div>
              <h2>Not sure which room suits?</h2>
              <p>
                Tell the desk how many of you there are and what you plan to do. They will put you
                in the right corner of the house.
              </p>
            </div>
            <div className="cta-band__actions">
              <Link to="/contact" className="btn btn--pine">
                Ask the front desk <Icon name="arrowRight" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
