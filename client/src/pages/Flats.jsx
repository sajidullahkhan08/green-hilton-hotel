import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers } from 'react-icons/fi';
import API from '../api';

export default function Flats() {
  const [flats, setFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('');

  useEffect(() => {
    fetchFlats();
  }, [sort]);

  const fetchFlats = async () => {
    try {
      const params = {};
      if (sort) params.sort = sort;
      const { data } = await API.get('/flats', { params });
      setFlats(data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Furnished Flats</h1>
        <p>Spacious flats with full amenities for extended mountain stays</p>
      </div>

      <div className="container section">
        <div className="listing-header">
          <p style={{ color: 'var(--gray-500)' }}>{flats.length} flats available</p>
          <div className="filters">
            <select value={sort} onChange={e => setSort(e.target.value)} className="form-control" style={{ width: 'auto' }}>
              <option value="">Sort By</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="spinner-overlay"><div className="spinner" /></div>
        ) : flats.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>No flats available at the moment.</p>
        ) : (
          <div className="room-grid">
            {flats.map(flat => (
              <div key={flat._id} className="card room-card">
                <img
                  src={flat.images?.[0]?.url || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600'}
                  alt={flat.name}
                  className="card-image"
                />
                <div className="card-body">
                  <h3 className="card-title">{flat.name}</h3>
                  <div className="room-meta">
                    <span><FiUsers /> {flat.capacity} Guests</span>
                  </div>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                    {flat.description?.slice(0, 100)}...
                  </p>
                  <div className="amenities">
                    {flat.amenities?.slice(0, 4).map((a, i) => (
                      <span key={i} className="amenity-tag">{a}</span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                    <div className="card-price">
                      PKR {flat.price?.toLocaleString()} <span>/ night</span>
                    </div>
                    <Link to={`/flats/${flat._id}`} className="btn btn-primary btn-sm">View Details</Link>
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
