import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiGrid, FiCalendar, FiHome, FiImage,
  FiMessageSquare, FiUsers, FiFileText,
  FiCoffee, FiLogOut, FiSliders, FiUser,
} from 'react-icons/fi';

const STAFF_ROLES = ['owner', 'manager', 'receptionist'];

export default function AdminLayout() {
  const { user, logout } = useAuth();

  if (!user || !STAFF_ROLES.includes(user.role)) {
    return <Navigate to="/admin/login" replace />;
  }

  const isManager      = user.role === 'manager';
  const isReceptionist = user.role === 'receptionist';
  const canManage      = isManager || isReceptionist;

  const handleLogout = async () => {
    await logout();
    window.location.href = '/admin/login';
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>Green Hilton</h2>
          <p style={{ textTransform: 'capitalize' }}>{user.name} • {user.role}</p>
        </div>

        <nav className="admin-nav">
          {/* Dashboard — all staff */}
          <NavLink to="/admin" end><FiGrid /> Dashboard</NavLink>

          {/* Operational — Manager + Receptionist */}
          {canManage && <NavLink to="/admin/bookings"><FiCalendar /> Bookings</NavLink>}
          {canManage && <NavLink to="/admin/inquiries"><FiMessageSquare /> Inquiries</NavLink>}
          {canManage && <NavLink to="/admin/rooms"><FiHome /> Rooms</NavLink>}
          {canManage && <NavLink to="/admin/hall"><FiSliders /> Hall Config</NavLink>}
          {canManage && <NavLink to="/admin/menu"><FiCoffee /> Menu</NavLink>}

          {/* Manager-only */}
          {isManager && <NavLink to="/admin/gallery"><FiImage /> Gallery</NavLink>}
          {isManager && <NavLink to="/admin/hero-slides"><FiImage /> Hero Slides</NavLink>}
          {isManager && <NavLink to="/admin/content"><FiFileText /> Content</NavLink>}
          {isManager && <NavLink to="/admin/users"><FiUsers /> Users</NavLink>}
        </nav>

        <div style={{ padding: '1rem 1.5rem', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {/* My Profile */}
          <NavLink
            to="/admin/profile"
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--gray-400)', fontSize: '0.95rem', marginBottom: '0.75rem' }}
          >
            <FiUser /> My Profile
          </NavLink>

          {/* View Site */}
          <NavLink
            to="/"
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--gray-400)', fontSize: '0.95rem', marginBottom: '0.75rem' }}
          >
            <FiHome /> View Site
          </NavLink>

          {/* Logout */}
          <a
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--gray-400)', cursor: 'pointer', fontSize: '0.95rem' }}
          >
            <FiLogOut /> Logout
          </a>
        </div>
      </aside>

      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
}
