import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

export default function RoomsCRUD() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', capacity: '', amenities: '', roomNumber: '' });

  const fetchRooms = async () => {
    try {
      const { data } = await API.get('/admin/rooms');
      setRooms(data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchRooms(); }, []);

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', capacity: '', amenities: '', roomNumber: '' });
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (room) => {
    setForm({
      name: room.name,
      description: room.description,
      price: String(room.price),
      capacity: String(room.capacity),
      amenities: room.amenities?.join(', ') || '',
      roomNumber: room.roomNumber || '',
    });
    setEditing(room._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await API.put(`/admin/rooms/${editing}`, form);
        toast.success('Room updated!');
      } else {
        await API.post('/admin/rooms', form);
        toast.success('Room created!');
      }
      resetForm();
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await API.delete(`/admin/rooms/${id}`);
      toast.success('Room deleted');
      fetchRooms();
    } catch (err) {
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
          <h3 style={{ marginBottom: '1rem' }}>{editing ? 'Edit Room' : 'Add New Room'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Room Name *</label>
                <input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Room Number</label>
                <input className="form-control" value={form.roomNumber} onChange={e => setForm({...form, roomNumber: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea className="form-control" required value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Price (PKR/night) *</label>
                <input type="number" className="form-control" required value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Capacity *</label>
                <input type="number" className="form-control" required value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Amenities (comma-separated)</label>
              <input className="form-control" value={form.amenities} onChange={e => setForm({...form, amenities: e.target.value})} placeholder="WiFi, TV, AC, ..." />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'} Room</button>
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
              {rooms.map(r => (
                <tr key={r._id}>
                  <td><strong>{r.name}</strong></td>
                  <td>{r.roomNumber || '—'}</td>
                  <td>PKR {r.price?.toLocaleString()}</td>
                  <td>{r.capacity}</td>
                  <td><div className="amenities">{r.amenities?.slice(0, 3).map((a, i) => <span key={i} className="amenity-tag">{a}</span>)}</div></td>
                  <td><span className={`badge ${r.isAvailable ? 'badge-success' : 'badge-danger'}`}>{r.isAvailable ? 'Available' : 'Unavailable'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(r)}><FiEdit2 /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-pink-700)' }} onClick={() => handleDelete(r._id)}><FiTrash2 /></button>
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
