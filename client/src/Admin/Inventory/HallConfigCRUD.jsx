import { useState, useEffect, useRef } from 'react';
import { FiSave, FiUpload, FiX, FiImage } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

export default function HallConfigCRUD() {
  const [hall, setHall]         = useState({ name: '', description: '', price: '', capacity: '', amenities: '' });
  const [previews, setPreviews] = useState([]);   // { url, isNew, publicId? }
  const [newFiles, setNewFiles] = useState([]);
  const [toRemove, setToRemove] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchHall = async () => {
      try {
        const { data } = await API.get('/admin/hall');
        const h = data.data;
        setHall({
          name:        h.name        || '',
          description: h.description || '',
          price:       String(h.price    || ''),
          capacity:    String(h.capacity || ''),
          amenities:   h.amenities?.join(', ') || '',
        });
        const existing = (h.images || []).map(img => ({
          url:      img.url,
          isNew:    false,
          publicId: img.publicId || '',
        }));
        setPreviews(existing);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchHall();
  }, []);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const combined = [...newFiles, ...files].slice(0, 5);
    setNewFiles(combined);
    const newPreviews = combined.map(f => ({ url: URL.createObjectURL(f), isNew: true }));
    const existingPreviews = previews.filter(p => !p.isNew);
    setPreviews([...existingPreviews, ...newPreviews]);
  };

  const removePreview = (idx) => {
    const item = previews[idx];
    if (!item.isNew && item.publicId) {
      setToRemove(prev => [...prev, item.publicId]);
    } else if (item.isNew) {
      const remaining = previews.filter((_, i) => i !== idx);
      const newOnly   = remaining.filter(p => p.isNew);
      setNewFiles(newFiles.slice(0, newOnly.length));
    }
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name',        hall.name);
      fd.append('description', hall.description);
      fd.append('price',       hall.price);
      fd.append('capacity',    hall.capacity);
      fd.append('amenities',   hall.amenities);
      if (toRemove.length > 0) {
        fd.append('removeImages', JSON.stringify(toRemove));
      }
      newFiles.forEach(f => fd.append('images', f));

      const { data } = await API.put('/admin/hall', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Hall configuration saved!');

      // Refresh previews from response
      const updatedImages = (data.data.images || []).map(img => ({
        url: img.url, isNew: false, publicId: img.publicId || '',
      }));
      setPreviews(updatedImages);
      setNewFiles([]);
      setToRemove([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  if (loading) return <div className="spinner-overlay"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Wedding Hall Configuration</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left: Form */}
        <div className="card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Hall Name</label>
              <input className="form-control" value={hall.name} onChange={e => setHall({ ...hall, name: e.target.value })} placeholder="e.g. Green Hilton Grand Wedding Hall" />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" rows={4} value={hall.description} onChange={e => setHall({ ...hall, description: e.target.value })} placeholder="Describe the hall, features, and atmosphere..." />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Price (PKR/event)</label>
                <input type="number" className="form-control" value={hall.price} min="0" onChange={e => setHall({ ...hall, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Max Capacity</label>
                <input type="number" className="form-control" value={hall.capacity} min="1" onChange={e => setHall({ ...hall, capacity: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label>Amenities <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>(comma-separated)</span></label>
              <input className="form-control" value={hall.amenities} onChange={e => setHall({ ...hall, amenities: e.target.value })} placeholder="Stage, Sound System, Lighting, Catering Kitchen..." />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiSave /> {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </form>
        </div>

        {/* Right: Image Management */}
        <div className="card" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiImage /> Hall Photos
          </h3>

          {previews.length > 0 ? (
            <div className="image-preview-grid" style={{ marginBottom: '1rem' }}>
              {previews.map((img, idx) => (
                <div key={idx} className="image-preview-item">
                  <img src={img.url} alt={`hall-${idx}`} />
                  <button
                    type="button"
                    className="image-remove-btn"
                    onClick={() => removePreview(idx)}
                    title="Remove image"
                  >
                    <FiX size={12} />
                  </button>
                  {img.isNew && <span className="image-new-badge">New</span>}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--bg-inset)', borderRadius: 8, marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <FiImage size={36} style={{ marginBottom: '0.5rem', opacity: 0.4 }} />
              <p style={{ fontSize: '0.9rem' }}>No photos uploaded yet</p>
            </div>
          )}

          <div
            className="file-upload-zone"
            onClick={() => fileInputRef.current?.click()}
          >
            <FiUpload size={22} />
            <p>Click to upload hall photos</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>JPG, PNG, WebP — max 5 images</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          {newFiles.length > 0 && (
            <p style={{ fontSize: '0.82rem', color: 'var(--primary-500)', marginTop: '0.75rem', textAlign: 'center' }}>
              {newFiles.length} new photo{newFiles.length > 1 ? 's' : ''} ready to upload — click "Save Configuration" to apply.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
