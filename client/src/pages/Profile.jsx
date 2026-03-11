import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import { FiUser } from 'react-icons/fi';

export default function Profile() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await API.get('/bookings/my');
        setBookings(data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await API.put(`/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      setBookings(bookings.map(b => b._id === id ? { ...b, status: 'Cancelled' } : b));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const statusBadge = (status) => {
    const map = {
      'Pending Confirmation': 'badge-warning',
      'Confirmed': 'badge-success',
      'Rejected': 'badge-danger',
      'Cancelled': 'badge-danger',
      'Completed': 'badge-info',
    };
    return <span className={`badge ${map[status] || 'badge-info'}`}>{status}</span>;
  };

  return (
    <div className="profile-page animate-fade-in">
      <div className="profile-header">
        <div className="profile-avatar">
          <FiUser />
        </div>
        <div>
          <h2>{user?.name}</h2>
          <p style={{ color: 'var(--gray-500)' }}>{user?.email}</p>
          <p style={{ color: 'var(--gray-400)', fontSize: '0.9rem' }}>{user?.phone}</p>
        </div>
      </div>

      <h2 style={{ marginBottom: '1.5rem' }}>My Bookings</h2>

      {loading ? (
        <div className="spinner-overlay"><div className="spinner" /></div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-500)' }}>You haven't made any bookings yet.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Room/Flat</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b._id}>
                  <td style={{ textTransform: 'capitalize' }}>{b.serviceType}</td>
                  <td>{b.room?.name || '—'}</td>
                  <td>{new Date(b.checkIn).toLocaleDateString()}</td>
                  <td>{new Date(b.checkOut).toLocaleDateString()}</td>
                  <td>PKR {b.totalPrice?.toLocaleString()}</td>
                  <td>{statusBadge(b.status)}</td>
                  <td>
                    {b.status === 'Pending Confirmation' && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleCancel(b._id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
