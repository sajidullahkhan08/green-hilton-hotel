import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { LoadingBlock } from '../components/ui/Loader';

const DEFAULTS = {
  about: {
    eyebrow: 'The property',
    title: 'A mountain house at Shangla Top',
    paragraphs: [
      'Green Hilton Hotel sits where the Karakoram foothills soften into pine forest — six thousand five hundred feet above the sea, with the Swat valley falling away below.',
      'The building was raised by local masons in dressed stone. Rooms face the ridgeline; the wedding hall opens to the same view. Breakfast is served when the light arrives.',
    ],
    principles: [
      { title: 'Quiet', body: 'No piped music in the corridors. No screens in the dining room. The mountain is the programme.' },
      { title: 'Local', body: 'Produce from Shangla farms, staff from Shangla families, cedar and stone from the surrounding slopes.' },
      { title: 'Honest', body: 'One rate card, deposits verified by hand, and no surprise charges at check-out.' },
    ],
  },
  contact: {
    address: 'Shangla Top, Shangla, Khyber Pakhtunkhwa, Pakistan',
    phone: '03481093662',
    email: 'reservations@greenhilton.pk',
    hours: 'Reception open 24 hours',
    coordinates: { latitude: 34.7685, longitude: 72.8381, elevation: '6,500 ft' },
  },
};

const emptyAbout = {
  eyebrow: '',
  title: '',
  paragraphs: '',
  principles: [],
};

const emptyContact = {
  address: '',
  phone: '',
  email: '',
  hours: '',
  latitude: '',
  longitude: '',
  elevation: '',
};

