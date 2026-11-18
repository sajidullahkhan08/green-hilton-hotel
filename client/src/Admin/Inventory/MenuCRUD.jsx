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

const CATEGORIES = [
  'appetizers',
  'main-course',
  'bbq',
  'rice',
  'beverages',
  'desserts',
  'pakistani-specials',
];

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: 'main-course',
  order: '0',
  isAvailable: true,
  isSignature: false,
};

export default function MenuCRUD() {
  usePageTitle('Kitchen menu');
  const { canManage } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [togglingId, setTogglingId] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get('/admin/menu');
        if (!cancelled) setItems(data.data || []);
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'The menu could not be loaded.'));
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
    setFile(null);
    setFieldErrors({});
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name || '',
      description: item.description || '',
      price: item.price ?? '',
      category: item.category || 'main-course',
      order: item.order ?? 0,
      isAvailable: item.isAvailable !== false,
      isSignature: Boolean(item.isSignature),
    });
    setFile(null);
    setFieldErrors({});
    setOpen(true);
  };

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (file) body.append('image', file);

    try {
      if (editing) {
        await API.put(`/admin/menu/${editing._id}`, body);
        toast.success('Dish updated');
      } else {
        await API.post('/admin/menu', body);
        toast.success('Dish added to the menu');
      }
      setOpen(false);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'That dish could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (item) => {
    setTogglingId(item._id);
    try {
      const body = new FormData();
      body.append('isAvailable', String(!item.isAvailable));
      await API.put(`/admin/menu/${item._id}`, body);
      setItems((current) =>
        current.map((entry) => (entry._id === item._id ? { ...entry, isAvailable: !item.isAvailable } : entry))
      );
      toast.success(item.isAvailable ? 'Dish hidden from the menu' : 'Dish back on the menu');
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'The menu could not be updated.'));
    } finally {
      setTogglingId('');
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      await API.delete(`/admin/menu/${deleting._id}`);
      toast.success('Dish removed');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That dish could not be removed.'));
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Kitchen menu.</h1>
          <p>What the kitchen serves, by course. Hidden dishes stay in the record but leave the public menu.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
          {canManage && (
            <button type="button" className="btn btn--pine btn--sm" onClick={openCreate}>
              <Icon name="plus" size={14} />
              Add a dish
            </button>
          )}
        </div>
      </div>

      {!canManage && (
        <div className="notice" style={{ marginBottom: '1rem' }}>
          <Icon name="info" />
          <span>Front-desk accounts can read the menu. Ask an owner or manager to make changes.</span>
        </div>
      )}

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the menu" />
      ) : items.length === 0 ? (
        <EmptyState icon="utensils" eyebrow="The kitchen" title="The menu is empty.">
          {canManage ? 'Add the first dish so guests know what the kitchen serves.' : 'An owner or manager can add dishes.'}
        </EmptyState>
      ) : (
        <div className="admin-grid">
          {items.map((item) => (
            <article className="admin-card" key={item._id}>
              <ImagePlate src={item.imageUrl} alt={item.name} fallbackLabel="Dish photo" />
              <div className="admin-card__body">
                <h2 className="admin-card__title">{item.name}</h2>
                <p className="admin-card__meta">
                  {titleCase(item.category)} · {formatMoney(item.price)} · order {item.order}
                </p>
                <div className="badge-row">
                  <span className={`badge badge--${item.isAvailable ? 'confirmed' : 'cancelled'}`}>
                    <span className="badge__dot" aria-hidden="true" />
                    {item.isAvailable ? 'On the menu' : 'Hidden'}
                  </span>
                  {item.isSignature && <span className="badge badge--owner">Signature</span>}
                </div>
                {canManage && (
                  <div className="admin-card__actions">
                    <button type="button" className="btn btn--quiet btn--sm" onClick={() => openEdit(item)}>
                      <Icon name="edit" size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm"
                      onClick={() => toggleAvailability(item)}
                      disabled={togglingId === item._id}
                    >
                      <Icon name={item.isAvailable ? 'eye' : 'refresh'} size={13} />
                      {item.isAvailable ? 'Hide' : 'Show'}
                    </button>
                    <button type="button" className="btn btn--quiet btn--sm" onClick={() => setDeleting(item)}>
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
        title={editing ? `Edit ${editing.name}` : 'Add a dish'}
        description="Prices are in rupees. The category drives the menu page order."
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="menu-form" className="btn btn--pine btn--sm" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save dish' : 'Add dish'}
            </button>
          </div>
        }
      >
        <form id="menu-form" className="editor-grid" onSubmit={save}>
          <div className="form-grid">
            <Field label="Dish name" htmlFor="menu-name" error={fieldErrors.name}>
              <input id="menu-name" className="field__control" value={form.name} onChange={update('name')} required />
            </Field>
            <Field label="Price (PKR)" htmlFor="menu-price" error={fieldErrors.price}>
              <input
                id="menu-price"
                className="field__control"
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={update('price')}
                required
              />
            </Field>
            <Field label="Category" htmlFor="menu-category" error={fieldErrors.category}>
              <select id="menu-category" className="field__control" value={form.category} onChange={update('category')}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {titleCase(category)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Order in section" htmlFor="menu-order" hint="Lower numbers appear first.">
              <input
                id="menu-order"
                className="field__control"
                type="number"
                min="0"
                max="999"
                value={form.order}
                onChange={update('order')}
              />
            </Field>
            <Field label="Description" htmlFor="menu-description" error={fieldErrors.description} className="field--full" optional>
              <textarea
                id="menu-description"
                className="field__control"
                rows={3}
                maxLength={400}
                value={form.description}
                onChange={update('description')}
              />
            </Field>
            <Field label="Photo" htmlFor="menu-image" className="field--full" hint="Optional. A single landscape image works best.">
              <input
                id="menu-image"
                className="field__control"
                type="file"
                accept="image/*"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </Field>
            <label className="check field--full">
              <input type="checkbox" checked={form.isAvailable} onChange={update('isAvailable')} />
              <span>On the menu today</span>
            </label>
            <label className="check field--full">
              <input type="checkbox" checked={form.isSignature} onChange={update('isSignature')} />
              <span>Mark as a signature dish</span>
            </label>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove this dish?"
        description={deleting ? `${deleting.name} is deleted from the menu and its photo removed.` : ''}
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeleting(null)}>
              Keep the dish
            </button>
            <button type="button" className="btn btn--danger btn--sm" onClick={confirmDelete} disabled={busyDelete}>
              {busyDelete ? 'Removing…' : 'Remove dish'}
            </button>
          </div>
        }
      >
        <p style={{ color: 'var(--ink-muted)' }}>To take a dish off the menu temporarily, hide it instead.</p>
      </Modal>
    </>
  );
}
