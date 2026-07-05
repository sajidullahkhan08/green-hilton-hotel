import { useState, useEffect } from 'react';
import { FiMessageSquare, FiX, FiSend, FiClock, FiCheckCircle, FiAlertCircle, FiChevronDown, FiMail, FiPhone, FiCalendar } from 'react-icons/fi';
import API from '../api';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  'new':         { label: 'New',         cls: 'badge-warning',  icon: <FiAlertCircle /> },
  'in-progress': { label: 'In Progress', cls: 'badge-info',     icon: <FiClock /> },
  'resolved':    { label: 'Resolved',    cls: 'badge-success',  icon: <FiCheckCircle /> },
};

export default function InquiriesModule() {
  const [inquiries, setInquiries]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState('');
  const [selected, setSelected]     = useState(null); // current open inquiry
  const [response, setResponse]     = useState('');
  const [notes, setNotes]           = useState('');
  const [status, setStatus]         = useState('');
  const [saving, setSaving]         = useState(false);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter) params.status = filter;
      const { data } = await API.get('/admin/inquiries', { params });
      setInquiries(data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchInquiries(); }, [filter]);

  const openInquiry = (inq) => {
    setSelected(inq);
    setResponse(inq.staffResponse || '');
    setNotes(inq.staffNotes || '');
    setStatus(inq.status);
  };

  const closeModal = () => {
    setSelected(null);
    setResponse('');
    setNotes('');
    setStatus('');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await API.put(`/admin/inquiries/${selected._id}`, {
        status,
        staffNotes: notes,
        staffResponse: response,
      });
      toast.success('Inquiry updated successfully!');
      // Update local list
      setInquiries(prev => prev.map(i => i._id === selected._id ? data.data : i));
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  const badge = (s) => {
    const cfg = STATUS_CONFIG[s] || STATUS_CONFIG['new'];
    return (
      <span className={`badge ${cfg.cls}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
        {cfg.icon} {cfg.label}
      </span>
    );
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="admin-page-header">
        <h1>Inquiries</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {inquiries.length} {filter ? `${filter}` : 'total'}
          </span>
          <select
            className="form-control"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="">All Inquiries</option>
            <option value="new">New</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner-overlay"><div className="spinner" /></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Guest</th>
                <th>Contact</th>
                <th>Service</th>
                <th>Message Preview</th>
                <th>Date</th>
                <th>Status</th>
                <th>Response</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                    No inquiries found
                  </td>
                </tr>
              ) : inquiries.map(inq => (
                <tr key={inq._id}>
                  <td><strong>{inq.name}</strong></td>
                  <td>
                    <div style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <FiMail size={11} /> {inq.email}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
                        <FiPhone size={11} /> {inq.phone}
                      </span>
                    </div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{inq.serviceType}</td>
                  <td style={{ maxWidth: 220 }}>
                    <div style={{
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      fontSize: '0.88rem', color: 'var(--text-secondary)'
                    }}>
                      {inq.message}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <FiCalendar size={11} /> {new Date(inq.createdAt).toLocaleDateString()}
                    </div>
                    {inq.eventDate && (
                      <div style={{ marginTop: '0.2rem', color: 'var(--primary-500)', fontSize: '0.78rem' }}>
                        Event: {new Date(inq.eventDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td>{badge(inq.status)}</td>
                  <td>
                    {inq.staffResponse ? (
                      <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>✓ Replied</span>
                    ) : (
                      <span className="badge" style={{ background: 'var(--bg-inset)', color: 'var(--text-muted)', fontSize: '0.75rem' }}>Pending</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => openInquiry(inq)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}
                    >
                      <FiMessageSquare size={13} /> Respond
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Response Modal ── */}
      {selected && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-box"
            style={{ maxWidth: 680, width: '95%' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <FiMessageSquare /> Inquiry — {selected.name}
              </h3>
              <button className="modal-close" onClick={closeModal}><FiX /></button>
            </div>

            {/* Original Message */}
            <div className="inquiry-detail-card">
              <div className="inquiry-meta-row">
                <span><FiMail size={13} /> {selected.email}</span>
                <span><FiPhone size={13} /> {selected.phone}</span>
                <span style={{ textTransform: 'capitalize', color: 'var(--primary-500)', fontWeight: 600 }}>
                  {selected.serviceType}
                </span>
                {selected.eventDate && (
                  <span><FiCalendar size={13} /> Event: {new Date(selected.eventDate).toLocaleDateString()}</span>
                )}
                {selected.guestCount && (
                  <span>Guests: {selected.guestCount}</span>
                )}
              </div>
              <div className="inquiry-message-box">
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Guest's Message
                </p>
                <p style={{ lineHeight: 1.7, color: 'var(--text-primary)' }}>{selected.message}</p>
              </div>
              {selected.respondedAt && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Last replied {new Date(selected.respondedAt).toLocaleString()}
                  {selected.respondedBy?.name && ` by ${selected.respondedBy.name}`}
                </p>
              )}
            </div>

            {/* Status */}
            <div className="form-group" style={{ marginTop: '1.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FiChevronDown size={14} /> Update Status
              </label>
              <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
                <option value="new">New</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {/* Custom Response */}
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FiSend size={14} /> Response to Guest <span style={{ color: 'var(--primary-500)', fontSize: '0.8rem' }}>(visible to guest)</span>
              </label>
              <textarea
                className="form-control"
                rows={5}
                value={response}
                onChange={e => setResponse(e.target.value)}
                placeholder="Write a detailed response to the guest's inquiry. This message will be visible to them on their profile..."
              />
            </div>

            {/* Internal Notes */}
            <div className="form-group">
              <label style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Internal Staff Notes <span style={{ fontSize: '0.78rem' }}>(not visible to guest)</span>
              </label>
              <textarea
                className="form-control"
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Internal notes for staff..."
                style={{ fontSize: '0.88rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <FiSend size={14} /> {saving ? 'Saving...' : 'Save & Send Response'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
