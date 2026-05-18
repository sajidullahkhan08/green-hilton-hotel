import { useState, useEffect } from 'react';
import API from '../api';
import toast from 'react-hot-toast';

const categoryLabels = {
  'appetizers': 'Appetizers',
  'main-course': 'Main Course',
  'bbq': 'BBQ & Grills',
  'rice': 'Rice & Biryani',
  'beverages': 'Beverages',
  'desserts': 'Desserts',
  'pakistani-specials': 'Pakistani Specials',
};

export default function Restaurant() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInquiry, setShowInquiry] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', cnic: '', message: '', eventDate: '', guestCount: '' });

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { data } = await API.get('/menu');
        setItems(data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchMenu();
  }, []);

  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/inquiries', { ...form, serviceType: 'restaurant' });
      toast.success('Reservation inquiry submitted!');
      setShowInquiry(false);
      setForm({ name: '', email: '', phone: '', cnic: '', message: '', eventDate: '', guestCount: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Our Restaurant</h1>
        <p>Authentic Pashtun & Pakistani cuisine with fresh local ingredients</p>
      </div>

      <div className="container section">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <button className="btn btn-primary" onClick={() => setShowInquiry(!showInquiry)}>
            {showInquiry ? 'View Menu' : 'Make a Reservation'}
          </button>
        </div>

        {showInquiry ? (
          <div style={{ maxWidth: 550, margin: '0 auto' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Restaurant Reservation Inquiry</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" className="form-control" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input className="form-control" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>CNIC (13 digits)</label>
                  <input className="form-control" value={form.cnic} onChange={e => setForm({...form, cnic: e.target.value.replace(/\D/g, '').slice(0, 13)})} placeholder="1234567890123" maxLength={13} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Preferred Date</label>
                    <input type="date" className="form-control" value={form.eventDate} onChange={e => setForm({...form, eventDate: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Number of Guests</label>
                    <input type="number" className="form-control" min="1" value={form.guestCount} onChange={e => setForm({...form, guestCount: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Special Requests</label>
                  <textarea className="form-control" value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Any dietary requirements or special requests..." />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Inquiry</button>
              </form>
            </div>
          </div>
        ) : loading ? (
          <div className="spinner-overlay"><div className="spinner" /></div>
        ) : Object.keys(grouped).length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--gray-500)' }}>Menu items coming soon!</p>
        ) : (
          Object.entries(grouped).map(([cat, items]) => (
            <div key={cat} className="menu-category">
              <h3>{categoryLabels[cat] || cat}</h3>
              <div className="menu-items">
                {items.map(item => (
                  <div key={item._id} className="menu-item">
                    <div className="menu-item-info">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                    </div>
                    <div className="menu-item-price">PKR {item.price}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
