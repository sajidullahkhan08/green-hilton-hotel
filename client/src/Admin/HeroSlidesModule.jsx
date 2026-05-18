import { useState, useEffect } from 'react';
import API from '../api';
import toast from 'react-hot-toast';
import { FiUpload, FiTrash2, FiEye, FiEyeOff } from 'react-icons/fi';

export default function HeroSlidesModule() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const { data } = await API.get('/admin/hero-slides');
      setSlides(data.data);
    } catch (err) {
      toast.error('Failed to load slides');
    }
    setLoading(false);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select an image');

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('caption', caption);
      formData.append('order', slides.length);

      const { data } = await API.post('/admin/hero-slides', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        setSlides([...slides, data.data]);
        setCaption('');
        setFile(null);
        toast.success('Slide uploaded!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
    setUploading(false);
  };

  const toggleActive = async (id, currentState) => {
    try {
      const { data } = await API.put(`/admin/hero-slides/${id}`, { isActive: !currentState });
      if (data.success) {
        setSlides(slides.map(s => s._id === id ? data.data : s));
        toast.success(data.data.isActive ? 'Slide activated' : 'Slide deactivated');
      }
    } catch (err) {
      toast.error('Failed to update slide');
    }
  };

  const updateOrder = async (id, newOrder) => {
    try {
      const { data } = await API.put(`/admin/hero-slides/${id}`, { order: newOrder });
      if (data.success) {
        setSlides(slides.map(s => s._id === id ? data.data : s).sort((a, b) => a.order - b.order));
      }
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  const deleteSlide = async (id) => {
    if (!window.confirm('Delete this hero slide?')) return;
    try {
      await API.delete(`/admin/hero-slides/${id}`);
      setSlides(slides.filter(s => s._id !== id));
      toast.success('Slide deleted');
    } catch (err) {
      toast.error('Failed to delete slide');
    }
  };

  if (loading) return <div className="spinner-overlay"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Hero Carousel Slides</h2>
          <p style={{ color: 'var(--gray-500)' }}>Manage the homepage hero background carousel images</p>
        </div>
      </div>

      {/* Upload Form */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h4 style={{ marginBottom: '1rem' }}>Upload New Slide</h4>
        <form onSubmit={handleUpload} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
            <label>Image *</label>
            <input type="file" accept="image/*" className="form-control" onChange={e => setFile(e.target.files[0])} />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
            <label>Caption</label>
            <input type="text" className="form-control" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Optional caption..." />
          </div>
          <button type="submit" className="btn btn-primary" disabled={uploading} style={{ height: 44 }}>
            <FiUpload /> {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      {/* Slides Grid */}
      {slides.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-400)', fontSize: '1.1rem' }}>No hero slides yet. Upload images to create the homepage carousel.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {slides.map(slide => (
            <div key={slide._id} className="card" style={{ opacity: slide.isActive ? 1 : 0.5, transition: 'opacity 0.3s' }}>
              <img
                src={slide.imageUrl}
                alt={slide.caption || 'Hero slide'}
                style={{ width: '100%', height: 180, objectFit: 'cover' }}
              />
              <div style={{ padding: '1rem' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', marginBottom: '0.75rem', minHeight: '1.5em' }}>
                  {slide.caption || <em style={{ color: 'var(--gray-400)' }}>No caption</em>}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Order:</label>
                  <input
                    type="number"
                    min="0"
                    value={slide.order}
                    onChange={e => updateOrder(slide._id, e.target.value)}
                    style={{ width: 60, padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '0.85rem' }}
                  />
                  <span className={`badge ${slide.isActive ? 'badge-success' : 'badge-danger'}`} style={{ marginLeft: 'auto' }}>
                    {slide.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(slide._id, slide.isActive)} title={slide.isActive ? 'Deactivate' : 'Activate'}>
                    {slide.isActive ? <FiEyeOff /> : <FiEye />} {slide.isActive ? 'Hide' : 'Show'}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteSlide(slide._id)} style={{ marginLeft: 'auto' }}>
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
