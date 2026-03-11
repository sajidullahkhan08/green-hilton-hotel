import { useState, useEffect } from 'react';
import API from '../api';

const categories = ['all', 'rooms', 'restaurant', 'hall', 'exterior', 'views', 'other'];

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const params = filter !== 'all' ? { category: filter } : {};
        const { data } = await API.get('/gallery', { params });
        setImages(data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchGallery();
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <h1>Photo Gallery</h1>
        <p>Explore the beauty of Green Hilton Hotel and Shangla Top</p>
      </div>

      <div className="container section">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat}
              className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => { setFilter(cat); setLoading(true); }}
              style={{ textTransform: 'capitalize' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="spinner-overlay"><div className="spinner" /></div>
        ) : images.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--gray-500)' }}>
            <p>No images in gallery yet. Check back soon!</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {images.map((img, i) => (
              <div key={img._id} className="gallery-item" onClick={() => setLightbox(img)} style={{ animationDelay: `${i * 0.05}s` }}>
                <img src={img.imageUrl} alt={img.caption || 'Gallery Image'} />
              </div>
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <div className="modal-overlay" onClick={() => setLightbox(null)}>
          <div onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            <img src={lightbox.imageUrl} alt={lightbox.caption} style={{ maxWidth: '90vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: 'var(--radius-lg)' }} />
            {lightbox.caption && <p style={{ color: 'white', textAlign: 'center', marginTop: '1rem', fontSize: '1.1rem' }}>{lightbox.caption}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
