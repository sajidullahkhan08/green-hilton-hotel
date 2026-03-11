import { useState, useEffect } from 'react';
import { FiTrash2, FiUpload } from 'react-icons/fi';
import API from '../api';
import toast from 'react-hot-toast';

const categories = ['rooms', 'restaurant', 'hall', 'exterior', 'views', 'other'];

export default function GalleryModule() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('other');

  const fetchImages = async () => {
    try { const { data } = await API.get('/admin/gallery'); setImages(data.data); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchImages(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('caption', caption);
      formData.append('category', category);
      await API.post('/admin/gallery', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Image uploaded!');
      setCaption('');
      fetchImages();
    } catch (err) { toast.error('Upload failed'); }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete image?')) return;
    try { await API.delete(`/admin/gallery/${id}`); toast.success('Deleted'); fetchImages(); } catch (err) { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header"><h1>Gallery Management</h1></div>

      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Upload New Image</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Caption</label>
            <input className="form-control" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Image description..." />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
              {categories.map(c => <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>)}
            </select>
          </div>
          <label className="btn btn-primary" style={{ cursor: 'pointer', marginBottom: 0 }}>
            <FiUpload /> {uploading ? 'Uploading...' : 'Upload'}
            <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
        </div>
      </div>

      {loading ? <div className="spinner-overlay"><div className="spinner" /></div> : (
        <div className="gallery-grid">
          {images.map(img => (
            <div key={img._id} style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <img src={img.imageUrl} alt={img.caption} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
              <div style={{ padding: '0.75rem', background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 500 }}>{img.caption || 'No caption'}</p>
                  <span className="badge badge-info" style={{ marginTop: '0.25rem' }}>{img.category}</span>
                </div>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-pink-700)' }} onClick={() => handleDelete(img._id)}><FiTrash2 /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
