import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../../api';
import usePageTitle from '../../hooks/usePageTitle';
import { formatMoney, titleCase } from '../../utils/format';
import { useAuth } from '../../context/auth';
import EmptyState from '../../components/ui/EmptyState';
import Field from '../../components/ui/Field';
import Icon from '../../components/ui/Icon';
import ImagePlate from '../../components/ui/ImagePlate';
import { LoadingBlock } from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';

const EMPTY = {
  name: '',
  roomNumber: '',
  price: '',
  capacity: '2',
  description: '',
  amenities: '',
  isAvailable: true,
};

const fromRoom = (room) => ({
  name: room.name || '',
  roomNumber: room.roomNumber || '',
  price: room.price ?? '',
  capacity: room.capacity ?? 2,
  description: room.description || '',
  amenities: (room.amenities || []).join(', '),
  isAvailable: room.isAvailable !== false,
});

export default function RoomsCRUD() {
  usePageTitle('Rooms');
  const { canManage } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [removeIds, setRemoveIds] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get('/admin/rooms');
        if (!cancelled) setRooms(data.data || []);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'Rooms could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFiles([]);
    setRemoveIds([]);
    setFieldErrors({});
    setOpen(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm(fromRoom(room));
    setFiles([]);
    setRemoveIds([]);
    setFieldErrors({});
    setOpen(true);
  };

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
      if (editing) {
        await API.put(`/admin/rooms/${editing._id}`, body);
        toast.success('Room updated');
      } else {
        await API.post('/admin/rooms', body);
        toast.success('Room added to the house');
      }
      setOpen(false);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'That room could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      await API.delete(`/admin/rooms/${deleting._id}`);
      toast.success('Room deleted');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That room could not be deleted.'));
    } finally {
      setBusyDelete(false);
    }
  };

  const existingImages = (editing?.images || []).filter((image) => image.publicId);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Rooms.</h1>
          <p>The rooms that take bookings, with their rate, capacity and photographs.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
          {canManage && (
            <button type="button" className="btn btn--pine btn--sm" onClick={openCreate}>
              <Icon name="plus" size={14} />
              Add a room
            </button>
          )}
        </div>
      </div>

      {!canManage && (
        <div className="notice" style={{ marginBottom: '1rem' }}>
          <Icon name="info" />
          <span>
            Front-desk accounts can read the room list. Ask an owner or manager to change rates or
            photographs.
          </span>
        </div>
      )}

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the room list" />
      ) : rooms.length === 0 ? (
        <EmptyState icon="bed" eyebrow="The house" title="No rooms have been added yet.">
          {canManage ? 'Add the first room so guests can book it.' : 'An owner or manager can add rooms.'}
        </EmptyState>
      ) : (
        <div className="admin-grid">
          {rooms.map((room) => (
            <article className="admin-card" key={room._id}>
              <ImagePlate
                src={room.images?.[0]?.url}
                alt={room.images?.[0]?.alt || room.name}
                fallbackLabel="Room photo"
              />
              <div className="admin-card__body">
                <h2 className="admin-card__title">{room.name}</h2>
                <p className="admin-card__meta">
                  {room.roomNumber ? `№ ${room.roomNumber} · ` : ''}
                  {formatMoney(room.price)} / night · sleeps {room.capacity}
                </p>
                <div className="badge-row">
                  <span className={`badge badge--${room.isAvailable ? 'confirmed' : 'cancelled'}`}>
                    <span className="badge__dot" aria-hidden="true" />
                    {room.isAvailable ? 'Bookable' : 'Off the market'}
                  </span>
                  <span className="badge">{room.images?.length || 0} photos</span>
                </div>
                {room.amenities?.length > 0 && (
                  <p className="admin-card__meta">{room.amenities.slice(0, 5).map(titleCase).join(' · ')}</p>
                )}
                {canManage && (
                  <div className="admin-card__actions">
                    <button type="button" className="btn btn--quiet btn--sm" onClick={() => openEdit(room)}>
                      <Icon name="edit" size={13} />
                      Edit
                    </button>
                    <button type="button" className="btn btn--quiet btn--sm" onClick={() => setDeleting(room)}>
                      <Icon name="trash" size={13} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add a room'}
        description="Rates are per night. Photos are optional but help the room page."
        size="wide"
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="room-form" className="btn btn--pine btn--sm" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save room' : 'Add room'}
            </button>
          </div>
        }
      >
        <form id="room-form" className="editor-grid" onSubmit={save}>
          <div className="form-grid">
            <Field label="Room name" htmlFor="room-name" error={fieldErrors.name}>
              <input id="room-name" className="field__control" value={form.name} onChange={update('name')} required />
            </Field>
            <Field label="Room number" htmlFor="room-number" error={fieldErrors.roomNumber} optional>
              <input
                id="room-number"
                className="field__control"
                value={form.roomNumber}
                onChange={update('roomNumber')}
                maxLength={12}
              />
            </Field>
            <Field label="Rate per night (PKR)" htmlFor="room-price" error={fieldErrors.price}>
              <input
                id="room-price"
                className="field__control"
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={update('price')}
                required
              />
            </Field>
            <Field label="Sleeps" htmlFor="room-capacity" error={fieldErrors.capacity}>
              <input
                id="room-capacity"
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
              htmlFor="room-description"
              error={fieldErrors.description}
              className="field--full"
              hint="At least 10 characters. Shown on the room page."
            >
              <textarea
                id="room-description"
                className="field__control"
                rows={4}
                maxLength={5000}
                value={form.description}
                onChange={update('description')}
                required
              />
            </Field>
            <Field
              label="Amenities"
              htmlFor="room-amenities"
              error={fieldErrors.amenities}
              className="field--full"
              hint="Separate with commas: heating, hot water, mountain view"
            >
              <input
                id="room-amenities"
                className="field__control"
                value={form.amenities}
                onChange={update('amenities')}
              />
            </Field>
            <Field label="Photos" htmlFor="room-images" className="field--full" hint="Up to 5 images, 5 MB each.">
              <input
                id="room-images"
                className="field__control"
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 5))}
              />
            </Field>
            <label className="check field--full">
              <input type="checkbox" checked={form.isAvailable} onChange={update('isAvailable')} />
              <span>Bookable — guests can reserve this room</span>
            </label>
          </div>

          {existingImages.length > 0 && (
            <div>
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
                        alt={image.alt || editing?.name || 'Room photo'}
                        style={removed ? { opacity: 0.3 } : undefined}
                      />
                      <button
                        type="button"
                        className="thumb__remove"
                        onClick={() => toggleRemove(image.publicId)}
                        aria-pressed={removed}
                        aria-label={removed ? 'Keep this photo' : 'Remove this photo'}
                      >
                        <Icon name={removed ? 'refresh' : 'close'} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this room?"
        description={
          deleting
            ? `${deleting.name} is removed from the house along with its photos. Bookings keep their record.`
            : ''
        }
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeleting(null)}>
              Keep the room
            </button>
            <button type="button" className="btn btn--danger btn--sm" onClick={confirmDelete} disabled={busyDelete}>
              {busyDelete ? 'Deleting…' : 'Delete room'}
            </button>
          </div>
        }
      >
        <p style={{ color: 'var(--ink-muted)' }}>
          Rooms with upcoming or pending bookings cannot be deleted until those bookings are
          resolved.
        </p>
      </Modal>
    </>
  );
}
