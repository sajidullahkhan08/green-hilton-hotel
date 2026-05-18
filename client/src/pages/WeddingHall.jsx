import { useState, useEffect } from 'react';
import { FiUsers, FiCheck } from 'react-icons/fi';
import API from '../api';
import toast from 'react-hot-toast';

export default function WeddingHall() {
  const [hall, setHall] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', cnic: '', message: '', eventDate: '', guestCount: '' });

  useEffect(() => {
    const fetchHall = async () => {
      try {
        const { data } = await API.get('/hall');
        setHall(data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchHall();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/inquiries', { ...form, serviceType: 'hall' });
      toast.success('Event inquiry submitted! We will contact you soon.');
      setShowForm(false);
      setForm({ name: '', email: '', phone: '', cnic: '', message: '', eventDate: '', guestCount: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    }
  };

  if (loading) return <div className="spinner-overlay" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Wedding & Event Hall</h1>
        <p>Host your dream celebration in the mountains</p>
      </div>

      <div className="container section">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>
          <div>
            <img
              src={hall?.images?.[0]?.url || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800'}
              alt={hall?.name}
              style={{ width: '100%', borderRadius: 'var(--radius-lg)', marginBottom: '1rem' }}
            />
            {hall?.images?.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
                {hall.images.slice(1).map((img, i) => (
                  <img key={i} src={img.url} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 style={{ marginBottom: '1rem' }}>{hall?.name || 'Grand Wedding Hall'}</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
              {hall?.description}
            </p>

            <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-600)' }}>{hall?.capacity || 500}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Max Guests</div>
              </div>
              <div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-600)' }}>PKR {(hall?.price || 150000).toLocaleString()}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Starting Price</div>
              </div>
            </div>

            <h3 style={{ marginBottom: '1rem' }}>Amenities & Features</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '2rem' }}>
              {hall?.amenities?.map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-600)' }}>
                  <FiCheck style={{ color: 'var(--primary-500)' }} /> {a}
                </div>
              ))}
            </div>

            <button className="btn btn-primary btn-lg" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Close Form' : 'Inquire About Booking'}
            </button>
          </div>
        </div>

        {showForm && (
          <div style={{ maxWidth: 600, margin: '3rem auto 0' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Event Inquiry Form</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" className="form-control" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input className="form-control" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>CNIC (13 digits)</label>
                  <input className="form-control" value={form.cnic} onChange={e => setForm({...form, cnic: e.target.value.replace(/\D/g, '').slice(0, 13)})} placeholder="1234567890123" maxLength={13} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Event Date *</label>
                    <input type="date" className="form-control" required value={form.eventDate} onChange={e => setForm({...form, eventDate: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Expected Guests *</label>
                    <input type="number" className="form-control" required min="1" value={form.guestCount} onChange={e => setForm({...form, guestCount: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Event Details & Special Requirements *</label>
                  <textarea className="form-control" required value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Type of event, decoration preferences, catering needs..." />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Event Inquiry</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
