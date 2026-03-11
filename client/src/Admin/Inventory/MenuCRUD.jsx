import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

const categories = ['appetizers', 'main-course', 'bbq', 'rice', 'beverages', 'desserts', 'pakistani-specials'];

export default function MenuCRUD() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'main-course' });

  const fetchItems = async () => {
    try { const { data } = await API.get('/admin/menu'); setItems(data.data); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchItems(); }, []);

  const resetForm = () => { setForm({ name: '', description: '', price: '', category: 'main-course' }); setEditing(null); setShowForm(false); };

  const handleEdit = (item) => {
    setForm({ name: item.name, description: item.description, price: String(item.price), category: item.category });
    setEditing(item._id); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await API.put(`/admin/menu/${editing}`, form); toast.success('Updated!'); }
      else { await API.post('/admin/menu', form); toast.success('Created!'); }
      resetForm(); fetchItems();
    } catch (err) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await API.delete(`/admin/menu/${id}`); toast.success('Deleted'); fetchItems(); } catch (err) { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Menu Management</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}><FiPlus /> {showForm ? 'Cancel' : 'Add Item'}</button>
      </div>
      {showForm && (
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group"><label>Name *</label><input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
              <div className="form-group"><label>Category *</label>
                <select className="form-control" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label>Description</label><input className="form-control" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
            <div className="form-group"><label>Price (PKR) *</label><input type="number" className="form-control" required value={form.price} onChange={e => setForm({...form, price: e.target.value})} /></div>
            <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
          </form>
        </div>
      )}
      {loading ? <div className="spinner-overlay"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map(item => (
                <tr key={item._id}>
                  <td><strong>{item.name}</strong><br/><span style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{item.description}</span></td>
                  <td style={{ textTransform: 'capitalize' }}>{item.category?.replace('-', ' ')}</td>
                  <td>PKR {item.price}</td>
                  <td><span className={`badge ${item.isAvailable ? 'badge-success' : 'badge-danger'}`}>{item.isAvailable ? 'Yes' : 'No'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(item)}><FiEdit2 /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-pink-700)' }} onClick={() => handleDelete(item._id)}><FiTrash2 /></button>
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
