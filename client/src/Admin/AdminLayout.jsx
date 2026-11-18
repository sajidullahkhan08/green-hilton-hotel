import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import API from '../api';
import { useAuth, ROLE_LABELS } from '../context/auth';
import { initials } from '../utils/format';
import Wordmark from '../components/brand/Wordmark';
import Icon from '../components/ui/Icon';

const NAV = [
  {
    section: 'Desk',
    items: [{ to: '/admin', end: true, label: 'Dashboard', title: 'Dashboard', icon: 'grid' }],
  },
  {
    section: 'Front desk',
    items: [
      {
        to: '/admin/bookings',
        label: 'Bookings',
        title: 'Bookings',
        icon: 'calendar',
        badge: 'pendingBookings',
      },
      {
        to: '/admin/inquiries',
        label: 'Inquiries',
        title: 'Inquiries',
        icon: 'mail',
        badge: 'newInquiries',
      },
    ],
  },
  {
    section: 'The house',
    items: [
      { to: '/admin/rooms', label: 'Rooms', title: 'Rooms', icon: 'bed' },
      { to: '/admin/hall', label: 'Wedding hall', title: 'Wedding hall', icon: 'hall' },
      { to: '/admin/menu', label: 'Kitchen menu', title: 'Kitchen menu', icon: 'utensils' },
    ],
  },
  {
    section: 'Media & site',
    items: [
      { to: '/admin/gallery', label: 'Gallery', title: 'Gallery', icon: 'image', manageOnly: true },
      { to: '/admin/hero-slides', label: 'Hero slides', title: 'Hero slides', icon: 'layers', manageOnly: true },
      { to: '/admin/content', label: 'Page content', title: 'Page content', icon: 'file', manageOnly: true },
    ],
  },
  {
    section: 'Office',
    items: [
      { to: '/admin/users', label: 'Accounts', title: 'Accounts', icon: 'users', manageOnly: true },
      { to: '/admin/profile', label: 'My profile', title: 'My profile', icon: 'user' },
    ],
  },
];

function isActive(item, pathname) {
  return item.end ? pathname === item.to : pathname.startsWith(item.to);
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [badges, setBadges] = useState({ pendingBookings: 0, newInquiries: 0 });

  const canManage = Boolean(user && ['owner', 'manager'].includes(user.role));

  useEffect(() => {
    let cancelled = false;

    const loadBadges = async () => {
      try {
        const { data } = await API.get('/admin/dashboard');
        if (cancelled) return;
        setBadges({
          pendingBookings: data.data.pendingBookings || 0,
          newInquiries: data.data.newInquiries || 0,
        });
      } catch {
        if (!cancelled) setBadges({ pendingBookings: 0, newInquiries: 0 });
      }
    };

    loadBadges();
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const activeTitle =
    NAV.flatMap((group) => group.items).find((item) => isActive(item, location.pathname))?.title ||
    'Staff desk';

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin">
      {open && (
        <button
          type="button"
          className="admin-overlay"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}

      <aside id="admin-sidebar" className={`admin-sidebar${open ? ' is-open' : ''}`}>
        <Link to="/admin" className="admin-sidebar__brand" onClick={() => setOpen(false)}>
          <Wordmark tone="dark" markClassName="admin-sidebar__brand-mark" />
        </Link>

        <nav className="admin-nav" aria-label="Staff sections">
          {NAV.map((group) => {
            const items = group.items.filter((item) => !item.manageOnly || canManage);
            if (!items.length) return null;

            return (
              <div className="admin-nav__section" key={group.section}>
                <p className="admin-nav__label">{group.section}</p>
                {items.map((item) => {
                  const count = item.badge ? badges[item.badge] : 0;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className="admin-nav__link"
                      onClick={() => setOpen(false)}
                    >
                      <Icon name={item.icon} />
                      <span>{item.label}</span>
                      {count > 0 && <span className="admin-nav__badge">{count}</span>}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="admin-sidebar__foot">
          <div className="admin-sidebar__user">
            <span className="avatar" style={{ width: 32, height: 32, fontSize: '0.62rem' }} aria-hidden="true">
              {initials(user?.name)}
            </span>
            <div>
              <span className="user-chip__name">{user?.name}</span>
              <span className="user-chip__role">{ROLE_LABELS[user?.role] || 'Staff'}</span>
            </div>
          </div>
          <button type="button" className="admin-sidebar__logout" onClick={handleLogout}>
            <Icon name="logout" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-btn admin-topbar__menu"
            aria-label="Open staff menu"
            aria-expanded={open}
            aria-controls="admin-sidebar"
            onClick={() => setOpen(true)}
          >
            <Icon name="menu" />
          </button>

          <div className="admin-topbar__titles">
            <span className="admin-topbar__crumb">Staff desk</span>
            <span className="admin-topbar__title">{activeTitle}</span>
          </div>

          <div className="admin-topbar__right">
            <Link to="/" className="admin-topbar__site">
              View site
            </Link>
            <span className="badge badge--role">{ROLE_LABELS[user?.role] || 'Staff'}</span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
