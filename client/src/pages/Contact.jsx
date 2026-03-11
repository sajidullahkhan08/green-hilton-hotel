import { useState, useEffect } from 'react';
import { FiPhone, FiMail, FiMapPin, FiClock } from 'react-icons/fi';
import API from '../api';
import toast from 'react-hot-toast';

export default function Contact() {
  const [contactInfo, setContactInfo] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const { data } = await API.get('/content/contact');
        setContactInfo(data.data?.content);
      } catch (err) { console.error(err); }
    };
    fetchContent();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/inquiries', { ...form, serviceType: 'general' });
      toast.success('Message sent! We will get back to you soon.');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    }
  };

  const info = contactInfo || { phone: '03481093662', email: 'sajiidullahkhan0348@gmail.com', address: 'Shangla Top, KPK, Pakistan', hours: 'Open 24/7' };

  return (
    <div>
      <div className="page-header">
        <h1>Contact Us</h1>
        <p>We'd love to hear from you</p>
      </div>

      <div className="container section">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', maxWidth: 1000, margin: '0 auto' }}>
          <div>
            <h2 style={{ marginBottom: '1.5rem' }}>Get in <span className="gradient-text">Touch</span></h2>
            <p style={{ color: 'var(--gray-500)', marginBottom: '2rem', lineHeight: 1.7 }}>
              Have a question about our rooms, services, or want to make a reservation?
              Reach out to us directly or fill out the form.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: 48, height: 48, background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-600)', flexShrink: 0 }}>
                  <FiMapPin size={20} />
                </div>
                <div>
                  <h4 style={{ marginBottom: '0.25rem' }}>Address</h4>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.95rem' }}>{info.address}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: 48, height: 48, background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-600)', flexShrink: 0 }}>
                  <FiPhone size={20} />
                </div>
                <div>
                  <h4 style={{ marginBottom: '0.25rem' }}>Phone</h4>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.95rem' }}>{info.phone}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: 48, height: 48, background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-600)', flexShrink: 0 }}>
                  <FiMail size={20} />
                </div>
                <div>
                  <h4 style={{ marginBottom: '0.25rem' }}>Email</h4>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.95rem' }}>{info.email}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ width: 48, height: 48, background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-600)', flexShrink: 0 }}>
                  <FiClock size={20} />
                </div>
                <div>
                  <h4 style={{ marginBottom: '0.25rem' }}>Hours</h4>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.95rem' }}>{info.hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Send a Message</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" className="form-control" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input className="form-control" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Message *</label>
                <textarea className="form-control" required rows="4" value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="How can we help you?" />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Message</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
