import { useState, useEffect } from 'react';
import { FiSave } from 'react-icons/fi';
import API from '../api';
import toast from 'react-hot-toast';

export default function StaticContentModule() {
  const [page, setPage] = useState('about');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/admin/content/${page}`);
      setContent(data.data?.content ? JSON.stringify(data.data.content, null, 2) : '{}');
    } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchContent(); }, [page]);

  const handleSave = async () => {
    try {
      const parsed = JSON.parse(content);
      await API.put(`/admin/content/${page}`, { content: parsed });
      toast.success('Content saved!');
    } catch (err) {
      if (err instanceof SyntaxError) toast.error('Invalid JSON format');
      else toast.error('Save failed');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>Static Content Editor</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className={`btn ${page === 'about' ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setPage('about')}>About Page</button>
          <button className={`btn ${page === 'contact' ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setPage('contact')}>Contact Page</button>
        </div>
      </div>
      <div className="card" style={{ padding: '2rem' }}>
        <p style={{ color: 'var(--gray-500)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Edit the content as JSON. The structure depends on the page. Changes will be reflected on the public site immediately.
        </p>
        {loading ? <div className="spinner-overlay"><div className="spinner" /></div> : (
          <>
            <textarea className="form-control" value={content} onChange={e => setContent(e.target.value)} style={{ minHeight: 400, fontFamily: 'monospace', fontSize: '0.9rem' }} />
            <button className="btn btn-primary" onClick={handleSave} style={{ marginTop: '1rem' }}><FiSave /> Save Content</button>
          </>
        )}
      </div>
    </div>
  );
}
