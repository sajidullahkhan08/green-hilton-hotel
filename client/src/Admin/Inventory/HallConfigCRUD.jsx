import { useState, useEffect } from 'react';
import { FiSave } from 'react-icons/fi';
import API from '../../api';
import toast from 'react-hot-toast';

export default function HallConfigCRUD() {
  const [hall, setHall] = useState({ name: '', description: '', price: '', capacity: '', amenities: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get('/admin/hall');
        const h = data.data;
        setHall({ name: h.name, description: h.description, price: String(h.price), capacity: String(h.capacity), amenities: h.amenities?.join(', ') || '' });
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put('/admin/hall', hall);
      toast.success('Hall configuration updated!');
    } catch (err) { toast.error('Update failed'); }
  };

  if (loading) return <div className="spinner-overlay"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header"><h1>Wedding Hall Configuration</h1></div>
      <div className="card" style={{ padding: '2rem', maxWidth: 700 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Hall Name</label><input className="form-control" value={hall.name} onChange={e => setHall({...hall, name: e.target.value})} /></div>
          <div className="form-group"><label>Description</label><textarea className="form-control" value={hall.description} onChange={e => setHall({...hall, description: e.target.value})} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group"><label>Price (PKR)</label><input type="number" className="form-control" value={hall.price} onChange={e => setHall({...hall, price: e.target.value})} /></div>
            <div className="form-group"><label>Max Capacity</label><input type="number" className="form-control" value={hall.capacity} onChange={e => setHall({...hall, capacity: e.target.value})} /></div>
          </div>
          <div className="form-group"><label>Amenities (comma-separated)</label><input className="form-control" value={hall.amenities} onChange={e => setHall({...hall, amenities: e.target.value})} /></div>
          <button type="submit" className="btn btn-primary"><FiSave /> Save Changes</button>
        </form>
      </div>
    </div>
  );
}
