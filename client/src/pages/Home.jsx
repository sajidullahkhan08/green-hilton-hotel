import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../api';
import usePageTitle from '../hooks/usePageTitle';
import {
  HERO_FALLBACK,
  ROOMS_FALLBACK,
  HALL_FALLBACK,
  MENU_FALLBACK,
  ABOUT_FALLBACK,
} from '../data/hotel';
import { addDaysInput, formatMoney, todayInput } from '../utils/format';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import Plaque from '../components/ui/Plaque';
import Reveal from '../components/ui/Reveal';
import SectionHead from '../components/ui/SectionHead';
import TopoField from '../components/ui/TopoField';

const CATEGORY_LABELS = {
  appetizers: 'To begin',
  'main-course': 'From the fire',
  bbq: 'Charcoal',
  rice: 'Rice',
  beverages: 'Tea & coolers',
  desserts: 'Sweet',
  'pakistani-specials': 'House specials',
};

export default function Home() {
  usePageTitle('Shangla Top');
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [hall, setHall] = useState(null);
  const [menu, setMenu] = useState([]);
  const [about, setAbout] = useState(null);
  const [slide, setSlide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [dates, setDates] = useState({
    checkIn: addDaysInput(7),
    checkOut: addDaysInput(9),
    guests: '2',
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [overviewRes, roomsRes, hallRes, menuRes, aboutRes, slidesRes] = await Promise.allSettled([
        API.get('/overview'),
        API.get('/rooms'),
        API.get('/hall'),
        API.get('/menu'),
        API.get('/content/about'),
        API.get('/hero-slides'),
      ]);

      if (cancelled) return;

      const failed = [overviewRes, roomsRes, hallRes, menuRes, aboutRes, slidesRes].some(
        (result) => result.status === 'rejected'
      );
      setOffline(failed);

      if (overviewRes.status === 'fulfilled') setOverview(overviewRes.value.data.data);
      if (roomsRes.status === 'fulfilled') setRooms(roomsRes.value.data.data || []);
      else setRooms(ROOMS_FALLBACK);
      if (hallRes.status === 'fulfilled') setHall(hallRes.value.data.data);
      else setHall(HALL_FALLBACK);
      if (menuRes.status === 'fulfilled') setMenu(menuRes.value.data.data || []);
      else setMenu(MENU_FALLBACK);
      if (aboutRes.status === 'fulfilled') setAbout(aboutRes.value.data.data?.content || null);
      else setAbout(ABOUT_FALLBACK);
      if (slidesRes.status === 'fulfilled') {
        const withImage = (slidesRes.value.data.data || []).find((item) => item.imageUrl);
        setSlide(withImage || HERO_FALLBACK);
      } else {
        setSlide(HERO_FALLBACK);
      }
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredRooms = useMemo(() => rooms.slice(0, 3), [rooms]);

  const featuredDishes = useMemo(() => {
    const signature = menu.filter((item) => item.isSignature);
    const rest = menu.filter((item) => !item.isSignature);
    return [...signature, ...rest].slice(0, 6);
  }, [menu]);

  const availability = (event) => {
    event.preventDefault();
    if (!dates.checkIn || !dates.checkOut) {
      toast.error('Choose an arrival and a departure');
      return;
    }
    if (new Date(dates.checkOut) <= new Date(dates.checkIn)) {
      toast.error('Departure must be after arrival');
      return;
    }
    const params = new URLSearchParams(dates);
    navigate(`/booking?${params.toString()}`);
  };

  const heroTitle = slide?.title;
  const heroImage = slide?.imageUrl || HERO_FALLBACK.imageUrl;
  const heroImageAlt = slide?.caption || HERO_FALLBACK.caption;
  const facts = [
    { value: overview?.rooms != null ? String(overview.rooms).padStart(2, '0') : '04', label: 'Rooms in the house' },
    { value: overview?.lowestRoomRate ? formatMoney(overview.lowestRoomRate) : 'PKR 11,500', label: 'Lowest room, per night' },
    { value: overview?.hall?.capacity || '500', label: 'Guests in The Ridge Hall' },
    { value: '6,500 ft', label: 'Above the sea' },
  ];

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="topofield hero__topo" aria-hidden="true">
          <TopoField />
        </div>
        <div className="hero__media">
          <img src={heroImage} alt={heroImageAlt} fetchPriority="high" />
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        <span className="hero__vertical" aria-hidden="true">
          Field guide · Shangla Top · No. 01
        </span>

        <div className="shell">
          <div className="hero__inner">
            <div className="hero__copy">
              <p className="eyebrow hero__eyebrow">{slide?.eyebrow || 'Shangla Top · Khyber Pakhtunkhwa'}</p>
              <h1 className="hero__title" id="hero-title">
                {heroTitle || (
                  <>
                    A hilltop house <em>between two valleys.</em>
                  </>
                )}
              </h1>
              <p className="hero__lead">
                {slide?.subtitle ||
                  'At the entrance to Shangla, on top of the hill beside the main road. The Swat valley opens on one side; the Shangla hills rise on the other.'}
              </p>
              <div className="hero__actions">
                <Link to="/booking" className="btn btn--signal btn--lg">
                  Book a stay <Icon name="arrowRight" />
                </Link>
                <Link to="/rooms" className="btn btn--on-dark btn--lg">
                  See the rooms
                </Link>
              </div>
            </div>

            <div className="hero__side">
              <Plaque tone="dark" />
              <p>
                From the terrace: the Swat valley on one side, the Shangla ridgeline on the other.
                Breakfast arrives with the light.
              </p>
            </div>
          </div>

          <div className="hero__availability">
            <div className="availability">
              <div className="availability__head">
                <span className="availability__title">Check the house</span>
                <span className="availability__note">Rates include breakfast · 25% deposit</span>
              </div>
              <form className="availability__form" onSubmit={availability}>
                <Field label="Arrive" htmlFor="home-checkin">
                  <input
                    id="home-checkin"
                    className="field__control"
                    type="date"
                    min={todayInput()}
                    value={dates.checkIn}
                    onChange={(event) => {
                      const checkIn = event.target.value;
                      setDates((current) => ({
                        ...current,
                        checkIn,
                        checkOut: current.checkOut <= checkIn ? addDaysInput(1) : current.checkOut,
                      }));
                    }}
                  />
                </Field>
                <Field label="Depart" htmlFor="home-checkout">
                  <input
                    id="home-checkout"
                    className="field__control"
                    type="date"
                    min={dates.checkIn || todayInput()}
                    value={dates.checkOut}
                    onChange={(event) => setDates((current) => ({ ...current, checkOut: event.target.value }))}
                  />
                </Field>
                <Field label="Guests" htmlFor="home-guests">
                  <select
                    id="home-guests"
                    className="field__control"
                    value={dates.guests}
                    onChange={(event) => setDates((current) => ({ ...current, guests: event.target.value }))}
                  >
                    {[1, 2, 3, 4, 5, 6].map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? 'guest' : 'guests'}
                      </option>
                    ))}
                  </select>
                </Field>
                <button type="submit" className="btn btn--pine">
                  Check dates <Icon name="arrowRight" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="section--tight" aria-label="The house in numbers">
        <div className="shell">
          <div className="facts">
            {facts.map((fact) => (
              <div className="fact" key={fact.label}>
                <span className="fact__value num">{fact.value}</span>
                <span className="fact__label">{fact.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section home-intro">
        <div className="shell">
          <Reveal className="intro">
            <div className="intro__aside">
              <p className="eyebrow">{about?.eyebrow || ABOUT_FALLBACK.eyebrow}</p>
              <h2 className="display-2">{about?.title || ABOUT_FALLBACK.title}</h2>
              <p>
                At the top of the hill, beside the main road into Shangla. One terrace, two
                valleys, and a house that opens early.
              </p>
              <div style={{ marginTop: '1.5rem' }}>
                <Link to="/about" className="link-arrow">
                  Read the field notes <Icon name="arrowRight" />
                </Link>
              </div>
            </div>
            <div className="intro__body">
              {(about?.paragraphs?.length ? about.paragraphs : ABOUT_FALLBACK.paragraphs).map(
                (paragraph) => (
                  <p className="lead" key={paragraph.slice(0, 32)}>
                    {paragraph}
                  </p>
                )
              )}
              <Plaque className="plaque--signal" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--flush-top" aria-labelledby="rooms-title">
        <div className="shell">
          <SectionHead
            eyebrow="Rooms & rates"
            title="Four ways to sleep up here."
            titleId="rooms-title"
            lead="Every room faces a valley — Swat on the west, the Shangla hills on the east. All rates include breakfast, hot water and a fire when the cold comes in."
            aside={
              <Link to="/rooms" className="link-arrow">
                All rooms <Icon name="arrowRight" />
              </Link>
            }
          />
          {loading ? (
            <div className="loading-block">Reading the register…</div>
          ) : (
            <>
              {offline && (
                <p className="ink-muted" role="status" style={{ marginBottom: '1rem' }}>
                  The live register is unavailable. Showing the house record and photographs
                  saved with the site.
                </p>
              )}
              <div className="ledger">
              <div className="ledger__head" aria-hidden="true">
                <span>No.</span>
                <span>Plate</span>
                <span>Room</span>
                <span>Sleeps</span>
                <span>Rate / night</span>
                <span />
              </div>
              {featuredRooms.map((room, index) => (
                <Link to={`/rooms/${room._id}`} className="ledger__row" key={room._id}>
                  <span className="ledger__index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="ledger__media">
                    {room.images?.[0]?.url ? (
                      <img src={room.images[0].url} alt={room.images[0].alt || room.name} loading="lazy" />
                    ) : (
                      <TopoField />
                    )}
                  </span>
                  <span>
                    <span className="ledger__name">
                      {room.name}
                      {room.roomNumber && <span className="ledger__number">Room {room.roomNumber}</span>}
                    </span>
                    <span className="ledger__desc">{room.description}</span>
                  </span>
                  <span className="ledger__capacity">
                    <Icon name="users" size={13} /> {room.capacity} guests
                  </span>
                  <span className="ledger__price">
                    {formatMoney(room.price)}
                    <span>per night</span>
                  </span>
                  <span className="ledger__arrow" aria-hidden="true">
                    <Icon name="arrowRight" />
                  </span>
                </Link>
              ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="section hall-band" aria-labelledby="hall-title">
        <div className="topofield hall-band__topo" aria-hidden="true">
          <TopoField seedShift={1.4} />
        </div>
        <div className="shell hall-band__grid">
          <Reveal className="hall-band__copy">
            <p className="eyebrow">The hall</p>
            <h2 id="hall-title">The Ridge Hall, open to the valley.</h2>
            <p>
              {hall?.description ||
                HALL_FALLBACK.description}
            </p>
            <div className="hall-band__figure">
              <span className="hall-band__big num">{hall?.capacity || 500}</span>
              <span className="hall-band__big-label">Guests at dinner · one event per day</span>
            </div>
            <div className="hall-band__actions">
              <Link to="/hall" className="btn btn--signal">
                See the hall <Icon name="arrowRight" />
              </Link>
              <Link to="/contact?type=hall" className="btn btn--on-dark">
                Ask about a date
              </Link>
            </div>
          </Reveal>
          <Reveal className="hall-band__media" delay={120}>
            <ImagePlate
              src={hall?.images?.[0]?.url}
              alt={hall?.name || 'The Ridge Hall'}
              ratio="tall"
              fallbackLabel="The Ridge Hall · field plate"
            />
            <div className="hall-band__details">
              {hall?.price ? `${formatMoney(hall.price)} per event` : 'Rates on enquiry'}
              <br />
              {hall?.amenities?.slice(0, 3).join(' · ') || HALL_FALLBACK.amenities.slice(0, 3).join(' · ')}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="kitchen-title">
        <div className="shell">
          <SectionHead
            eyebrow="The kitchen"
            title="Cooked from the valley."
            titleId="kitchen-title"
            lead="Lamb from the hills, lentils and greens from Shangla farms, tea with cardamom. The menu changes when the season does."
            aside={
              <Link to="/restaurant" className="link-arrow">
                Full menu <Icon name="arrowRight" />
              </Link>
            }
          />
          <Reveal className="menu-board">
            {featuredDishes.map((dish) => (
              <div className="dish" key={dish._id || dish.name}>
                <span className="dish__name">
                  {dish.name}
                  {dish.isSignature && <span className="dish__flag">House</span>}
                </span>
                <span className="dish__price">{formatMoney(dish.price)}</span>
                <span className="dish__desc">
                  {dish.description}
                  {dish.category ? ` · ${CATEGORY_LABELS[dish.category] || dish.category}` : ''}
                </span>
              </div>
            ))}
            {!featuredDishes.length && (
              <p className="ink-muted">
                The kitchen is writing this season&apos;s menu. Call the desk for what is cooking today.
              </p>
            )}
          </Reveal>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="principles-title">
        <div className="shell">
          <SectionHead
            eyebrow="How we keep it"
            title="Three rules, kept quietly."
            titleId="principles-title"
          />
          <div className="principles">
            {(about?.principles || ABOUT_FALLBACK.principles).map((principle) => (
              <Reveal className="principle" key={principle.title}>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <Reveal className="cta-band__inner">
            <div>
              <h2>Come up to the top of the road.</h2>
              <p>
                Tell us when you are coming and how many of you there are. We verify the deposit by
                hand and confirm by email — no card details on this site, no automated capture.
              </p>
            </div>
            <div className="cta-band__actions">
              <Link to="/booking" className="btn btn--pine">
                Reserve a room <Icon name="arrowRight" />
              </Link>
              <a href="tel:03481093662" className="btn btn--ghost">
                <Icon name="phone" /> Call the desk
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
