import { Link } from 'react-router-dom';
import Wordmark from '../brand/Wordmark';
import Icon from '../ui/Icon';
import Plaque from '../ui/Plaque';
import TopoField from '../ui/TopoField';

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="topofield site-footer__topo" aria-hidden="true">
        <TopoField />
      </div>

      <div className="shell">
        <div className="site-footer__statement">
          <div>
            <p className="eyebrow">Shangla Top · 6,500 ft</p>
            <h2>Two valleys. One terrace.</h2>
          </div>
          <div className="site-footer__statement-aside">
            <p>
              The main road climbs into Shangla and the house sits at the top of the hill beside
              it: the Swat valley on one side, the Shangla hills on the other.
            </p>
            <Link to="/booking" className="btn btn--signal">
              Reserve a room <Icon name="arrowRight" />
            </Link>
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__col site-footer__brand">
            <Link to="/" aria-label="Green Hilton Hotel, home" style={{ textDecoration: 'none' }}>
              <Wordmark tone="dark" />
            </Link>
            <p>
              A hilltop house at the entrance to Shangla, beside the main road and run by families
              from the district. Rooms, a hall and a kitchen that cooks what the season gives.
            </p>
            <Plaque tone="dark" />
          </div>

          <div className="site-footer__col">
            <p className="site-footer__col-title">The house</p>
            <ul className="site-footer__links">
              <li><Link to="/rooms">Rooms &amp; rates</Link></li>
              <li><Link to="/hall">The Ridge Hall</Link></li>
              <li><Link to="/restaurant">The kitchen</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <p className="site-footer__col-title">Practical</p>
            <ul className="site-footer__links">
              <li><Link to="/booking">Book a stay</Link></li>
              <li><Link to="/track">Track a booking</Link></li>
              <li><Link to="/contact">Contact the desk</Link></li>
              <li><Link to="/about">About the house</Link></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <p className="site-footer__col-title">Front desk</p>
            <div className="site-footer__contact">
              <a href="tel:03481093662">
                <Icon name="phone" size={13} /> 0348 109 3662
              </a>
              <a href="mailto:reservations@greenhilton.pk">
                <Icon name="mail" size={13} /> reservations@greenhilton.pk
              </a>
              <span>
                <Icon name="pin" size={13} /> Shangla Top, beside the main road
              </span>
              <span>
                <Icon name="clock" size={13} /> Reception open 24 hours
              </span>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {YEAR} Green Hilton Hotel · Shangla Top</span>
          <span>Deposits verified by hand · One rate card · No surprise charges</span>
        </div>
      </div>
    </footer>
  );
}
