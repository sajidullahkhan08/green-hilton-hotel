import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import { FiUpload, FiCheck, FiUser } from 'react-icons/fi';

export default function BookingForm() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(params.get('room') || '');
  const [serviceType, setServiceType] = useState(params.get('type') || 'room');
  const [checkIn, setCheckIn] = useState(params.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(params.get('checkOut') || '');
  const [guests, setGuests] = useState(params.get('guests') || '1');
  const [totalPrice, setTotalPrice] = useState(params.get('total') || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentProof, setPaymentProof] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Guest details — pre-filled if logged in
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [guestCnic, setGuestCnic] = useState('');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const endpoint = serviceType === 'flat' ? '/flats' : '/rooms';
        const { data } = await API.get(endpoint);
        setRooms(data.data);
      } catch (err) { console.error(err); }
    };
    fetchRooms();
  }, [serviceType]);

  useEffect(() => {
    if (selectedRoom && checkIn && checkOut) {
      const room = rooms.find(r => r._id === selectedRoom);
      if (room) {
        const days = Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)));
        setTotalPrice(String(days * room.price));
      }
    }
  }, [selectedRoom, checkIn, checkOut, rooms]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoom || !checkIn || !checkOut) {
      return toast.error('Please fill all required fields');
    }
    if (!guestName || !guestPhone) {
      return toast.error('Please provide your name and phone number');
    }
    if (guestCnic && !/^\d{13}$/.test(guestCnic)) {
      return toast.error('CNIC must be exactly 13 digits');
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('room', selectedRoom);
      formData.append('serviceType', serviceType);
      formData.append('checkIn', checkIn);
      formData.append('checkOut', checkOut);
      formData.append('guests', guests);
      formData.append('totalPrice', totalPrice);
      formData.append('specialRequests', specialRequests);
      formData.append('guestName', guestName);
      formData.append('guestEmail', guestEmail);
      formData.append('guestPhone', guestPhone);
      formData.append('guestCnic', guestCnic);
      if (paymentProof) {
        formData.append('paymentProof', paymentProof);
      }

      const { data } = await API.post('/bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        setSubmitted(true);
        toast.success('Booking submitted!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="auth-page">
        <div className="auth-box" style={{ textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, background: 'var(--primary-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary-600)', fontSize: '2rem' }}>
            <FiCheck />
          </div>
          <h2>Booking Submitted!</h2>
          <p style={{ color: 'var(--text-muted)', margin: '1rem 0 2rem' }}>
            Your booking is pending confirmation. Our staff will verify your payment proof and confirm shortly.
            You will receive a notification via email or SMS.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Home</button>
            {user && <button className="btn btn-secondary" onClick={() => navigate('/profile')}>View My Bookings</button>}
          </div>
        </div>
      </div>
    );
  }

  const deposit = totalPrice ? Math.ceil(Number(totalPrice) * 0.25) : 0;

  return (
    <div>
      <div className="page-header">
        <h1>Book Your Stay</h1>
        <p>Complete your reservation at Green Hilton Hotel</p>
      </div>

      <div className="container section">
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div className="card" style={{ padding: '2.5rem' }}>
            <form onSubmit={handleSubmit}>

              {/* Guest Information Section */}
              <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '2px solid var(--border-color)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <FiUser style={{ color: 'var(--primary-600)' }} /> Guest Information
                </h3>
                {user && (
                  <p className="guest-prefill-notice">
                    ✓ Logged in as {user.name} — details pre-filled below
                  </p>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input type="text" className="form-control" required value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Your full name" />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input type="tel" className="form-control" required value={guestPhone} onChange={e => setGuestPhone(e.target.value)} placeholder="03XX-XXXXXXX" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" className="form-control" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} placeholder="your@email.com" />
                  </div>
                  <div className="form-group">
                    <label>CNIC (13 digits)</label>
                    <input type="text" className="form-control" value={guestCnic} onChange={e => setGuestCnic(e.target.value.replace(/\D/g, '').slice(0, 13))} placeholder="1234567890123" maxLength={13} />
                  </div>
                </div>
              </div>

              {/* Booking Details */}
              <div className="form-group">
                <label>Service Type *</label>
                <select className="form-control" value={serviceType} onChange={e => { setServiceType(e.target.value); setSelectedRoom(''); }}>
                  <option value="room">Room</option>
                  <option value="flat">Flat</option>
                </select>
              </div>

              <div className="form-group">
                <label>Select {serviceType === 'flat' ? 'Flat' : 'Room'} *</label>
                <select className="form-control" required value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)}>
                  <option value="">Choose...</option>
                  {rooms.map(r => (
                    <option key={r._id} value={r._id}>{r.name} — PKR {r.price?.toLocaleString()}/night</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Check-in *</label>
                  <input type="date" className="form-control" required value={checkIn} onChange={e => setCheckIn(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-group">
                  <label>Check-out *</label>
                  <input type="date" className="form-control" required value={checkOut} onChange={e => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().split('T')[0]} />
                </div>
              </div>

              <div className="form-group">
                <label>Number of Guests *</label>
                <input type="number" className="form-control" required min="1" value={guests} onChange={e => setGuests(e.target.value)} />
              </div>

              <div className="form-group">
                <label>Special Requests</label>
                <textarea className="form-control" value={specialRequests} onChange={e => setSpecialRequests(e.target.value)} placeholder="Any special requirements..." />
              </div>

              {/* Price Summary */}
              {totalPrice && (
                <div className="booking-summary-box">
                  <h4>Booking Summary</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Price</span>
                    <strong style={{ color: 'var(--text-primary)' }}>PKR {Number(totalPrice).toLocaleString()}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-pink)', fontSize: '1.1rem' }}>
                    <span>Required Deposit (25%)</span>
                    <strong>PKR {deposit.toLocaleString()}</strong>
                  </div>
                </div>
              )}

              {/* Payment Proof Upload */}
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiUpload /> Payment Proof (JazzCash / EasyPaisa Receipt)
                </label>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Send <strong>PKR {deposit.toLocaleString()}</strong> via JazzCash or EasyPaisa and upload the receipt screenshot.
                </p>
                <div style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '2rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: paymentProof ? 'rgba(5,150,105,0.08)' : 'var(--bg-elevated)',
                  transition: 'all var(--transition-fast)',
                }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setPaymentProof(e.target.files[0])}
                    style={{ display: 'none' }}
                    id="paymentFile"
                  />
                  <label htmlFor="paymentFile" style={{ cursor: 'pointer' }}>
                    {paymentProof ? (
                      <div style={{ color: 'var(--primary-600)' }}>
                        <FiCheck size={24} style={{ marginBottom: '0.5rem' }} />
                        <p>{paymentProof.name}</p>
                      </div>
                    ) : (
                      <div style={{ color: 'var(--gray-400)' }}>
                        <FiUpload size={24} style={{ marginBottom: '0.5rem' }} />
                        <p>Click to upload receipt image</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Booking'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
