import { Link } from 'react-router-dom';
import { FiPhone, FiMail, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3>Green Hilton Hotel</h3>
          <p>
            Experience the beauty of Shangla Top with world-class hospitality.
            Nestled in the mountains of KPK, Pakistan, we offer an unforgettable
            blend of nature and comfort.
          </p>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <Link to="/rooms">Rooms</Link>
          <Link to="/flats">Flats</Link>
          <Link to="/restaurant">Restaurant</Link>
          <Link to="/hall">Wedding Hall</Link>
          <Link to="/gallery">Gallery</Link>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/booking">Book Now</Link>
        </div>

        <div className="footer-col">
          <h4>Contact Info</h4>
          <p style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
            <FiMapPin style={{ flexShrink: 0, marginTop: 3 }} />
            Shangla Top, District Shangla, KPK, Pakistan
          </p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            <FiPhone />
            03481093662
          </p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
            <FiMail />
            info@greenhilton.com
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Green Hilton Hotel. All rights reserved.</p>
      </div>
    </footer>
  );
}
