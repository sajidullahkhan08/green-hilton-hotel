import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiDollarSign } from 'react-icons/fi';
import API from '../api';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('');
  const [capacity, setCapacity] = useState('');

  useEffect(() => {
    fetchRooms();
  }, [sort, capacity]);

  const fetchRooms = async () => {
    try {
      const params = {};
      if (sort) params.sort = sort;
      if (capacity) params.capacity = capacity;
      const { data } = await API.get('/rooms', { params });
      setRooms(data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Our Rooms</h1>
        <p>Comfortable rooms with stunning views of the Shangla mountains</p>
      </div>

      <div className="container section">
        <div className="listing-header">
          <p style={{ color: 'var(--gray-500)' }}>{rooms.length} rooms available</p>
          <div className="filters">
            <select value={sort} onChange={e => setSort(e.target.value)} className="form-control" style={{ width: 'auto' }}>
              <option value="">Sort By</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <select value={capacity} onChange={e => setCapacity(e.target.value)} className="form-control" style={{ width: 'auto' }}>
              <option value="">Guests</option>
              <option value="1">1+ Guest</option>
              <option value="2">2+ Guests</option>
              <option value="4">4+ Guests</option>
              <option value="6">6+ Guests</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="spinner-overlay"><div className="spinner" /></div>
        ) : rooms.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>No rooms available at the moment.</p>
        ) : (
          <div className="room-grid">
            {rooms.map(room => (
              <div key={room._id} className="card room-card">
                <img
                  src={room.images?.[0]?.url || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600'}
                  alt={room.name}
                  className="card-image"
                />
                <div className="card-body">
                  <h3 className="card-title">{room.name}</h3>
                  <div className="room-meta">
                    <span><FiUsers /> {room.capacity} Guests</span>
                    {room.roomNumber && <span>Room #{room.roomNumber}</span>}
                  </div>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                    {room.description?.slice(0, 100)}...
                  </p>
                  <div className="amenities">
                    {room.amenities?.slice(0, 4).map((a, i) => (
                      <span key={i} className="amenity-tag">{a}</span>
                    ))}
                    {room.amenities?.length > 4 && <span className="amenity-tag">+{room.amenities.length - 4}</span>}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                    <div className="card-price">
                      PKR {room.price?.toLocaleString()} <span>/ night</span>
                    </div>
                    <Link to={`/rooms/${room._id}`} className="btn btn-primary btn-sm">View Details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
