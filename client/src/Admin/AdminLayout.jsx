import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiGrid, FiCalendar, FiHome, FiImage, FiMessageSquare, FiUsers, FiFileText, FiCoffee, FiLogOut } from 'react-icons/fi';

export default function AdminLayout() {
  const { user, logout } = useAuth();

  if (!user || !['owner', 'manager', 'receptionist'].includes(user.role)) {
    return <Navigate to="/login" />;
  }

  const isManager = ['owner', 'manager'].includes(user.role);
  const isOwner = user.role === 'owner';

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>Green Hilton</h2>
          <p>{user.name} • {user.role}</p>
        </div>

        <nav className="admin-nav">
          <NavLink to="/admin" end><FiGrid /> Dashboard</NavLink>
          <NavLink to="/admin/bookings"><FiCalendar /> Bookings</NavLink>
          <NavLink to="/admin/inquiries"><FiMessageSquare /> Inquiries</NavLink>
          {isManager && <NavLink to="/admin/rooms"><FiHome /> Rooms</NavLink>}
          {isManager && <NavLink to="/admin/flats"><FiHome /> Flats</NavLink>}
          {isManager && <NavLink to="/admin/hall"><FiHome /> Hall Config</NavLink>}
          {isManager && <NavLink to="/admin/menu"><FiCoffee /> Menu</NavLink>}
          {isManager && <NavLink to="/admin/gallery"><FiImage /> Gallery</NavLink>}
          {isManager && <NavLink to="/admin/content"><FiFileText /> Content</NavLink>}
          {isOwner && <NavLink to="/admin/users"><FiUsers /> Users</NavLink>}
        </nav>

        <div style={{ padding: '1rem 1.5rem', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <a onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--gray-400)', cursor: 'pointer', fontSize: '0.95rem' }}>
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
