import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/auth';
import { initials } from '../../utils/format';
import Wordmark from '../brand/Wordmark';
import Icon from '../ui/Icon';
import Plaque from '../ui/Plaque';

const NAV = [
  { to: '/', label: 'The house', end: true },
  { to: '/rooms', label: 'Rooms' },
  { to: '/hall', label: 'The hall' },
  { to: '/restaurant', label: 'Kitchen' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const accountHref = user ? (user.role === 'guest' ? '/profile' : '/admin') : '/login';
  const accountLabel = user
    ? user.role === 'guest'
      ? 'My bookings'
      : 'Staff desk'
    : 'Sign in';

  return (
    <>
      <header className="site-header">
        <div className="shell site-header__bar">
          <Link to="/" className="wordmark" aria-label="Green Hilton Hotel, home">
            <Wordmark />
          </Link>

          <nav className="site-nav" aria-label="Primary">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className="site-nav__link">
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-header__actions">
            <Link to={accountHref} className="header-account__link">
              {user ? (
                <>
                  <span className="avatar" style={{ width: 26, height: 26, fontSize: '0.55rem' }} aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span className="header-account">{accountLabel}</span>
                </>
              ) : (
                <>
                  <Icon name="user" />
                  <span>{accountLabel}</span>
                </>
              )}
            </Link>
            <Link to="/booking" className="btn btn--signal btn--sm">
              Book a stay
            </Link>
            <button
              type="button"
              className="icon-btn nav-toggle"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <div
        id="site-menu"
        className={`nav-panel${open ? ' is-open' : ''}`}
        aria-hidden={!open}
      >
        <div className="shell nav-panel__bar">
          <Link to="/" className="wordmark" aria-label="Green Hilton Hotel, home" tabIndex={open ? 0 : -1}>
            <Wordmark tone="dark" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn icon-btn--on-dark"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            tabIndex={open ? 0 : -1}
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="shell nav-panel__body" aria-label="Mobile">
          {NAV.map((item, index) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-panel__link"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              <span className="nav-panel__index">{String(index + 1).padStart(2, '0')}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="shell nav-panel__foot">
          <Plaque tone="dark" />
          <div className="nav-panel__actions">
            <Link
              to={accountHref}
              className="btn btn--on-dark"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              {accountLabel}
            </Link>
            <Link
              to="/booking"
              className="btn btn--signal"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              Book a stay
            </Link>
            {user && (
              <button
                type="button"
                className="btn btn--on-dark"
                tabIndex={open ? 0 : -1}
                onClick={async () => {
                  await logout();
                  setOpen(false);
                }}
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
