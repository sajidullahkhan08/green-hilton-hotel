import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

export default function UsersModule() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'receptionist' });

  const fetchUsers = async () => {
    try { const { data } = await API.get('/admin/users'); setUsers(data.data); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchUsers(); }, []);

  const resetForm = () => { setForm({ name: '', email: '', phone: '', password: '', role: 'receptionist' }); setEditing(null); setShowForm(false); };

  const handleEdit = (user) => {
    setForm({ name: user.name, email: user.email, phone: user.phone, password: '', role: user.role });
    setEditing(user._id); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const { password, ...updateData } = form;
        await API.put(`/admin/users/${editing}`, updateData);
        toast.success('User updated!');
      } else {
        await API.post('/admin/users', form);
        toast.success('User created!');
      }
      resetForm(); fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete user?')) return;
    try { await API.delete(`/admin/users/${id}`); toast.success('Deleted'); fetchUsers(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const roleBadge = (role) => {
    const map = { owner: 'badge-danger', manager: 'badge-warning', receptionist: 'badge-info', guest: 'badge-success' };
    return <span className={`badge ${map[role]}`}>{role}</span>;
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>User Management</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}><FiPlus /> {showForm ? 'Cancel' : 'Add Staff'}</button>
      </div>
      {showForm && (
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editing ? 'Edit User' : 'Create Staff Account'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group"><label>Name *</label><input className="form-control" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
              <div className="form-group"><label>Role *</label>
                <select className="form-control" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="receptionist">Receptionist</option><option value="manager">Manager</option><option value="owner">Owner</option>
                </select>
              </div>
            </div>
            <div className="form-group"><label>Email *</label><input type="email" className="form-control" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
            <div className="form-group"><label>Phone *</label><input className="form-control" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
            {!editing && <div className="form-group"><label>Password *</label><input type="password" className="form-control" required minLength="6" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></div>}
            <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'} User</button>
          </form>
        </div>
      )}
      {loading ? <div className="spinner-overlay"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td style={{ fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(u)}><FiEdit2 /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-pink-700)' }} onClick={() => handleDelete(u._id)}><FiTrash2 /></button>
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
