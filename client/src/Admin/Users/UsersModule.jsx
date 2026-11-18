import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage, getFieldErrors } from '../../api';
import usePageTitle from '../../hooks/usePageTitle';
import { formatDate, initials } from '../../utils/format';
import { useAuth, ROLE_LABELS } from '../../context/auth';
import EmptyState from '../../components/ui/EmptyState';
import Field from '../../components/ui/Field';
import Icon from '../../components/ui/Icon';
import { LoadingBlock } from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';

const ROLES = ['guest', 'receptionist', 'manager', 'owner'];

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'receptionist',
  isActive: true,
};

export default function UsersModule() {
  usePageTitle('Accounts');
  const { user: authUser, isOwner } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState({ role: '', q: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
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
        const params = { page, limit: 20 };
        if (query.role) params.role = query.role;
        if (query.q) params.q = query.q;
        const { data } = await API.get('/admin/users', { params });
        if (!cancelled) {
          setUsers(data.items || []);
          setPagination(data.pagination || null);
        }
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'Accounts could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [query, page, reloadKey]);

  const applyRole = (event) => {
    setPage(1);
    setQuery((current) => ({ ...current, role: event.target.value }));
  };

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery((current) => ({ ...current, q: search.trim() }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFieldErrors({});
    setOpen(true);
  };

  const openEdit = (account) => {
    setEditing(account);
    setForm({
      name: account.name || '',
      email: account.email || '',
      phone: account.phone || '',
      password: '',
      role: account.role,
      isActive: account.isActive !== false,
    });
    setFieldErrors({});
    setOpen(true);
  };

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const isSelf = Boolean(editing && authUser && editing._id === authUser._id);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});

    try {
      if (editing) {
        const payload = { name: form.name, email: form.email, phone: form.phone };
        if (!isSelf) {
          payload.role = form.role;
          payload.isActive = form.isActive;
        }
        await API.put(`/admin/users/${editing._id}`, payload);
        toast.success('Account updated');
      } else {
        await API.post('/admin/users', form);
        toast.success('Account created');
      }
      setOpen(false);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError));
      toast.error(getErrorMessage(requestError, 'That account could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      await API.delete(`/admin/users/${deleting._id}`);
      toast.success('Account deleted');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That account could not be deleted.'));
    } finally {
      setBusyDelete(false);
    }
  };

  const roleLabel = (role) => ROLE_LABELS[role] || role;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Accounts.</h1>
          <p>Guests and staff. Only owners can create accounts, change roles or disable access.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
          {isOwner && (
            <button type="button" className="btn btn--pine btn--sm" onClick={openCreate}>
              <Icon name="plus" size={14} />
              Add an account
            </button>
          )}
        </div>
      </div>

      {!isOwner && (
        <div className="notice" style={{ marginBottom: '1rem' }}>
          <Icon name="info" />
          <span>Managers can read the account list. Only owners can change it.</span>
        </div>
      )}

      <div className="admin-filter-row">
        <Field label="Role" htmlFor="user-role">
          <select id="user-role" className="field__control" value={query.role} onChange={applyRole}>
            <option value="">All roles</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {roleLabel(role)}
              </option>
            ))}
          </select>
        </Field>
        <form className="admin-filter-row" onSubmit={applySearch} style={{ flex: 1, marginBottom: 0 }}>
          <Field label="Search" htmlFor="user-q" className="field--grow">
            <input
              id="user-q"
              className="field__control"
              type="search"
              placeholder="Name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Field>
          <button type="submit" className="btn btn--quiet btn--sm">
            <Icon name="search" size={14} />
            Search
          </button>
        </form>
        {pagination && <span className="admin-count">{pagination.total} accounts</span>}
      </div>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the account book" />
      ) : users.length === 0 ? (
        <EmptyState icon="users" eyebrow="The account book" title="No accounts match this view.">
          Clear the search or choose another role.
        </EmptyState>
      ) : (
        <div className="admin-panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Role</th>
                  <th>Contact</th>
                  <th>Joined</th>
                  <th>Access</th>
                  {isOwner && <th className="cell-actions">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account._id}>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                        <span className="avatar" style={{ width: 28, height: 28, fontSize: '0.55rem' }} aria-hidden="true">
                          {initials(account.name)}
                        </span>
                        <span>
                          {account.name}
                          {authUser?._id === account._id ? ' (you)' : ''}
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${account.role === 'owner' ? 'badge--owner' : 'badge--role'}`}>
                        {roleLabel(account.role)}
                      </span>
                    </td>
                    <td>
                      {account.email}
                      {account.phone ? (
                        <span className="admin-card__meta" style={{ display: 'block' }}>
                          {account.phone}
                        </span>
                      ) : null}
                    </td>
                    <td>{formatDate(account.createdAt)}</td>
                    <td>
                      <span className={`badge badge--${account.isActive === false ? 'cancelled' : 'confirmed'}`}>
                        <span className="badge__dot" aria-hidden="true" />
                        {account.isActive === false ? 'Disabled' : 'Active'}
                      </span>
                    </td>
                    {isOwner && (
                      <td className="cell-actions">
                        <div className="row-actions">
                          <button type="button" className="btn btn--quiet btn--sm" onClick={() => openEdit(account)}>
                            <Icon name="edit" size={13} />
                            Edit
                          </button>
                          {authUser?._id !== account._id && (
                            <button type="button" className="btn btn--quiet btn--sm" onClick={() => setDeleting(account)}>
                              <Icon name="trash" size={13} />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '0 1rem 1rem' }}>
            <Pagination
              page={pagination?.page || 1}
              pages={pagination?.pages || 1}
              total={pagination?.total}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add an account'}
        description={
          editing
            ? 'Names, contact details and access. Only owners can save changes.'
            : 'Staff accounts sign in at the staff entrance. Guests use the guest entrance.'
        }
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="user-form" className="btn btn--pine btn--sm" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save account' : 'Create account'}
            </button>
          </div>
        }
      >
        <form id="user-form" className="editor-grid" onSubmit={save}>
          <div className="form-grid">
            <Field label="Full name" htmlFor="user-name" error={fieldErrors.name}>
              <input id="user-name" className="field__control" value={form.name} onChange={update('name')} required />
            </Field>
            <Field label="Email" htmlFor="user-email" error={fieldErrors.email}>
              <input
                id="user-email"
                className="field__control"
                type="email"
                value={form.email}
                onChange={update('email')}
                autoComplete="off"
                required
              />
            </Field>
            <Field label="Phone" htmlFor="user-phone" error={fieldErrors.phone}>
              <input
                id="user-phone"
                className="field__control"
                value={form.phone}
                onChange={update('phone')}
                placeholder="0348 109 3662"
                required
              />
            </Field>
            <Field label="Role" htmlFor="user-form-role" error={fieldErrors.role}>
              <select
                id="user-form-role"
                className="field__control"
                value={form.role}
                onChange={update('role')}
                disabled={isSelf}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {roleLabel(role)}
                  </option>
                ))}
              </select>
            </Field>
            {!editing && (
              <Field
                label="Temporary password"
                htmlFor="user-password"
                error={fieldErrors.password}
                className="field--full"
                hint="8–72 characters, at least one letter and one number."
              >
                <input
                  id="user-password"
                  className="field__control"
                  type="password"
                  value={form.password}
                  onChange={update('password')}
                  autoComplete="new-password"
                  required
                />
              </Field>
            )}
            {editing && (
              <label className="check field--full">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={update('isActive')}
                  disabled={isSelf}
                />
                <span>Account active — can sign in{isSelf ? ' (you cannot disable your own account)' : ''}</span>
              </label>
            )}
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this account?"
        description={deleting ? `${deleting.name} (${deleting.email}) is removed for good.` : ''}
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeleting(null)}>
              Keep the account
            </button>
            <button type="button" className="btn btn--danger btn--sm" onClick={confirmDelete} disabled={busyDelete}>
              {busyDelete ? 'Deleting…' : 'Delete account'}
            </button>
          </div>
        }
      >
        <p style={{ color: 'var(--ink-muted)' }}>
          Bookings and enquiries stay on file; they simply lose the sign-in link.
        </p>
      </Modal>
    </>
  );
}
