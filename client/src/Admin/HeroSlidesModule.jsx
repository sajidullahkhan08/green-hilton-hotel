import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import { LoadingBlock } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';

const EMPTY = {
  eyebrow: '',
  title: '',
  subtitle: '',
  caption: '',
  order: '0',
  isActive: true,
};

export default function HeroSlidesModule() {
  usePageTitle('Hero slides');
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [savingEdit, setSavingEdit] = useState(false);
  const [togglingId, setTogglingId] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get('/admin/hero-slides');
        if (!cancelled) setSlides(data.data || []);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'The slides could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const updateForm = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitUpload = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!file) {
      toast.error('Choose a photo for the slide first.');
      return;
    }

    setUploading(true);
    setUploadErrors({});

    const body = new FormData();
    body.append('image', file);
    Object.entries(form).forEach(([key, value]) => body.append(key, value));

    try {
      await API.post('/admin/hero-slides', body);
      toast.success('Slide added to the home page');
      setForm(EMPTY);
      setFile(null);
      formElement.reset();
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setUploadErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'That slide could not be uploaded.'));
    } finally {
      setUploading(false);
    }
  };

  const openEdit = (slide) => {
    setEditing(slide);
    setEditForm({
      eyebrow: slide.eyebrow || '',
      title: slide.title || '',
      subtitle: slide.subtitle || '',
      caption: slide.caption || '',
      order: slide.order ?? 0,
      isActive: slide.isActive !== false,
    });
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    setSavingEdit(true);
    try {
      await API.put(`/admin/hero-slides/${editing._id}`, editForm);
      toast.success('Slide updated');
      setEditing(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Those slide details could not be saved.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleActive = async (slide) => {
    setTogglingId(slide._id);
    try {
      await API.put(`/admin/hero-slides/${slide._id}`, { isActive: !slide.isActive });
      setSlides((current) =>
        current.map((entry) => (entry._id === slide._id ? { ...entry, isActive: !slide.isActive } : entry))
      );
      toast.success(slide.isActive ? 'Slide paused' : 'Slide live again');
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'The slide could not be updated.'));
    } finally {
      setTogglingId('');
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      await API.delete(`/admin/hero-slides/${deleting._id}`);
      toast.success('Slide deleted');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That slide could not be deleted.'));
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Hero slides.</h1>
          <p>The opening plates on the home page. Paused slides stay in the record but leave the rotation.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
      </div>

      <section className="admin-panel" style={{ marginBottom: '1.25rem' }}>
        <div className="admin-panel__head">
          <h2 className="admin-panel__title">Add a slide</h2>
          <span className="admin-panel__meta">Wide images work best · up to 5 MB</span>
        </div>
        <div className="admin-panel__body">
          <form className="editor-grid" onSubmit={submitUpload}>
            <div className="form-grid">
              <Field label="Photo file" htmlFor="slide-file" error={uploadErrors.image}>
                <input
                  id="slide-file"
                  className="field__control"
                  type="file"
                  accept="image/*"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                  required
                />
              </Field>
              <Field label="Eyebrow" htmlFor="slide-eyebrow" optional>
                <input
                  id="slide-eyebrow"
                  className="field__control"
                  maxLength={80}
                  value={form.eyebrow}
                  onChange={updateForm('eyebrow')}
                />
              </Field>
              <Field label="Title" htmlFor="slide-title" optional>
                <input
                  id="slide-title"
                  className="field__control"
                  maxLength={120}
                  value={form.title}
                  onChange={updateForm('title')}
                />
              </Field>
              <Field label="Subtitle" htmlFor="slide-subtitle" optional>
                <input
                  id="slide-subtitle"
                  className="field__control"
                  maxLength={240}
                  value={form.subtitle}
                  onChange={updateForm('subtitle')}
                />
              </Field>
              <Field label="Caption" htmlFor="slide-caption" optional>
                <input
                  id="slide-caption"
                  className="field__control"
                  maxLength={240}
                  value={form.caption}
                  onChange={updateForm('caption')}
                />
              </Field>
              <Field label="Order" htmlFor="slide-order" hint="Lower numbers appear first.">
                <input
                  id="slide-order"
                  className="field__control"
                  type="number"
                  min="0"
                  max="999"
                  value={form.order}
                  onChange={updateForm('order')}
                />
              </Field>
              <label className="check field--full">
                <input type="checkbox" checked={form.isActive} onChange={updateForm('isActive')} />
                <span>Live on the home page</span>
              </label>
            </div>
            <div className="admin-actions">
              <button type="submit" className="btn btn--pine" disabled={uploading}>
                <Icon name="upload" size={14} />
                {uploading ? 'Uploading…' : 'Add slide'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the slides" />
      ) : slides.length === 0 ? (
        <EmptyState icon="layers" eyebrow="The home page" title="No slides yet.">
          The home page falls back to a single hero image until a slide is added.
        </EmptyState>
      ) : (
        <div className="admin-grid">
          {slides.map((slide) => (
            <article className="admin-card" key={slide._id}>
              <ImagePlate
                src={slide.imageUrl}
                alt={slide.caption || slide.title || 'Hero slide'}
                fallbackLabel="Hero plate"
                caption={slide.caption}
              />
              <div className="admin-card__body">
                <h2 className="admin-card__title">{slide.title || 'Untitled slide'}</h2>
                <p className="admin-card__meta">
                  {slide.eyebrow ? `${slide.eyebrow} · ` : ''}order {slide.order}
                </p>
                {slide.subtitle && <p className="admin-card__meta">{slide.subtitle}</p>}
                <div className="badge-row">
                  <span className={`badge badge--${slide.isActive ? 'confirmed' : 'cancelled'}`}>
                    <span className="badge__dot" aria-hidden="true" />
                    {slide.isActive ? 'Live' : 'Paused'}
                  </span>
                </div>
                <div className="admin-card__actions">
                  <button type="button" className="btn btn--quiet btn--sm" onClick={() => openEdit(slide)}>
                    <Icon name="edit" size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn--quiet btn--sm"
                    onClick={() => toggleActive(slide)}
                    disabled={togglingId === slide._id}
                  >
                    <Icon name={slide.isActive ? 'eye' : 'refresh'} size={13} />
                    {slide.isActive ? 'Pause' : 'Publish'}
                  </button>
                  <button type="button" className="btn btn--quiet btn--sm" onClick={() => setDeleting(slide)}>
                    <Icon name="trash" size={13} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Slide details"
        description="The photograph cannot be replaced here; add a new slide and pause this one."
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="slide-edit-form" className="btn btn--pine btn--sm" disabled={savingEdit}>
              {savingEdit ? 'Saving…' : 'Save slide'}
            </button>
          </div>
        }
      >
        {editing && (
          <form id="slide-edit-form" className="form-grid" onSubmit={saveEdit}>
            <Field label="Eyebrow" htmlFor="slide-edit-eyebrow">
              <input
                id="slide-edit-eyebrow"
                className="field__control"
                maxLength={80}
                value={editForm.eyebrow}
                onChange={(event) => setEditForm((current) => ({ ...current, eyebrow: event.target.value }))}
              />
            </Field>
            <Field label="Title" htmlFor="slide-edit-title">
              <input
                id="slide-edit-title"
                className="field__control"
                maxLength={120}
                value={editForm.title}
                onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))}
              />
            </Field>
            <Field label="Subtitle" htmlFor="slide-edit-subtitle" className="field--full">
              <input
                id="slide-edit-subtitle"
                className="field__control"
                maxLength={240}
                value={editForm.subtitle}
                onChange={(event) => setEditForm((current) => ({ ...current, subtitle: event.target.value }))}
              />
            </Field>
            <Field label="Caption" htmlFor="slide-edit-caption">
              <input
                id="slide-edit-caption"
                className="field__control"
                maxLength={240}
                value={editForm.caption}
                onChange={(event) => setEditForm((current) => ({ ...current, caption: event.target.value }))}
              />
            </Field>
            <Field label="Order" htmlFor="slide-edit-order">
              <input
                id="slide-edit-order"
                className="field__control"
                type="number"
                min="0"
                max="999"
                value={editForm.order}
                onChange={(event) => setEditForm((current) => ({ ...current, order: event.target.value }))}
              />
            </Field>
            <label className="check field--full">
              <input
                type="checkbox"
                checked={editForm.isActive}
                onChange={(event) => setEditForm((current) => ({ ...current, isActive: event.target.checked }))}
              />
              <span>Live on the home page</span>
            </label>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this slide?"
        description="The photograph is deleted from storage as well."
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeleting(null)}>
              Keep the slide
            </button>
            <button type="button" className="btn btn--danger btn--sm" onClick={confirmDelete} disabled={busyDelete}>
              {busyDelete ? 'Deleting…' : 'Delete slide'}
            </button>
          </div>
        }
      >
        <p style={{ color: 'var(--ink-muted)' }}>Pause a slide instead if you only want it out of rotation.</p>
      </Modal>
    </>
  );
}
