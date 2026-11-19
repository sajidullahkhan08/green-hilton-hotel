import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { GALLERY_FALLBACK } from '../data/hotel';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import Lightbox from '../components/ui/Lightbox';
import PageLoader from '../components/ui/Loader';

const CATEGORY_LABELS = {
  rooms: 'Rooms',
  restaurant: 'Kitchen',
  hall: 'Hall',
  exterior: 'The house',
  views: 'The valley',
  other: 'Around the house',
};

export default function Gallery() {
  usePageTitle('Gallery');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [filter, setFilter] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let cancelled = false;

    API.get('/gallery')
      .then(({ data }) => {
        if (!cancelled) setImages(data.data || []);
      })
      .catch(() => {
        if (!cancelled) {
          setImages(GALLERY_FALLBACK);
          setOffline(true);
          setError('');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const present = new Set(images.map((image) => image.category).filter(Boolean));
    return Object.keys(CATEGORY_LABELS).filter((key) => present.has(key));
  }, [images]);

  const visible = useMemo(
    () => (filter === 'all' ? images : images.filter((image) => image.category === filter)),
    [images, filter]
  );

  const chooseFilter = (value) => {
    setFilter(value);
    setLightboxIndex(null);
  };

  const lightboxImages = visible
    .filter((image) => image.imageUrl)
    .map((image) => ({
      url: image.imageUrl,
      alt: image.alt || image.caption || 'Green Hilton Hotel',
      caption: image.caption || CATEGORY_LABELS[image.category] || 'Green Hilton Hotel',
    }));

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">Plates from the hilltop</p>
            <h1>The house, the hall, the two valleys.</h1>
            <p className="lead page-head__lead">
              Photographs taken on the property, in the order a guest would meet them: the climb up
              from the main road, the gate, the courtyard, the view.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Plates on file</span>
            <strong>{String(images.length).padStart(2, '0')}</strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell">
          {offline && !loading && (
            <div className="notice" role="status" style={{ marginBottom: '1.5rem' }}>
              <Icon name="info" />
              <span>Live gallery data is unavailable. Showing the photographs saved with the site.</span>
            </div>
          )}
          {loading ? (
            <PageLoader label="Collecting the plates" />
          ) : error ? (
            <div className="form-error" role="alert">
              <Icon name="alert" />
              <span>{error}</span>
            </div>
          ) : images.length === 0 ? (
            <EmptyState eyebrow="Gallery" title="No photographs are on file yet.">
              The house is easier to see in person. Book a stay and we will show you the rest.
            </EmptyState>
          ) : (
            <>
              <div className="gallery-filters" role="group" aria-label="Filter photographs">
                <button
                  type="button"
                  className={`chip${filter === 'all' ? ' is-active' : ''}`}
                  aria-pressed={filter === 'all'}
                  onClick={() => chooseFilter('all')}
                >
                  Everything
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`chip${filter === category ? ' is-active' : ''}`}
                    aria-pressed={filter === category}
                    onClick={() => chooseFilter(category)}
                  >
                    {CATEGORY_LABELS[category]}
                  </button>
                ))}
              </div>

              <div className="gallery-grid">
                {visible.map((image, index) => {
                  const lightboxPosition = visible
                    .slice(0, index)
                    .filter((entry) => entry.imageUrl).length;
                  return (
                    <button
                      type="button"
                      className="gallery-item"
                      key={image._id}
                      onClick={() => setLightboxIndex(lightboxPosition)}
                      aria-label={`Open photo: ${image.caption || image.alt || CATEGORY_LABELS[image.category] || 'Hotel photograph'}`}
                    >
                      <img
                        src={image.imageUrl}
                        alt={image.alt || image.caption || ''}
                        loading={index < 4 ? 'eager' : 'lazy'}
                      />
                      <span className="gallery-item__caption">
                        <span>{image.caption || CATEGORY_LABELS[image.category] || 'The house'}</span>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="section section--tight" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="shell split">
          <div>
            <p className="eyebrow">Better in person</p>
            <h2 className="display-3">The photographs stop at the gate.</h2>
          </div>
          <div className="cluster">
            <Link to="/booking" className="btn btn--signal">
              Book a stay <Icon name="arrowRight" />
            </Link>
            <Link to="/rooms" className="btn btn--ghost">
              See the rooms
            </Link>
          </div>
        </div>
      </section>

      {lightboxIndex !== null && lightboxImages.length > 0 && (
        <Lightbox
          images={lightboxImages}
          index={Math.min(lightboxIndex, lightboxImages.length - 1)}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
