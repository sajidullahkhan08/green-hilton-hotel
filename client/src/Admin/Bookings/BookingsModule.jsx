import { useState, useEffect } from 'react';
import { FiCheck, FiX, FiEye, FiImage } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

export default function BookingsModule() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [viewBooking, setViewBooking] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchBookings = async () => {
    try {
      const params = {};
      if (filter) params.status = filter;
      const { data } = await API.get('/admin/bookings', { params });
      setBookings(data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [filter]);

  const handleConfirm = async (id) => {
    if (!window.confirm('Confirm this booking? Email & SMS will be sent to the guest.')) return;
    try {
      await API.put(`/admin/bookings/${id}/confirm`);
      toast.success('Booking confirmed! Guest notified.');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm');
    }
  };

  const handleReject = async (id) => {
    try {
      await API.put(`/admin/bookings/${id}/reject`, { reason: rejectReason });
      toast.success('Booking rejected. Guest notified.');
      setRejecting(null);
      setRejectReason('');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject');
    }
  };

  const handleComplete = async (id) => {
    try {
      await API.put(`/admin/bookings/${id}/complete`);
      toast.success('Booking marked as completed.');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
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
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Bookings Management</h1>
        <div className="filters">
          <select className="form-control" value={filter} onChange={e => { setFilter(e.target.value); setLoading(true); }} style={{ width: 'auto' }}>
            <option value="">All Bookings</option>
            <option value="Pending Confirmation">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner-overlay"><div className="spinner" /></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Guest</th>
                <th>Service</th>
                <th>Room</th>
                <th>Dates</th>
                <th>Total</th>
                <th>Deposit</th>
                <th>Proof</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-400)' }}>No bookings found</td></tr>
              ) : bookings.map(b => (
                <tr key={b._id}>
                  <td>
                    <strong>{b.guestName}</strong>
                    <br /><span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{b.guestPhone}</span>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{b.serviceType}</td>
                  <td>{b.room?.name || '—'}</td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {new Date(b.checkIn).toLocaleDateString()} →<br />{new Date(b.checkOut).toLocaleDateString()}
                  </td>
                  <td>PKR {b.totalPrice?.toLocaleString()}</td>
                  <td>PKR {b.depositAmount?.toLocaleString()}</td>
                  <td>
                    {b.paymentProofUrl ? (
                      <a href={b.paymentProofUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                        <FiImage /> View
                      </a>
                    ) : <span style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>None</span>}
                  </td>
                  <td>{statusBadge(b.status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                      {b.status === 'Pending Confirmation' && (
                        <>
                          <button className="btn btn-sm" style={{ background: 'var(--primary-600)', color: 'white' }} onClick={() => handleConfirm(b._id)} title="Confirm">
                            <FiCheck /> Confirm
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => setRejecting(b._id)} title="Reject">
                            <FiX /> Reject
                          </button>
                        </>
                      )}
                      {b.status === 'Confirmed' && (
                        <button className="btn btn-sm btn-ghost" onClick={() => handleComplete(b._id)}>Complete</button>
                      )}
                      <button className="btn btn-ghost btn-sm" onClick={() => setViewBooking(b)}>
                        <FiEye />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Modal */}
      {rejecting && (
        <div className="modal-overlay" onClick={() => setRejecting(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reject Booking</h3>
              <button className="modal-close" onClick={() => setRejecting(null)}>×</button>
            </div>
            <div className="form-group">
              <label>Rejection Reason</label>
              <textarea className="form-control" value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Reason for rejection (sent to guest)..." />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setRejecting(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleReject(rejecting)}>Reject Booking</button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewBooking && (
        <div className="modal-overlay" onClick={() => setViewBooking(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Booking Details</h3>
              <button className="modal-close" onClick={() => setViewBooking(null)}>×</button>
            </div>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <div><strong>Guest:</strong> {viewBooking.guestName}</div>
              <div><strong>Email:</strong> {viewBooking.guestEmail}</div>
              <div><strong>Phone:</strong> {viewBooking.guestPhone}</div>
              <div><strong>Room:</strong> {viewBooking.room?.name}</div>
              <div><strong>Type:</strong> {viewBooking.serviceType}</div>
              <div><strong>Check-in:</strong> {new Date(viewBooking.checkIn).toLocaleDateString()}</div>
              <div><strong>Check-out:</strong> {new Date(viewBooking.checkOut).toLocaleDateString()}</div>
              <div><strong>Guests:</strong> {viewBooking.guests}</div>
              <div><strong>Total:</strong> PKR {viewBooking.totalPrice?.toLocaleString()}</div>
              <div><strong>Deposit:</strong> PKR {viewBooking.depositAmount?.toLocaleString()}</div>
              <div><strong>Status:</strong> {statusBadge(viewBooking.status)}</div>
              {viewBooking.specialRequests && <div><strong>Notes:</strong> {viewBooking.specialRequests}</div>}
              {viewBooking.rejectionReason && <div><strong>Rejection:</strong> {viewBooking.rejectionReason}</div>}
              {viewBooking.paymentProofUrl && (
                <div>
                  <strong>Payment Proof:</strong><br />
                  <img src={viewBooking.paymentProofUrl} alt="Payment Receipt" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', marginTop: '0.5rem' }} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
