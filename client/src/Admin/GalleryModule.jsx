import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { titleCase } from '../utils/format';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import ImagePlate from '../components/ui/ImagePlate';
import { LoadingBlock } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';

const CATEGORIES = ['rooms', 'restaurant', 'hall', 'exterior', 'views', 'other'];

const EMPTY_UPLOAD = { caption: '', alt: '', category: 'rooms', order: '0' };

export default function GalleryModule() {
  usePageTitle('Gallery');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [upload, setUpload] = useState(EMPTY_UPLOAD);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_UPLOAD);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get('/admin/gallery');
        if (!cancelled) setImages(data.data || []);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'The gallery could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const updateUpload = (field) => (event) => {
    setUpload((current) => ({ ...current, [field]: event.target.value }));
  };

  const submitUpload = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!file) {
      toast.error('Choose a photo to upload first.');
      return;
    }

    setUploading(true);
    setUploadErrors({});

    const body = new FormData();
    body.append('image', file);
    Object.entries(upload).forEach(([key, value]) => body.append(key, value));

    try {
      await API.post('/admin/gallery', body);
      toast.success('Photo added to the gallery');
      setUpload(EMPTY_UPLOAD);
      setFile(null);
      formElement.reset();
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setUploadErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'The photo could not be uploaded.'));
    } finally {
      setUploading(false);
    }
  };

  const openEdit = (image) => {
    setEditing(image);
    setEditForm({
      caption: image.caption || '',
      alt: image.alt || '',
      category: image.category || 'other',
      order: image.order ?? 0,
    });
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    setSavingEdit(true);
    try {
      await API.put(`/admin/gallery/${editing._id}`, editForm);
      toast.success('Photo details saved');
      setEditing(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Those details could not be saved.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      await API.delete(`/admin/gallery/${deleting._id}`);
      toast.success('Photo removed');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That photo could not be removed.'));
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>The gallery.</h1>
          <p>Photographs of the house, the hall and the valley. Guests see them in this order.</p>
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
          <h2 className="admin-panel__title">Add a photograph</h2>
          <span className="admin-panel__meta">JPG or PNG · up to 5 MB</span>
        </div>
        <div className="admin-panel__body">
          <form className="editor-grid" onSubmit={submitUpload}>
            <div className="form-grid">
              <Field label="Photo file" htmlFor="gallery-file" error={uploadErrors.image} hint="Landscape images crop best.">
                <input
                  id="gallery-file"
                  className="field__control"
                  type="file"
                  accept="image/*"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                  required
                />
              </Field>
              <Field label="Section" htmlFor="gallery-category">
                <select
                  id="gallery-category"
                  className="field__control"
                  value={upload.category}
                  onChange={updateUpload('category')}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {titleCase(category)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Caption" htmlFor="gallery-caption" optional>
                <input
                  id="gallery-caption"
                  className="field__control"
                  maxLength={200}
                  value={upload.caption}
                  onChange={updateUpload('caption')}
                />
              </Field>
              <Field label="Alt text" htmlFor="gallery-alt" optional hint="Describe the photo for screen readers.">
                <input
                  id="gallery-alt"
                  className="field__control"
                  maxLength={200}
                  value={upload.alt}
                  onChange={updateUpload('alt')}
                />
              </Field>
              <Field label="Order" htmlFor="gallery-order" hint="Lower numbers appear first.">
                <input
                  id="gallery-order"
                  className="field__control"
                  type="number"
                  min="0"
                  max="999"
                  value={upload.order}
                  onChange={updateUpload('order')}
                />
              </Field>
            </div>
            <div className="admin-actions">
              <button type="submit" className="btn btn--pine" disabled={uploading}>
                <Icon name="upload" size={14} />
                {uploading ? 'Uploading…' : 'Upload photo'}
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
        <LoadingBlock label="Reading the gallery" />
      ) : images.length === 0 ? (
        <EmptyState icon="image" eyebrow="The gallery" title="No photographs yet.">
          Upload the first plate above.
        </EmptyState>
      ) : (
        <div className="admin-grid">
          {images.map((image) => (
            <article className="admin-card" key={image._id}>
              <ImagePlate
                src={image.imageUrl}
                alt={image.alt || image.caption || 'Hotel photograph'}
                fallbackLabel="Gallery plate"
                caption={image.caption}
              />
              <div className="admin-card__body">
                <p className="admin-card__meta">
                  {titleCase(image.category)} · order {image.order}
                </p>
                {image.alt && <p className="admin-card__meta">Alt: {image.alt}</p>}
                <div className="admin-card__actions">
                  <button type="button" className="btn btn--quiet btn--sm" onClick={() => openEdit(image)}>
                    <Icon name="edit" size={13} />
                    Edit
                  </button>
                  <button type="button" className="btn btn--quiet btn--sm" onClick={() => setDeleting(image)}>
                    <Icon name="trash" size={13} />
                    Remove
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
        title="Photo details"
        description={editing?.caption || 'Set the section, caption and order for this photograph.'}
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="gallery-edit-form" className="btn btn--pine btn--sm" disabled={savingEdit}>
              {savingEdit ? 'Saving…' : 'Save details'}
            </button>
          </div>
        }
      >
        {editing && (
          <form id="gallery-edit-form" className="form-grid" onSubmit={saveEdit}>
            <Field label="Caption" htmlFor="gallery-edit-caption">
              <input
                id="gallery-edit-caption"
                className="field__control"
                maxLength={200}
                value={editForm.caption}
                onChange={(event) => setEditForm((current) => ({ ...current, caption: event.target.value }))}
              />
            </Field>
            <Field label="Alt text" htmlFor="gallery-edit-alt">
              <input
                id="gallery-edit-alt"
                className="field__control"
                maxLength={200}
                value={editForm.alt}
                onChange={(event) => setEditForm((current) => ({ ...current, alt: event.target.value }))}
              />
            </Field>
            <Field label="Section" htmlFor="gallery-edit-category">
              <select
                id="gallery-edit-category"
                className="field__control"
                value={editForm.category}
                onChange={(event) => setEditForm((current) => ({ ...current, category: event.target.value }))}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {titleCase(category)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Order" htmlFor="gallery-edit-order">
              <input
                id="gallery-edit-order"
                className="field__control"
                type="number"
                min="0"
                max="999"
                value={editForm.order}
                onChange={(event) => setEditForm((current) => ({ ...current, order: event.target.value }))}
              />
            </Field>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove this photo?"
        description="The image is deleted from storage and leaves the gallery."
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeleting(null)}>
              Keep the photo
            </button>
            <button type="button" className="btn btn--danger btn--sm" onClick={confirmDelete} disabled={busyDelete}>
              {busyDelete ? 'Removing…' : 'Remove photo'}
            </button>
          </div>
        }
      >
        <p style={{ color: 'var(--ink-muted)' }}>This cannot be undone.</p>
      </Modal>
    </>
  );
}
