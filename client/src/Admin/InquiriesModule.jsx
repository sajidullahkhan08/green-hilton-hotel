import { useState, useEffect } from 'react';
import API from '../api';
import toast from 'react-hot-toast';

export default function InquiriesModule() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchInquiries = async () => {
    try {
      const params = {};
      if (filter) params.status = filter;
      const { data } = await API.get('/admin/inquiries', { params });
      setInquiries(data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchInquiries(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/admin/inquiries/${id}`, { status });
      toast.success(`Status updated to ${status}`);
      fetchInquiries();
    } catch (err) { toast.error('Failed'); }
  };

  const statusBadge = (status) => {
    const map = { 'new': 'badge-warning', 'in-progress': 'badge-info', 'resolved': 'badge-success' };
    return <span className={`badge ${map[status]}`}>{status}</span>;
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Inquiries</h1>
        <select className="form-control" value={filter} onChange={e => { setFilter(e.target.value); setLoading(true); }} style={{ width: 'auto' }}>
          <option value="">All</option><option value="new">New</option><option value="in-progress">In Progress</option><option value="resolved">Resolved</option>
        </select>
      </div>
      {loading ? <div className="spinner-overlay"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Contact</th><th>Type</th><th>Message</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {inquiries.length === 0 ? <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '2rem' }}>No inquiries</td></tr> :
              inquiries.map(inq => (
                <tr key={inq._id}>
                  <td><strong>{inq.name}</strong></td>
                  <td><div style={{ fontSize: '0.85rem' }}>{inq.email}<br />{inq.phone}</div></td>
                  <td style={{ textTransform: 'capitalize' }}>{inq.serviceType}</td>
                  <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inq.message}</td>
                  <td style={{ fontSize: '0.85rem' }}>{new Date(inq.createdAt).toLocaleDateString()}{inq.eventDate && <br />}{inq.eventDate && `Event: ${new Date(inq.eventDate).toLocaleDateString()}`}</td>
                  <td>{statusBadge(inq.status)}</td>
                  <td>
                    <select className="form-control" value={inq.status} onChange={e => updateStatus(inq._id, e.target.value)} style={{ width: 'auto', padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}>
                      <option value="new">New</option><option value="in-progress">In Progress</option><option value="resolved">Resolved</option>
                    </select>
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
