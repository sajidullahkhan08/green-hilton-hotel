import { useState, useEffect } from 'react';
import { FiCheck } from 'react-icons/fi';
import API from '../api';

export default function About() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const { data } = await API.get('/content/about');
        setContent(data.data?.content);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchContent();
  }, []);

  if (loading) return <div className="spinner-overlay" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>{content?.title || 'About Green Hilton Hotel'}</h1>
        <p>Discover the story behind our mountain retreat</p>
      </div>

      <div className="container section">
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.9, color: 'var(--gray-600)', marginBottom: '2rem', whiteSpace: 'pre-line' }}>
            {content?.body || 'Welcome to Green Hilton Hotel.'}
          </p>

          {content?.mission && (
            <div style={{ background: 'var(--gradient-primary)', color: 'white', padding: '2.5rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem', textAlign: 'center' }}>
              <h3 style={{ color: 'white', marginBottom: '0.75rem' }}>Our Mission</h3>
              <p style={{ fontSize: '1.1rem', opacity: 0.95 }}>{content.mission}</p>
            </div>
          )}

          {content?.features && (
            <div>
              <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>What We <span className="gradient-text">Offer</span></h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {content.features.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                    <FiCheck style={{ color: 'var(--primary-500)', fontSize: '1.25rem', flexShrink: 0 }} />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
