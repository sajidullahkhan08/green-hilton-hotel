import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiUsers, FiCalendar, FiCheck } from 'react-icons/fi';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RoomDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  // Determine if this is accessed via /flats/:id or /rooms/:id
  const isFlat = window.location.pathname.startsWith('/flats');

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const endpoint = isFlat ? `/flats/${id}` : `/rooms/${id}`;
        const { data } = await API.get(endpoint);
        setRoom(data.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchRoom();
  }, [id]);

  const calculateTotal = () => {
    if (!checkIn || !checkOut || !room) return 0;
    const days = Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)));
    return days * room.price;
  };

  const handleBooking = () => {
    if (!user) {
      toast.error('Please login to book');
      return navigate('/login');
    }
    if (!checkIn || !checkOut) {
      return toast.error('Please select dates');
    }
    const total = calculateTotal();
    navigate(`/booking?room=${room._id}&type=${room.type}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}&total=${total}`);
  };

  if (loading) return <div className="spinner-overlay" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  if (!room) return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Not found</h2></div>;

  return (
    <div className="room-detail animate-fade-in">
      <img
        src={room.images?.[0]?.url || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000'}
        alt={room.name}
        className="room-detail-image"
      />

      {room.images?.length > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', overflowX: 'auto' }}>
          {room.images.map((img, i) => (
            <img key={i} src={img.url} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 'var(--radius-md)', cursor: 'pointer' }} />
          ))}
        </div>
      )}

      <div className="room-detail-info">
        <div>
          <h1>{room.name}</h1>
          <div className="room-meta" style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>
            <span><FiUsers /> Up to {room.capacity} guests</span>
            {room.roomNumber && <span style={{ color: 'var(--gray-500)' }}>#{room.roomNumber}</span>}
          </div>
          <p style={{ lineHeight: 1.8, marginBottom: '2rem', color: 'var(--gray-600)', fontSize: '1.05rem' }}>
            {room.description}
          </p>

          <h3 style={{ marginBottom: '1rem' }}>Amenities</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '2rem' }}>
            {room.amenities?.map((a, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-600)' }}>
                <FiCheck style={{ color: 'var(--primary-500)' }} /> {a}
              </div>
            ))}
          </div>
        </div>

        <div className="booking-sidebar">
          <div className="card-price" style={{ marginBottom: '1.5rem', fontSize: '2rem' }}>
            PKR {room.price?.toLocaleString()} <span>/ night</span>
          </div>

          <div className="form-group">
            <label><FiCalendar /> Check-in</label>
            <input type="date" className="form-control" value={checkIn} onChange={e => setCheckIn(e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>

          <div className="form-group">
            <label><FiCalendar /> Check-out</label>
            <input type="date" className="form-control" value={checkOut} onChange={e => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().split('T')[0]} />
          </div>

          <div className="form-group">
            <label><FiUsers /> Guests</label>
            <select className="form-control" value={guests} onChange={e => setGuests(e.target.value)}>
              {Array.from({ length: room.capacity }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1} Guest{i > 0 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {calculateTotal() > 0 && (
            <div style={{ background: 'var(--primary-50)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Total</span>
                <strong>PKR {calculateTotal().toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-pink-700)' }}>
                <span>Deposit (25%)</span>
                <strong>PKR {Math.ceil(calculateTotal() * 0.25).toLocaleString()}</strong>
              </div>
            </div>
          )}

          <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleBooking}>
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