export default function StaticContentModule() {
  usePageTitle('Page content');
  const [page, setPage] = useState('about');
  const [draft, setDraft] = useState(emptyAbout);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get(`/admin/content/${page}`);
        if (cancelled) return;

        const content = data.data?.content || DEFAULTS[page];

        if (page === 'about') {
          setDraft({
            eyebrow: content.eyebrow || '',
            title: content.title || '',
            paragraphs: (content.paragraphs || []).join('\n\n'),
            principles: (content.principles || []).map((principle) => ({
              title: principle.title || '',
              body: principle.body || '',
            })),
          });
        } else {
          setDraft({
            address: content.address || '',
            phone: content.phone || '',
            email: content.email || '',
            hours: content.hours || '',
            latitude: content.coordinates?.latitude ?? '',
            longitude: content.coordinates?.longitude ?? '',
            elevation: content.coordinates?.elevation || '',
          });
        }
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'That page content could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const switchPage = (next) => {
    setPage(next);
    setDraft(next === 'about' ? emptyAbout : emptyContact);
  };

  const update = (field) => (event) => {
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  const updatePrinciple = (index, field) => (event) => {
    setDraft((current) => ({
      ...current,
      principles: current.principles.map((principle, position) =>
        position === index ? { ...principle, [field]: event.target.value } : principle
      ),
    }));
  };

  const addPrinciple = () => {
    setDraft((current) => ({
      ...current,
      principles: [...current.principles, { title: '', body: '' }],
    }));
  };

  const removePrinciple = (index) => {
    setDraft((current) => ({
      ...current,
      principles: current.principles.filter((principle, position) => position !== index),
    }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);

    const content =
      page === 'about'
        ? {
            eyebrow: draft.eyebrow.trim(),
            title: draft.title.trim(),
            paragraphs: draft.paragraphs
              .split(/\n\s*\n/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean),
            principles: draft.principles
              .map((principle) => ({
                title: principle.title.trim(),
                body: principle.body.trim(),
              }))
              .filter((principle) => principle.title || principle.body),
          }
        : {
            address: draft.address.trim(),
            phone: draft.phone.trim(),
            email: draft.email.trim(),
            hours: draft.hours.trim(),
            coordinates: {
              latitude: Number(draft.latitude) || 0,
              longitude: Number(draft.longitude) || 0,
              elevation: draft.elevation.trim(),
            },
          };

    try {
      await API.put(`/admin/content/${page}`, { content });
      toast.success(page === 'about' ? 'About page saved' : 'Contact details saved');
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That page content could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Page content.</h1>
          <p>The words on the About page and the contact details shown across the site.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Content page" style={{ marginBottom: '1.25rem' }}>
        <button
          type="button"
          role="tab"
          id="content-tab-about"
          aria-selected={page === 'about'}
          aria-controls="content-panel"
          className="tab"
          onClick={() => switchPage('about')}
        >
          About page
        </button>
        <button
          type="button"
          role="tab"
          id="content-tab-contact"
          aria-selected={page === 'contact'}
          aria-controls="content-panel"
          className="tab"
          onClick={() => switchPage('contact')}
        >
          Contact details
        </button>
      </div>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      <div id="content-panel" role="tabpanel" aria-labelledby={`content-tab-${page}`}>
        {loading ? (
          <LoadingBlock label="Reading the page copy" />
        ) : (
          <form className="admin-panel" onSubmit={save}>
            <div className="admin-panel__head">
              <h2 className="admin-panel__title">{page === 'about' ? 'About the house' : 'Reaching the hotel'}</h2>
              <span className="admin-panel__meta">{page === 'about' ? 'Editorial copy' : 'Used site-wide'}</span>
            </div>
            <div className="admin-panel__body">
              {page === 'about' ? (
                <div className="editor-grid">
                  <div className="form-grid">
                    <Field label="Eyebrow" htmlFor="content-eyebrow" hint="Small label above the headline.">
                      <input id="content-eyebrow" className="field__control" value={draft.eyebrow} onChange={update('eyebrow')} />
                    </Field>
                    <Field label="Headline" htmlFor="content-title">
                      <input id="content-title" className="field__control" value={draft.title} onChange={update('title')} />
                    </Field>
                    <Field
                      label="Story"
                      htmlFor="content-paragraphs"
                      className="field--full"
                      hint="Separate paragraphs with a blank line."
                    >
                      <textarea
                        id="content-paragraphs"
                        className="field__control"
                        rows={8}
                        value={draft.paragraphs}
                        onChange={update('paragraphs')}
                      />
                    </Field>
                  </div>

                  <div>
                    <div className="admin-panel__head" style={{ padding: '0 0 0.6rem', border: 0 }}>
                      <h3 className="admin-panel__title">Principles</h3>
                      <button type="button" className="btn btn--quiet btn--sm" onClick={addPrinciple}>
                        <Icon name="plus" size={13} />
                        Add
                      </button>
                    </div>
                    <div className="editor-grid">
                      {draft.principles.length === 0 && (
                        <p className="admin-panel__meta">No principles yet. Add the first one.</p>
                      )}
                      {draft.principles.map((principle, index) => (
                        <div className="editor-principle" key={index}>
                          <Field label="Title" htmlFor={`principle-title-${index}`}>
                            <input
                              id={`principle-title-${index}`}
                              className="field__control"
                              value={principle.title}
                              onChange={updatePrinciple(index, 'title')}
                            />
                          </Field>
                          <Field label="Line" htmlFor={`principle-body-${index}`}>
                            <input
                              id={`principle-body-${index}`}
                              className="field__control"
                              value={principle.body}
                              onChange={updatePrinciple(index, 'body')}
                            />
                          </Field>
                          <button
                            type="button"
                            className="btn btn--quiet btn--sm"
                            onClick={() => removePrinciple(index)}
                            aria-label={`Remove principle ${principle.title || index + 1}`}
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="form-grid">
                  <Field label="Street address" htmlFor="content-address" className="field--full">
                    <input id="content-address" className="field__control" value={draft.address} onChange={update('address')} />
                  </Field>
                  <Field label="Phone" htmlFor="content-phone">
                    <input id="content-phone" className="field__control" value={draft.phone} onChange={update('phone')} />
                  </Field>
                  <Field label="Email" htmlFor="content-email">
                    <input id="content-email" className="field__control" type="email" value={draft.email} onChange={update('email')} />
                  </Field>
                  <Field label="Reception hours" htmlFor="content-hours" className="field--full">
                    <input id="content-hours" className="field__control" value={draft.hours} onChange={update('hours')} />
                  </Field>
                  <Field label="Latitude" htmlFor="content-latitude" hint="Decimal degrees.">
                    <input
                      id="content-latitude"
                      className="field__control"
                      type="number"
                      step="0.0001"
                      value={draft.latitude}
                      onChange={update('latitude')}
                    />
                  </Field>
                  <Field label="Longitude" htmlFor="content-longitude">
                    <input
                      id="content-longitude"
                      className="field__control"
                      type="number"
                      step="0.0001"
                      value={draft.longitude}
                      onChange={update('longitude')}
                    />
                  </Field>
                  <Field label="Elevation" htmlFor="content-elevation">
                    <input id="content-elevation" className="field__control" value={draft.elevation} onChange={update('elevation')} />
                  </Field>
                </div>
              )}

              <div className="admin-actions" style={{ marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn--pine" disabled={saving}>
                  {saving ? 'Saving…' : 'Save page'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
