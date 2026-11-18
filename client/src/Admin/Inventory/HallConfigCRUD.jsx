import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../../api';
import usePageTitle from '../../hooks/usePageTitle';
import { formatMoney } from '../../utils/format';
import { useAuth } from '../../context/auth';
import Field from '../../components/ui/Field';
import Icon from '../../components/ui/Icon';
import ImagePlate from '../../components/ui/ImagePlate';
import { LoadingBlock } from '../../components/ui/Loader';

const EMPTY = {
  name: 'Green Hilton Wedding Hall',
  description: '',
  price: '',
  capacity: '500',
  amenities: '',
  isAvailable: true,
};

export default function HallConfigCRUD() {
  usePageTitle('Wedding hall');
  const { canManage } = useAuth();
  const [hall, setHall] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [removeIds, setRemoveIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get('/admin/hall');
        if (cancelled) return;
        const listing = data.data;
        setHall(listing);
        setForm({
          name: listing.name || EMPTY.name,
          description: listing.description || '',
          price: listing.price ?? '',
          capacity: listing.capacity ?? 500,
          amenities: (listing.amenities || []).join(', '),
          isAvailable: listing.isAvailable !== false,
        });
        setFiles([]);
        setRemoveIds([]);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'The hall record could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleRemove = (publicId) => {
    setRemoveIds((current) =>
      current.includes(publicId) ? current.filter((id) => id !== publicId) : [...current, publicId]
    );
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (removeIds.length) body.append('removeImages', JSON.stringify(removeIds));
    files.forEach((file) => body.append('images', file));

    try {
      const { data } = await API.put('/admin/hall', body);
      setHall(data.data);
      setFiles([]);
      setRemoveIds([]);
      toast.success('Hall details saved');
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'The hall details could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const existingImages = (hall?.images || []).filter((image) => image.publicId);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>The wedding hall.</h1>
          <p>One event per day. The rate is charged once for the booked date, not per night.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
      </div>

      {!canManage && (
        <div className="notice" style={{ marginBottom: '1rem' }}>
          <Icon name="info" />
          <span>Front-desk accounts can read the hall record. Ask an owner or manager to edit it.</span>
        </div>
      )}

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the hall record" />
      ) : (
        <div className="dash-grid">
          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="admin-panel__title">Details</h2>
              {hall?.isAvailable !== false ? (
                <span className="badge badge--confirmed">Taking bookings</span>
              ) : (
                <span className="badge badge--cancelled">Paused</span>
              )}
            </div>
            <div className="admin-panel__body">
              <form id="hall-form" className="editor-grid" onSubmit={save}>
                <fieldset className="fieldset" disabled={!canManage} style={{ border: 0, padding: 0, margin: 0 }}>
                  <div className="form-grid">
                    <Field label="Hall name" htmlFor="hall-name" error={fieldErrors.name}>
                      <input id="hall-name" className="field__control" value={form.name} onChange={update('name')} required />
                    </Field>
                    <Field label="Rate per event day (PKR)" htmlFor="hall-price" error={fieldErrors.price}>
                      <input
                        id="hall-price"
                        className="field__control"
                        type="number"
                        min="0"
                        step="1"
                        value={form.price}
                        onChange={update('price')}
                        required
                      />
                    </Field>
                    <Field label="Capacity" htmlFor="hall-capacity" error={fieldErrors.capacity}>
                      <input
                        id="hall-capacity"
                        className="field__control"
                        type="number"
                        min="1"
                        max="5000"
                        value={form.capacity}
                        onChange={update('capacity')}
                        required
                      />
                    </Field>
                    <Field
                      label="Description"
                      htmlFor="hall-description"
                      error={fieldErrors.description}
                      className="field--full"
                      hint="At least 10 characters. Shown on the hall page."
                    >
                      <textarea
                        id="hall-description"
                        className="field__control"
                        rows={5}
                        maxLength={5000}
                        value={form.description}
                        onChange={update('description')}
                        required
                      />
                    </Field>
                    <Field
                      label="Included"
                      htmlFor="hall-amenities"
                      className="field--full"
                      hint="Separate with commas: stage, sound, parking, catering kitchen"
                    >
                      <input
                        id="hall-amenities"
                        className="field__control"
                        value={form.amenities}
                        onChange={update('amenities')}
                      />
                    </Field>
                    <Field label="Photos" htmlFor="hall-images" className="field--full" hint="Up to 5 images, 5 MB each.">
                      <input
                        id="hall-images"
                        className="field__control"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 5))}
                      />
                    </Field>
                    <label className="check field--full">
                      <input type="checkbox" checked={form.isAvailable} onChange={update('isAvailable')} />
                      <span>Taking bookings — events can be reserved for this hall</span>
                    </label>
                  </div>
                </fieldset>

                {canManage && (
                  <div className="admin-actions">
                    <button type="submit" className="btn btn--pine" disabled={saving}>
                      {saving ? 'Saving…' : 'Save hall details'}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="admin-panel__title">Preview</h2>
              <span className="admin-panel__meta">{formatMoney(form.price || 0)} / event</span>
            </div>
            <div className="admin-panel__body">
              <ImagePlate
                src={existingImages[0]?.url}
                alt={existingImages[0]?.alt || form.name}
                fallbackLabel="Hall photo"
                caption={form.isAvailable ? 'Taking bookings' : 'Paused'}
              />
              <dl className="detail-list" style={{ marginTop: '1rem' }}>
                <dt>Capacity</dt>
                <dd>{form.capacity} guests</dd>
                <dt>Rate</dt>
                <dd>{formatMoney(form.price || 0)} for the event day</dd>
                <dt>Amenities</dt>
                <dd>{form.amenities || '—'}</dd>
              </dl>

              {existingImages.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <p className="admin-panel__meta" style={{ marginBottom: '0.5rem' }}>
                    Current photos — mark any you want removed
                  </p>
                  <div className="thumb-grid">
                    {existingImages.map((image) => {
                      const removed = removeIds.includes(image.publicId);
                      return (
                        <div className="thumb" key={image.publicId}>
                          <img
                            src={image.url}
                            alt={image.alt || form.name}
                            style={removed ? { opacity: 0.3 } : undefined}
                          />
                          <button
                            type="button"
                            className="thumb__remove"
                            onClick={() => toggleRemove(image.publicId)}
                            aria-pressed={removed}
                            aria-label={removed ? 'Keep this photo' : 'Remove this photo'}
                            disabled={!canManage}
                          >
                            <Icon name={removed ? 'refresh' : 'close'} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
