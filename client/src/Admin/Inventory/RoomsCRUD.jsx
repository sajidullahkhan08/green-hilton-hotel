import { useState, useEffect, useRef } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiUpload, FiX, FiImage } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', description: '', price: '', capacity: '', amenities: '', roomNumber: '' };

export default function RoomsCRUD() {
  const [rooms, setRooms]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [newFiles, setNewFiles]   = useState([]);       // File objects to upload
  const [previews, setPreviews]   = useState([]);       // { url, isNew, publicId? }
  const [toRemove, setToRemove]   = useState([]);       // publicIds to delete
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const fetchRooms = async () => {
    try {
      const { data } = await API.get('/admin/rooms');
      setRooms(data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchRooms(); }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditing(null);
    setShowForm(false);
    setNewFiles([]);
    setPreviews([]);
    setToRemove([]);
  };

  const handleEdit = (room) => {
    setForm({
      name:        room.name,
      description: room.description,
      price:       String(room.price),
      capacity:    String(room.capacity),
      amenities:   room.amenities?.join(', ') || '',
      roomNumber:  room.roomNumber || '',
    });
    // Populate existing image previews
    const existing = (room.images || []).map(img => ({
      url:      img.url,
      isNew:    false,
      publicId: img.publicId || '',
    }));
    setPreviews(existing);
    setNewFiles([]);
    setToRemove([]);
    setEditing(room._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const combined = [...newFiles, ...files].slice(0, 5); // max 5 images total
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
      // Remove from newFiles too
      const newPreviews = previews.filter((_, i) => i !== idx);
      const newOnly = newPreviews.filter(p => p.isNew);
      setNewFiles(newFiles.slice(0, newOnly.length));
    }
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name',        form.name);
      fd.append('description', form.description);
      fd.append('price',       form.price);
      fd.append('capacity',    form.capacity);
      fd.append('amenities',   form.amenities);
      fd.append('roomNumber',  form.roomNumber);
      if (toRemove.length > 0) {
        fd.append('removeImages', JSON.stringify(toRemove));
      }
      newFiles.forEach(f => fd.append('images', f));

      if (editing) {
        await API.put(`/admin/rooms/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Room updated!');
      } else {
        await API.post('/admin/rooms', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Room created!');
      }
      resetForm();
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room? This cannot be undone.')) return;
    try {
      await API.delete(`/admin/rooms/${id}`);
      toast.success('Room deleted');
      fetchRooms();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Rooms Management</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          <FiPlus /> {showForm ? 'Cancel' : 'Add Room'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.25rem' }}>{editing ? 'Edit Room' : 'Add New Room'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Room Name *</label>
                <input className="form-control" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Deluxe Mountain View Room" />
              </div>
              <div className="form-group">
                <label>Room Number</label>
                <input className="form-control" value={form.roomNumber} onChange={e => setForm({ ...form, roomNumber: e.target.value })} placeholder="e.g. 101" />
              </div>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea className="form-control" required rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the room, its views and features..." />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Price (PKR/night) *</label>
                <input type="number" className="form-control" required min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Capacity (persons) *</label>
                <input type="number" className="form-control" required min="1" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label>Amenities <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>(comma-separated)</span></label>
              <input className="form-control" value={form.amenities} onChange={e => setForm({ ...form, amenities: e.target.value })} placeholder="WiFi, TV, AC, Balcony, Room Service..." />
            </div>

            {/* ── Image Upload ── */}
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FiImage size={14} /> Room Photos <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>(up to 5 images)</span>
              </label>

              {previews.length > 0 && (
                <div className="image-preview-grid">
                  {previews.map((img, idx) => (
                    <div key={idx} className="image-preview-item">
                      <img src={img.url} alt={`preview-${idx}`} />
                      <button type="button" className="image-remove-btn" onClick={() => removePreview(idx)} title="Remove image">
                        <FiX size={12} />
                      </button>
                      {img.isNew && (
                        <span className="image-new-badge">New</span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div
                className="file-upload-zone"
                onClick={() => fileInputRef.current?.click()}
              >
                <FiUpload size={24} />
                <p>Click to upload room photos</p>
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
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : (editing ? 'Update Room' : 'Create Room')}
              </button>
              <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="spinner-overlay"><div className="spinner" /></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>#</th>
                <th>Price</th>
                <th>Capacity</th>
                <th>Amenities</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No rooms found</td></tr>
              ) : rooms.map(r => (
                <tr key={r._id}>
                  <td>
                    {r.images?.[0]?.url ? (
                      <img
                        src={r.images[0].url}
                        alt={r.name}
                        style={{ width: 60, height: 45, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border-color)' }}
                      />
                    ) : (
                      <div style={{ width: 60, height: 45, background: 'var(--bg-inset)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <FiImage size={16} />
                      </div>
                    )}
                  </td>
                  <td><strong>{r.name}</strong></td>
                  <td>{r.roomNumber || '—'}</td>
                  <td>PKR {r.price?.toLocaleString()}</td>
                  <td>{r.capacity}</td>
                  <td>
                    <div className="amenities">
                      {r.amenities?.slice(0, 3).map((a, i) => <span key={i} className="amenity-tag">{a}</span>)}
                      {r.amenities?.length > 3 && <span className="amenity-tag">+{r.amenities.length - 3}</span>}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${r.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                      {r.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-ghost btn-sm" title="Edit" onClick={() => handleEdit(r)}><FiEdit2 /></button>
                      <button className="btn btn-ghost btn-sm" title="Delete" style={{ color: 'var(--accent-pink)' }} onClick={() => handleDelete(r._id)}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
