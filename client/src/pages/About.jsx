import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { ABOUT_FALLBACK, GALLERY_FALLBACK } from '../data/hotel';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import PageLoader from '../components/ui/Loader';
import Plaque from '../components/ui/Plaque';
import Reveal from '../components/ui/Reveal';
import SectionHead from '../components/ui/SectionHead';

export default function About() {
  usePageTitle('About the house');
  const [content, setContent] = useState(null);
  const [plate, setPlate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [contentResult, galleryResult] = await Promise.allSettled([
        API.get('/content/about'),
        API.get('/gallery'),
      ]);

      if (cancelled) return;

      if (contentResult.status === 'fulfilled') {
        setContent(contentResult.value.data.data?.content || ABOUT_FALLBACK);
      } else {
        setContent(ABOUT_FALLBACK);
        setOffline(true);
      }

      if (galleryResult.status === 'fulfilled') {
        const images = galleryResult.value.data.data || [];
        setPlate(images.find((image) => image.category === 'exterior' || image.category === 'views') || images[0] || GALLERY_FALLBACK[0]);
      } else {
        setPlate(GALLERY_FALLBACK[0]);
        setOffline(true);
      }

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <PageLoader label="Opening the ledger" />;

  if (!content) {
    return (
      <section className="section">
        <div className="shell stack">
          <p className="eyebrow">The property</p>
          <h1 className="display-4">The house is here. The page is not.</h1>
          <p className="ink-muted">This page could not be loaded right now.</p>
          <Link to="/" className="btn btn--pine" style={{ justifySelf: 'start' }}>
            Back to the house
          </Link>
        </div>
      </section>
    );
  }

  const paragraphs = content.paragraphs || [];
  const principles = content.principles || [];

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">{content.eyebrow || 'The property'}</p>
            <h1>{content.title}</h1>
          </div>
          <div className="page-head__aside">
            <span className="mono">Coordinates</span>
            <strong>N 34°46′ E 72°50′</strong>
          </div>
        </div>
      </header>

      {offline && (
        <div className="shell" style={{ paddingTop: '1.5rem' }}>
          <div className="notice" role="status">
            <Icon name="info" />
            <span>Live page data is unavailable. Showing the house record saved with the site.</span>
          </div>
        </div>
      )}

      <section className="section">
        <div className="shell">
          <div className="about-grid">
            <div>
              {paragraphs[0] && <p className="lead">{paragraphs[0]}</p>}
              <div className="prose" style={{ marginTop: '1.5rem' }}>
                {paragraphs.slice(1).map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              <div className="about-quote" style={{ marginTop: 'clamp(2rem, 5vw, 3.5rem)' }}>
                <blockquote>
                  “The road comes up from the valley and the house sits at the top of it. Guests
                  arrive from the main road; the light arrives from the other side.”
                </blockquote>
                <cite>The house on the hill · Shangla</cite>
              </div>
            </div>

            <div className="about-grid__figure">
              <ImagePlate
                src={plate?.imageUrl}
                alt={plate?.alt || plate?.caption || 'Green Hilton Hotel at Shangla Top'}
                ratio="tall"
                fallbackLabel="The house · field plate"
              />
              <div className="about-grid__plate">
                <span className="mono">Shangla Top · 6,500 ft</span>
              </div>
              <div style={{ marginTop: '1.25rem' }}>
                <Plaque />
              </div>
            </div>
          </div>
        </div>
      </section>

      {principles.length > 0 && (
        <section className="section section--tight" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="shell">
            <SectionHead
              eyebrow="How the house is run"
              title="Three things the house keeps to."
            />
            <div className="principles">
              {principles.map((principle) => (
                <Reveal className="principle" key={principle.title}>
                  <h3>{principle.title}</h3>
                  <p>{principle.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--tight">
        <div className="shell cta-band__inner">
          <div>
            <h2>The only way to know the house is to sleep in it.</h2>
            <p>Rooms are few by design. The register opens a year ahead and closes when the house is full.</p>
          </div>
          <div className="cta-band__actions">
            <Link to="/booking" className="btn btn--signal">
              Check dates <Icon name="arrowRight" />
            </Link>
            <Link to="/gallery" className="btn btn--ghost">
              See the plates
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
