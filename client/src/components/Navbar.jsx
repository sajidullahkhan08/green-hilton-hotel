import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiChevronDown, FiLogOut, FiSun, FiMoon } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const isStaff = user && ['owner', 'manager', 'receptionist'].includes(user.role);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">Green Hilton Hotel</Link>

        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <FiX /> : <FiMenu />}
        </button>

        <div className={`navbar-links ${mobileOpen ? 'active' : ''}`}>
          <NavLink to="/" end onClick={() => setMobileOpen(false)}>Home</NavLink>
          <NavLink to="/gallery" onClick={() => setMobileOpen(false)}>Gallery</NavLink>
          <NavLink to="/contact" onClick={() => setMobileOpen(false)}>Contact</NavLink>
          <NavLink to="/about" onClick={() => setMobileOpen(false)}>About</NavLink>

          <div className="dropdown">
            <button
              className="dropdown-toggle"
              onClick={() => setServicesOpen(!servicesOpen)}
            >
              Services <FiChevronDown style={{ marginLeft: 4 }} />
            </button>
            {servicesOpen && (
              <div className="dropdown-menu">
                <Link to="/rooms" onClick={() => { setServicesOpen(false); setMobileOpen(false); }}>Rooms</Link>
                <Link to="/flats" onClick={() => { setServicesOpen(false); setMobileOpen(false); }}>Flats</Link>
                <Link to="/restaurant" onClick={() => { setServicesOpen(false); setMobileOpen(false); }}>Restaurant</Link>
                <Link to="/hall" onClick={() => { setServicesOpen(false); setMobileOpen(false); }}>Wedding Hall</Link>
              </div>
            )}
          </div>
        </div>

        <div className="navbar-right">
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>

          <Link to="/booking" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>
            Book Now
          </Link>

          <div className="dropdown" style={{ position: 'relative' }}>
            <button className="navbar-user-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <FiUser />
            </button>
            {userMenuOpen && (
              <div className="dropdown-menu" style={{ right: 0, left: 'auto', transform: 'none' }}>
                {user ? (
                  <>
                    <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{user.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user.role}</div>
                    </div>
                    <Link to="/profile" onClick={() => setUserMenuOpen(false)}>My Profile</Link>
                    {isStaff && <Link to="/admin" onClick={() => setUserMenuOpen(false)}>Admin Panel</Link>}
                    <a onClick={handleLogout} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiLogOut /> Logout
                    </a>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setUserMenuOpen(false)}>Login</Link>
                    <Link to="/register" onClick={() => setUserMenuOpen(false)}>Register</Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
