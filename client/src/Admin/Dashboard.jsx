import { useState, useEffect } from 'react';
import { FiCalendar, FiHome, FiUsers, FiMessageSquare, FiCheckCircle, FiClock } from 'react-icons/fi';
import API from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/admin/dashboard');
        setStats(data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) return <div className="spinner-overlay"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><FiCalendar /></div>
          <div className="stat-info">
            <h3>{stats?.totalBookings || 0}</h3>
            <p>Total Bookings</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#92400e' }}><FiClock /></div>
          <div className="stat-info">
            <h3>{stats?.pendingBookings || 0}</h3>
            <p>Pending Approval</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--primary-100)', color: 'var(--primary-700)' }}><FiCheckCircle /></div>
          <div className="stat-info">
            <h3>{stats?.confirmedBookings || 0}</h3>
            <p>Confirmed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FiHome /></div>
          <div className="stat-info">
            <h3>{stats?.totalRooms || 0}</h3>
            <p>Rooms</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FiHome /></div>
          <div className="stat-info">
            <h3>{stats?.totalFlats || 0}</h3>
            <p>Flats</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fce7f3', color: '#9d174d' }}><FiMessageSquare /></div>
          <div className="stat-info">
            <h3>{stats?.newInquiries || 0}</h3>
            <p>New Inquiries</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FiUsers /></div>
          <div className="stat-info">
            <h3>{stats?.totalGuests || 0}</h3>
            <p>Registered Guests</p>
          </div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Recent Bookings</h3>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Guest</th>
              <th>Room/Flat</th>
              <th>Check-in</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {stats?.recentBookings?.length > 0 ? stats.recentBookings.map(b => (
              <tr key={b._id}>
                <td>{b.guestName}</td>
                <td>{b.room?.name || '—'}</td>
                <td>{new Date(b.checkIn).toLocaleDateString()}</td>
                <td>
                  <span className={`badge ${b.status === 'Confirmed' ? 'badge-success' : b.status === 'Pending Confirmation' ? 'badge-warning' : 'badge-danger'}`}>
                    {b.status}
                  </span>
                </td>
                <td>{new Date(b.createdAt).toLocaleDateString()}</td>
              </tr>
            )) : (
              <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--gray-400)' }}>No bookings yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
