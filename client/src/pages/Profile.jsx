import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import {
  FiUser, FiCalendar, FiMessageSquare, FiCheckCircle,
  FiClock, FiAlertCircle, FiX, FiMail, FiPhone,
} from 'react-icons/fi';

const BOOKING_BADGE = {
  'Pending Confirmation': 'badge-warning',
  'Confirmed':            'badge-success',
  'Rejected':             'badge-danger',
  'Cancelled':            'badge-danger',
  'Completed':            'badge-info',
};

const INQUIRY_BADGE = {
  'new':         { cls: 'badge-warning',  icon: <FiAlertCircle size={11} />, label: 'New' },
  'in-progress': { cls: 'badge-info',     icon: <FiClock size={11} />,       label: 'In Progress' },
  'resolved':    { cls: 'badge-success',  icon: <FiCheckCircle size={11} />, label: 'Resolved' },
};

export default function Profile() {
  const { user } = useAuth();
  const [tab, setTab]             = useState('bookings');
  const [bookings, setBookings]   = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loadB, setLoadB]         = useState(true);
  const [loadI, setLoadI]         = useState(false);
  const [selectedInq, setSelectedInq] = useState(null);

  // Fetch bookings on mount
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await API.get('/bookings/my');
        setBookings(data.data);
      } catch (err) { console.error(err); }
      setLoadB(false);
    };
    fetchBookings();
  }, []);

  // Fetch inquiries when tab switches to inquiries
  useEffect(() => {
    if (tab !== 'inquiries' || !user?.email) return;
    setLoadI(true);
    const fetchInquiries = async () => {
      try {
        const { data } = await API.get(`/inquiries/my?email=${encodeURIComponent(user.email)}`);
        setInquiries(data.data);
      } catch (err) { console.error(err); }
      setLoadI(false);
    };
    fetchInquiries();
  }, [tab, user?.email]);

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

  const ibadge = (status) => {
    const cfg = INQUIRY_BADGE[status] || INQUIRY_BADGE['new'];
    return (
      <span className={`badge ${cfg.cls}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
        {cfg.icon} {cfg.label}
      </span>
    );
  };

  return (
    <div className="profile-page animate-fade-in">
      {/* ── Header ── */}
      <div className="profile-header">
        <div className="profile-avatar"><FiUser /></div>
        <div>
          <h2>{user?.name}</h2>
          <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
            <FiMail size={13} /> {user?.email}
          </p>
          <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
            <FiPhone size={13} /> {user?.phone}
          </p>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="profile-tabs">
        <button
          className={`profile-tab ${tab === 'bookings' ? 'active' : ''}`}
          onClick={() => setTab('bookings')}
        >
          <FiCalendar size={15} /> My Bookings
          {bookings.length > 0 && <span className="tab-count">{bookings.length}</span>}
        </button>
        <button
          className={`profile-tab ${tab === 'inquiries' ? 'active' : ''}`}
          onClick={() => setTab('inquiries')}
        >
          <FiMessageSquare size={15} /> My Inquiries
          {inquiries.length > 0 && <span className="tab-count">{inquiries.length}</span>}
        </button>
      </div>

      {/* ── Bookings Tab ── */}
      {tab === 'bookings' && (
        loadB ? (
          <div className="spinner-overlay" style={{ minHeight: '30vh' }}><div className="spinner" /></div>
        ) : bookings.length === 0 ? (
          <div className="profile-empty-state">
            <FiCalendar size={40} />
            <h3>No Bookings Yet</h3>
            <p>You haven't made any reservations. Browse our rooms and book your stay!</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Total</th>
                  <th>Deposit</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b._id}>
                    <td><strong>{b.room?.name || '—'}</strong></td>
                    <td>{new Date(b.checkIn).toLocaleDateString()}</td>
                    <td>{new Date(b.checkOut).toLocaleDateString()}</td>
                    <td>PKR {b.totalPrice?.toLocaleString()}</td>
                    <td style={{ color: 'var(--accent-pink)' }}>PKR {b.depositAmount?.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${BOOKING_BADGE[b.status] || 'badge-info'}`}>{b.status}</span>
                    </td>
                    <td>
                      {b.status === 'Pending Confirmation' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancel(b._id)}>Cancel</button>
                      )}
                      {b.paymentProofUrl && (
                        <a href={b.paymentProofUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ marginLeft: '0.25rem' }}>
                          Receipt
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* ── Inquiries Tab ── */}
      {tab === 'inquiries' && (
        loadI ? (
          <div className="spinner-overlay" style={{ minHeight: '30vh' }}><div className="spinner" /></div>
        ) : inquiries.length === 0 ? (
          <div className="profile-empty-state">
            <FiMessageSquare size={40} />
            <h3>No Inquiries Found</h3>
            <p>Inquiries submitted with your email address ({user?.email}) will appear here, along with our staff responses.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {inquiries.map(inq => (
              <div
                key={inq._id}
                className="inquiry-card"
                onClick={() => setSelectedInq(selectedInq?._id === inq._id ? null : inq)}
              >
                <div className="inquiry-card-header">
                  <div>
                    <span style={{ fontWeight: 600, textTransform: 'capitalize', marginRight: '0.75rem' }}>{inq.serviceType} Inquiry</span>
                    {ibadge(inq.status)}
                    {inq.staffResponse && (
                      <span className="badge badge-success" style={{ marginLeft: '0.5rem', fontSize: '0.75rem' }}>✓ Staff Replied</span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="inquiry-card-message">{inq.message}</p>

                {selectedInq?._id === inq._id && (
                  <div className="inquiry-response-section">
                    <div className="inquiry-original">
                      <h4>Your Message</h4>
                      <p>{inq.message}</p>
                      {inq.eventDate && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                          Event Date: {new Date(inq.eventDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    {inq.staffResponse ? (
                      <div className="inquiry-staff-reply">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                          <div style={{ width: 28, height: 28, background: 'var(--primary-600)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem' }}>
                            GH
                          </div>
                          <div>
                            <strong style={{ fontSize: '0.9rem' }}>
                              {inq.respondedBy?.name || 'Green Hilton Staff'}
                            </strong>
                            {inq.respondedBy?.role && (
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '0.4rem', textTransform: 'capitalize' }}>
                                ({inq.respondedBy.role})
                              </span>
                            )}
                            {inq.respondedAt && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Replied {new Date(inq.respondedAt).toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                        <p style={{ lineHeight: 1.75 }}>{inq.staffResponse}</p>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '1.25rem', background: 'var(--bg-inset)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                        <FiClock style={{ marginBottom: '0.3rem' }} />
                        <p>Our staff will respond to your inquiry shortly.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
