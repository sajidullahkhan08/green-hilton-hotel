import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

export default function FlatsCRUD() {
  const [flats, setFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', capacity: '', amenities: '' });

  const fetchFlats = async () => {
    try {
      const { data } = await API.get('/admin/flats');
      setFlats(data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchFlats(); }, []);

  const resetForm = () => { setForm({ name: '', description: '', price: '', capacity: '', amenities: '' }); setEditing(null); setShowForm(false); };

  const handleEdit = (flat) => {
    setForm({ name: flat.name, description: flat.description, price: String(flat.price), capacity: String(flat.capacity), amenities: flat.amenities?.join(', ') || '' });
    setEditing(flat._id); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await API.put(`/admin/flats/${editing}`, form); toast.success('Flat updated!'); }
      else { await API.post('/admin/flats', form); toast.success('Flat created!'); }
      resetForm(); fetchFlats();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this flat?')) return;
    try { await API.delete(`/admin/flats/${id}`); toast.success('Flat deleted'); fetchFlats(); }
    catch (err) { toast.error('Delete failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Flats Management</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          <FiPlus /> {showForm ? 'Cancel' : 'Add Flat'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editing ? 'Edit Flat' : 'Add New Flat'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Name *</label><input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="form-group"><label>Description *</label><textarea className="form-control" required value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group"><label>Price (PKR/night) *</label><input type="number" className="form-control" required value={form.price} onChange={e => setForm({...form, price: e.target.value})} /></div>
              <div className="form-group"><label>Capacity *</label><input type="number" className="form-control" required value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} /></div>
            </div>
            <div className="form-group"><label>Amenities (comma-separated)</label><input className="form-control" value={form.amenities} onChange={e => setForm({...form, amenities: e.target.value})} /></div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
              <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="spinner-overlay"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Price</th><th>Capacity</th><th>Amenities</th><th>Actions</th></tr></thead>
            <tbody>
              {flats.map(f => (
                <tr key={f._id}>
                  <td><strong>{f.name}</strong></td>
                  <td>PKR {f.price?.toLocaleString()}</td>
                  <td>{f.capacity}</td>
                  <td><div className="amenities">{f.amenities?.slice(0, 3).map((a, i) => <span key={i} className="amenity-tag">{a}</span>)}</div></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(f)}><FiEdit2 /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-pink-700)' }} onClick={() => handleDelete(f._id)}><FiTrash2 /></button>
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
