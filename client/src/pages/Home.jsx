import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiGrid, FiCoffee, FiHeart, FiCamera, FiStar, FiMapPin, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import API from '../api';

const services = [
  { icon: <FiHome />, title: 'Luxury Rooms', desc: 'Comfortable rooms with stunning mountain views and modern amenities.', link: '/rooms' },
  { icon: <FiGrid />, title: 'Furnished Flats', desc: 'Spacious flats with full kitchens for extended family stays.', link: '/flats' },
  { icon: <FiCoffee />, title: 'Restaurant', desc: 'Authentic Pashtun cuisine with fresh local ingredients.', link: '/restaurant' },
  { icon: <FiHeart />, title: 'Wedding Hall', desc: 'Grand hall for weddings and events with capacity for 500 guests.', link: '/hall' },
  { icon: <FiCamera />, title: 'Photo Gallery', desc: 'Explore the natural beauty and luxury of our property.', link: '/gallery' },
  { icon: <FiStar />, title: 'Premium Service', desc: '24/7 room service, concierge, and guided mountain treks.', link: '/about' },
  { icon: <FiMapPin />, title: 'Mountain Location', desc: 'Located at the peak of Shangla Top with panoramic vistas.', link: '/contact' },
];

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600';
const AUTO_PLAY_INTERVAL = 6000;

export default function Home() {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const { data } = await API.get('/hero-slides');
        if (data.data && data.data.length > 0) {
          setSlides(data.data);
        }
      } catch (err) {
        console.log('No hero slides configured, using fallback');
      }
    };
    fetchSlides();
  }, []);

  // Auto-play
  const nextSlide = useCallback(() => {
    if (slides.length > 1) {
      setCurrent(prev => (prev + 1) % slides.length);
    }
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(nextSlide, AUTO_PLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [nextSlide, slides.length]);

  const prevSlide = () => setCurrent(prev => (prev - 1 + slides.length) % slides.length);

  const heroImages = slides.length > 0 ? slides.map(s => s.imageUrl) : [FALLBACK_IMAGE];

  return (
    <div>
      {/* Hero Section with Carousel */}
      <section className="hero">
        <div className="hero-carousel">
          {heroImages.map((img, i) => (
            <div
              key={i}
              className={`hero-slide ${i === current ? 'hero-slide-active' : ''}`}
              style={{ backgroundImage: `url('${img}')` }}
            />
          ))}
        </div>

        <div className="hero-content">
          <h1>Welcome to Green Hilton Hotel</h1>
          <p>
            Experience the majestic beauty of Shangla Top, KPK, Pakistan.
            Where luxury meets nature in the heart of the mountains.
          </p>
          <div className="hero-actions">
            <Link to="/booking" className="btn btn-primary btn-lg">
              Book Your Stay
            </Link>
            <Link to="/rooms" className="btn btn-lg hero-explore-btn">
              Explore Rooms
            </Link>
          </div>
        </div>

        {/* Carousel Controls */}
        {slides.length > 1 && (
          <>
            <button className="hero-arrow hero-arrow-left" onClick={prevSlide} aria-label="Previous slide">
              <FiChevronLeft />
            </button>
            <button className="hero-arrow hero-arrow-right" onClick={nextSlide} aria-label="Next slide">
              <FiChevronRight />
            </button>
            <div className="hero-dots">
              {slides.map((_, i) => (
                <button
                  key={i}
                  className={`hero-dot ${i === current ? 'hero-dot-active' : ''}`}
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Services Section */}
      <section className="section home-services-section">
        <div className="container">
          <div className="section-title">
            <h2>Our <span className="gradient-text">Services</span></h2>
            <p>Everything you need for an unforgettable mountain retreat</p>
          </div>
          <div className="services-grid">
            {services.map((s, i) => (
              <Link to={s.link} key={i} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="service-card" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="service-icon">{s.icon}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="home-cta-section">
        <div className="container">
          <h2 style={{ color: 'white', fontSize: '2.5rem', marginBottom: '1rem' }}>
            Ready for a Mountain Getaway?
          </h2>
          <p style={{ fontSize: '1.15rem', marginBottom: '2rem', opacity: 0.95, maxWidth: 600, margin: '0 auto 2rem' }}>
            Book your stay at Green Hilton Hotel and wake up to the serene beauty
            of Shangla's mountains every morning.
          </p>
          <Link to="/booking" className="btn btn-lg" style={{ background: 'white', color: 'var(--primary-700)', fontWeight: 700 }}>
            Reserve Now — Pay 25% Deposit
          </Link>
        </div>
      </section>

      {/* Location hint */}
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="section-title">
            <h2>Find Us at <span className="gradient-text">Shangla Top</span></h2>
            <p>Accessible via Alpuri-Shangla Road, District Shangla, KPK, Pakistan</p>
          </div>
          <div className="location-card">
            <FiMapPin style={{ fontSize: '3rem', color: 'var(--primary-600)' }} />
            <h3>Green Hilton Hotel</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: 500 }}>
              Main Road, Shangla Top, District Shangla, Khyber Pakhtunkhwa, Pakistan
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              📞 03481093662 &nbsp;|&nbsp; ✉️ sajiidullahkhan0348@gmail.com
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
