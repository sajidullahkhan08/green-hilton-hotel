import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FiChevronLeft, FiChevronRight, FiArrowRight, FiMapPin,
  FiUsers, FiStar, FiWifi, FiPhone, FiMail, FiChevronDown,
  FiCamera, FiHeart, FiCoffee, FiSunrise,
} from 'react-icons/fi';
import API from '../api';

const FALLBACK_HERO = [
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1800&q=85',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1800&q=85',
  'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=1800&q=85',
];

const AUTO_PLAY = 7000;

const STATS = [
  { value: '500+', label: 'Happy Guests', icon: <FiUsers /> },
  { value: '4.9', label: 'Star Rating', icon: <FiStar /> },
  { value: '6500ft', label: 'Altitude', icon: <FiSunrise /> },
  { value: '24/7', label: 'Concierge', icon: <FiPhone /> },
];

const GALLERY_FALLBACK = [
  { url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80', label: 'Wedding Hall' },
  { url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80', label: 'Mountain Views' },
  { url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80', label: 'Restaurant' },
  { url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80', label: 'Rooms' },
  { url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80', label: 'Nature & Trails' },
  { url: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80', label: 'Shangla Forests' },
];

// Animated counter hook
function useCounter(target, duration = 2000, started = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started) return;
    const isNum = !isNaN(parseFloat(target));
    if (!isNum) { setCount(target); return; }
    const end = parseFloat(target);
    const step = end / (duration / 16);
    let cur = 0;
    const timer = setInterval(() => {
      cur += step;
      if (cur >= end) { setCount(target); clearInterval(timer); }
      else setCount(target.includes('.') ? cur.toFixed(1) : Math.floor(cur).toString());
    }, 16);
    return () => clearInterval(timer);
  }, [started]);
  return count;
}

function StatCard({ stat, started }) {
  const value = useCounter(stat.value, 2000, started);
  return (
    <div className="hl-stat-card">
      <div className="hl-stat-icon">{stat.icon}</div>
      <div className="hl-stat-value">{started ? value : '0'}</div>
      <div className="hl-stat-label">{stat.label}</div>
    </div>
  );
}

export default function Home() {
  const [heroSlides, setHeroSlides] = useState([]);
  const [current, setCurrent]       = useState(0);
  const [rooms, setRooms]           = useState([]);
  const [gallery, setGallery]       = useState(GALLERY_FALLBACK);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef(null);

  /* ── Fetch data ── */
  useEffect(() => {
    const load = async () => {
      try {
        const [heroRes, roomsRes, galleryRes] = await Promise.allSettled([
          API.get('/hero-slides'),
          API.get('/rooms'),
          API.get('/gallery'),
        ]);
        if (heroRes.status === 'fulfilled' && heroRes.value.data.data?.length > 0) {
          setHeroSlides(heroRes.value.data.data);
        }
        if (roomsRes.status === 'fulfilled') {
          setRooms(roomsRes.value.data.data?.slice(0, 3) || []);
        }
        if (galleryRes.status === 'fulfilled' && galleryRes.value.data.data?.length > 0) {
          const imgs = galleryRes.value.data.data.slice(0, 6).map(g => ({ url: g.imageUrl, label: g.caption || '' }));
          if (imgs.length >= 3) setGallery(imgs);
        }
      } catch {}
    };
    load();
  }, []);

  /* ── Hero auto-play ── */
  const heroImages = heroSlides.length > 0 ? heroSlides.map(s => s.imageUrl) : FALLBACK_HERO;
  const nextSlide  = useCallback(() => setCurrent(p => (p + 1) % heroImages.length), [heroImages.length]);
  const prevSlide  = () => setCurrent(p => (p - 1 + heroImages.length) % heroImages.length);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const t = setInterval(nextSlide, AUTO_PLAY);
    return () => clearInterval(t);
  }, [nextSlide, heroImages.length]);

  /* ── Stats IntersectionObserver ── */
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setStatsVisible(true); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const scrollDown = () => {
    document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="hl-home">

      {/* ════════════════════════════════════════
          HERO — Full viewport, cinematic
          ════════════════════════════════════════ */}
      <section className="hl-hero">
        {/* Background slides */}
        <div className="hl-hero-slides">
          {heroImages.map((img, i) => (
            <div
              key={i}
              className={`hl-hero-slide${i === current ? ' active' : ''}`}
              style={{ backgroundImage: `url('${img}')` }}
            />
          ))}
        </div>

        {/* Multi-layer overlay: dark bottom, green tint */}
        <div className="hl-hero-overlay" />

        {/* Content */}
        <div className="hl-hero-body">
          <div className="hl-hero-tag">
            <FiMapPin size={13} />
            Shangla Top, KPK, Pakistan · 6,500 ft
          </div>
          <h1 className="hl-hero-title">
            Where the Mountains<br />
            <span className="hl-hero-accent">Meet Luxury</span>
          </h1>
          <p className="hl-hero-sub">
            Nestled at the peak of Shangla Top — breathe pine-scented air,
            wake to mist-draped valleys, and experience Pashtun hospitality
            like never before.
          </p>
          <div className="hl-hero-actions">
            <Link to="/booking" className="hl-btn-primary">
              Book Your Escape
              <FiArrowRight size={16} />
            </Link>
            <Link to="/rooms" className="hl-btn-ghost">
              View Rooms
            </Link>
          </div>
        </div>

        {/* Slide controls */}
        {heroImages.length > 1 && (
          <>
            <button className="hl-hero-arrow left" onClick={prevSlide} aria-label="Previous"><FiChevronLeft /></button>
            <button className="hl-hero-arrow right" onClick={nextSlide} aria-label="Next"><FiChevronRight /></button>
            <div className="hl-hero-dots">
              {heroImages.map((_, i) => (
                <button key={i} className={`hl-hero-dot${i === current ? ' active' : ''}`} onClick={() => setCurrent(i)} />
              ))}
            </div>
          </>
        )}

        {/* Scroll indicator */}
        <button className="hl-scroll-hint" onClick={scrollDown} aria-label="Scroll down">
          <FiChevronDown size={22} />
        </button>
      </section>

      {/* ════════════════════════════════════════
          STATS BAR
          ════════════════════════════════════════ */}
      <div className="hl-stats-bar" ref={statsRef}>
        <div className="hl-container">
          <div className="hl-stats-grid">
            {STATS.map((s, i) => (
              <StatCard key={i} stat={s} started={statsVisible} />
            ))}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          NATURE / EXPERIENCE STRIP
          ════════════════════════════════════════ */}
      <section id="overview" className="hl-nature-section">
        <div className="hl-container">
          <div className="hl-nature-grid">
            <div className="hl-nature-text">
              <span className="hl-eyebrow">The Green Hilton Experience</span>
              <h2>More Than a Hotel —<br />A Mountain Sanctuary</h2>
              <p>
                Perched 6,500 feet above sea level, Green Hilton Hotel sits
                amid ancient pine forests and cascading mists of Shangla Top.
                Every morning greets you with panoramic Himalayan views;
                every evening wraps you in the warmth of traditional Pashtun culture.
              </p>
              <ul className="hl-nature-list">
                {[
                  'Panoramic Himalayan skyline from every room',
                  'Guided treks through pine & cedar forests',
                  'Authentic Peshawari cuisine — farm to table',
                  'Stargazing at 6,500 ft — no light pollution',
                  '100% clean mountain spring water',
                ].map((item, i) => (
                  <li key={i} className="hl-nature-item">
                    <span className="hl-check" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/about" className="hl-link-arrow">
                Our Story <FiArrowRight size={14} />
              </Link>
            </div>
            <div className="hl-nature-mosaic">
              <div className="hl-mosaic-tall" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=700&q=80')` }} />
              <div className="hl-mosaic-short" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80')` }} />
              <div className="hl-mosaic-short" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1501854140801-50d01698950b?w=700&q=80')` }} />
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          ROOMS PREVIEW
          ════════════════════════════════════════ */}
      <section className="hl-rooms-section">
        <div className="hl-container">
          <div className="hl-section-head">
            <div>
              <span className="hl-eyebrow">Accommodation</span>
              <h2>Rooms with a <span className="hl-gradient-text">View</span></h2>
            </div>
            <Link to="/rooms" className="hl-link-arrow">
              All Rooms <FiArrowRight size={14} />
            </Link>
          </div>

          {rooms.length > 0 ? (
            <div className="hl-rooms-grid">
              {rooms.map((room, i) => (
                <Link to={`/rooms/${room._id}`} key={room._id} className="hl-room-card" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="hl-room-img-wrap">
                    <img
                      src={room.images?.[0]?.url || `https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=700&q=80`}
                      alt={room.name}
                      className="hl-room-img"
                    />
                    <div className="hl-room-price-badge">
                      PKR {room.price?.toLocaleString()}<span>/night</span>
                    </div>
                  </div>
                  <div className="hl-room-body">
                    <div className="hl-room-meta">
                      <span><FiUsers size={13} /> {room.capacity} guests</span>
                      {room.roomNumber && <span>Room {room.roomNumber}</span>}
                    </div>
                    <h3 className="hl-room-name">{room.name}</h3>
                    <p className="hl-room-desc">{room.description?.slice(0, 90)}…</p>
                    <div className="hl-room-amenities">
                      {room.amenities?.slice(0, 4).map((a, j) => (
                        <span key={j} className="hl-amenity-tag"><FiWifi size={11} /> {a}</span>
                      ))}
                    </div>
                    <div className="hl-room-cta">
                      View Details <FiArrowRight size={13} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            /* Fallback cards if API returns empty */
            <div className="hl-rooms-grid">
              {[
                { name: 'Deluxe Mountain View Room', price: 8000, cap: 2, img: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=700', desc: 'Panoramic mountain views, king bed, private balcony.', amenities: ['WiFi', 'AC', 'TV', 'Balcony'] },
                { name: 'Family Suite', price: 15000, cap: 6, img: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=700', desc: 'Two bedrooms, living room, kitchen — perfect for families.', amenities: ['WiFi', 'Kitchen', 'AC', 'Mountain View'] },
                { name: 'Economy Single Room', price: 3000, cap: 1, img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=700', desc: 'Cozy and comfortable for the solo mountain explorer.', amenities: ['WiFi', 'Breakfast', 'Hot Water'] },
              ].map((r, i) => (
                <Link to="/rooms" key={i} className="hl-room-card" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="hl-room-img-wrap">
                    <img src={r.img} alt={r.name} className="hl-room-img" />
                    <div className="hl-room-price-badge">PKR {r.price.toLocaleString()}<span>/night</span></div>
                  </div>
                  <div className="hl-room-body">
                    <div className="hl-room-meta"><span><FiUsers size={13} /> {r.cap} guests</span></div>
                    <h3 className="hl-room-name">{r.name}</h3>
                    <p className="hl-room-desc">{r.desc}</p>
                    <div className="hl-room-amenities">
                      {r.amenities.map((a, j) => <span key={j} className="hl-amenity-tag">{a}</span>)}
                    </div>
                    <div className="hl-room-cta">View Details <FiArrowRight size={13} /></div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════
          FULL-BLEED MOUNTAIN QUOTE BANNER
          ════════════════════════════════════════ */}
      <section className="hl-quote-banner">
        <div className="hl-quote-overlay" />
        <div className="hl-container hl-quote-body">
          <blockquote className="hl-quote-text">
            "The mountains are calling — and Green Hilton answers with open arms,
            warm hospitality, and views that stop time."
          </blockquote>
          <p className="hl-quote-attr">Shangla Top, 6,500 ft · KPK, Pakistan</p>
        </div>
      </section>

      {/* ════════════════════════════════════════
          SERVICES — 3 pillars
          ════════════════════════════════════════ */}
      <section className="hl-services-section">
        <div className="hl-container">
          <div className="hl-section-head centered">
            <span className="hl-eyebrow">What We Offer</span>
            <h2>Everything You Need<br /><span className="hl-gradient-text">Under One Roof</span></h2>
          </div>
          <div className="hl-pillars">
            {[
              {
                img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
                icon: <FiCoffee size={22} />,
                title: 'Pashtun Restaurant',
                desc: 'Savour authentic Chapli Kebabs, Karahi, and slow-cooked Pulao prepared with highland spices and mountain spring water. Dining as it was meant to be.',
                link: '/restaurant',
                cta: 'View Menu',
              },
              {
                img: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80',
                icon: <FiHeart size={22} />,
                title: 'Grand Wedding Hall',
                desc: 'Host up to 500 guests in our majestic hall with a backdrop of Shangla\'s peaks. Professional lighting, sound, catering — your perfect wedding moment.',
                link: '/hall',
                cta: 'Hall Details',
              },
              {
                img: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
                icon: <FiSunrise size={22} />,
                title: 'Mountain Experiences',
                desc: 'Guided pine-forest treks, sunset viewpoints, nature photography trails, and cultural village visits. The mountains are yours to explore.',
                link: '/about',
                cta: 'Learn More',
              },
            ].map((p, i) => (
              <div key={i} className="hl-pillar-card">
                <div className="hl-pillar-img-wrap">
                  <img src={p.img} alt={p.title} />
                  <div className="hl-pillar-icon-badge">{p.icon}</div>
                </div>
                <div className="hl-pillar-body">
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <Link to={p.link} className="hl-link-arrow">
                    {p.cta} <FiArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          GALLERY MOSAIC
          ════════════════════════════════════════ */}
      <section className="hl-gallery-section">
        <div className="hl-container">
          <div className="hl-section-head">
            <div>
              <span className="hl-eyebrow">Gallery</span>
              <h2>Through the <span className="hl-gradient-text">Lens</span></h2>
            </div>
            <Link to="/gallery" className="hl-link-arrow">
              Full Gallery <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="hl-gallery-mosaic">
            {gallery.slice(0, 6).map((img, i) => (
              <div
                key={i}
                className={`hl-gallery-item hl-gallery-item-${i}`}
              >
                <img src={img.url} alt={img.label || `gallery-${i}`} />
                {img.label && <div className="hl-gallery-label">{img.label}</div>}
                <div className="hl-gallery-hover"><FiCamera size={28} /></div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/gallery" className="hl-btn-outline">
              <FiCamera size={15} /> Explore Full Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          BOOKING CTA — Full bleed
          ════════════════════════════════════════ */}
      <section className="hl-cta-section">
        <div className="hl-cta-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=1800&q=80')` }} />
        <div className="hl-cta-overlay" />
        <div className="hl-container hl-cta-body">
          <span className="hl-eyebrow hl-eyebrow-light">Limited Rooms Available</span>
          <h2 className="hl-cta-title">Ready for a Mountain Escape?</h2>
          <p className="hl-cta-sub">
            No account needed. Just tell us your dates and we'll handle the rest.
            Secure your stay with just a 25% deposit.
          </p>
          <div className="hl-cta-actions">
            <Link to="/booking" className="hl-btn-white">
              Reserve Your Room <FiArrowRight size={16} />
            </Link>
            <a href="tel:03481093662" className="hl-btn-ghost-white">
              <FiPhone size={15} /> Call Us: 03481093662
            </a>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          LOCATION & CONTACT STRIP
          ════════════════════════════════════════ */}
      <section className="hl-contact-strip">
        <div className="hl-container">
          <div className="hl-contact-grid">
            <div className="hl-contact-card">
              <div className="hl-contact-icon"><FiMapPin /></div>
              <h4>Find Us</h4>
              <p>Main Road, Shangla Top,<br />District Shangla, KPK, Pakistan</p>
              <p className="hl-contact-note">Via Alpuri–Shangla Road</p>
            </div>
            <div className="hl-contact-card">
              <div className="hl-contact-icon"><FiPhone /></div>
              <h4>Call / WhatsApp</h4>
              <a href="tel:03481093662">03481093662</a>
              <p className="hl-contact-note">Open 24 hours, 7 days</p>
            </div>
            <div className="hl-contact-card">
              <div className="hl-contact-icon"><FiMail /></div>
              <h4>Email</h4>
              <a href="mailto:sajiidullahkhan0348@gmail.com">sajiidullahkhan0348@gmail.com</a>
              <p className="hl-contact-note">We reply within a few hours</p>
            </div>
            <div className="hl-contact-card hl-contact-card-cta">
              <FiHeart size={32} style={{ color: 'var(--accent-pink)', marginBottom: '0.75rem' }} />
              <h4>Plan Your Trip</h4>
              <p>Have questions? Send us an inquiry and our team will get back to you.</p>
              <Link to="/contact" className="hl-btn-primary" style={{ marginTop: '1rem', fontSize: '0.9rem', padding: '0.65rem 1.5rem' }}>
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
