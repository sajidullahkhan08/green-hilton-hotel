import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { formatDate, formatDateTime, titleCase } from '../utils/format';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { LoadingBlock } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';

const STATUSES = ['new', 'in-progress', 'resolved'];
const SERVICE_LABELS = { restaurant: 'Kitchen', hall: 'Wedding hall', room: 'Room', general: 'General' };

export default function InquiriesModule() {
  usePageTitle('Inquiries');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState({ status: '', q: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState({ status: 'new', staffNotes: '', staffResponse: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page, limit: 15 };
        if (query.status) params.status = query.status;
        if (query.q) params.q = query.q;
        const { data } = await API.get('/admin/inquiries', { params });
        if (!cancelled) {
          setItems(data.items || []);
          setPagination(data.pagination || null);
        }
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'Enquiries could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [query, page, reloadKey]);

  const openInquiry = (inquiry) => {
    setSelected(inquiry);
    setDraft({
      status: inquiry.status,
      staffNotes: inquiry.staffNotes || '',
      staffResponse: inquiry.staffResponse || '',
    });
  };

  const applyStatus = (event) => {
    setPage(1);
    setQuery((current) => ({ ...current, status: event.target.value }));
  };

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery((current) => ({ ...current, q: search.trim() }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put(`/admin/inquiries/${selected._id}`, draft);
      toast.success('Enquiry updated');
      setItems((current) =>
        current.map((item) => (item._id === selected._id ? { ...item, ...data.data } : item))
      );
      setSelected(null);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That enquiry could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Enquiries.</h1>
          <p>Messages from guests about rooms, the kitchen and events in the hall.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-filter-row">
        <Field label="Status" htmlFor="inquiry-status">
          <select id="inquiry-status" className="field__control" value={query.status} onChange={applyStatus}>
            <option value="">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {titleCase(status)}
              </option>
            ))}
          </select>
        </Field>
        <form className="admin-filter-row" onSubmit={applySearch} style={{ flex: 1, marginBottom: 0 }}>
          <Field label="Search" htmlFor="inquiry-q" className="field--grow">
            <input
              id="inquiry-q"
              className="field__control"
              type="search"
              placeholder="Name, email or message"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Field>
          <button type="submit" className="btn btn--quiet btn--sm">
            <Icon name="search" size={14} />
            Search
          </button>
        </form>
        {pagination && <span className="admin-count">{pagination.total} enquiries</span>}
      </div>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the enquiry book" />
      ) : items.length === 0 ? (
        <EmptyState icon="mail" eyebrow="The enquiry book" title="No enquiries match this view.">
          Clear the search or choose another status.
        </EmptyState>
      ) : (
        <div className="admin-panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Received</th>
                  <th>Guest</th>
                  <th>About</th>
                  <th>Event</th>
                  <th>Status</th>
                  <th className="cell-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((inquiry) => (
                  <tr key={inquiry._id}>
                    <td>{formatDate(inquiry.createdAt)}</td>
                    <td>
                      {inquiry.name}
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {inquiry.email}
                      </span>
                    </td>
                    <td>
                      {SERVICE_LABELS[inquiry.serviceType] || titleCase(inquiry.serviceType)}
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {inquiry.message.slice(0, 48)}
                        {inquiry.message.length > 48 ? '…' : ''}
                      </span>
                    </td>
                    <td>
                      {inquiry.eventDate ? formatDate(inquiry.eventDate) : '—'}
                      {inquiry.guestCount ? (
                        <span className="admin-card__meta" style={{ display: 'block' }}>
                          {inquiry.guestCount} guests
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <StatusBadge status={inquiry.status} />
                    </td>
                    <td className="cell-actions">
                      <div className="row-actions">
                        <button type="button" className="btn btn--quiet btn--sm" onClick={() => openInquiry(inquiry)}>
                          <Icon name="eye" size={14} />
                          Open
                        </button>
                      </div>
                    </td>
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Enquiry from ${selected.name}` : ''}
        description={selected ? `Received ${formatDateTime(selected.createdAt)}` : ''}
        size="wide"
        footer={
          selected && (
            <div className="admin-actions" style={{ marginLeft: 'auto' }}>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelected(null)}>
                Close
              </button>
              <button type="submit" form="inquiry-form" className="btn btn--pine btn--sm" disabled={saving}>
                {saving ? 'Saving…' : 'Save enquiry'}
              </button>
            </div>
          )
        }
      >
        {selected && (
          <form id="inquiry-form" className="editor-grid" onSubmit={save}>
            <dl className="detail-list">
              <dt>Guest</dt>
              <dd>
                {selected.name}
                <br />
                <a className="text-link" href={`mailto:${selected.email}`}>
                  {selected.email}
                </a>
                <br />
                <a className="text-link" href={`tel:${selected.phone}`}>
                  {selected.phone}
                </a>
              </dd>
              <dt>About</dt>
              <dd>{SERVICE_LABELS[selected.serviceType] || titleCase(selected.serviceType)}</dd>
              <dt>Event</dt>
              <dd>
                {selected.eventDate ? formatDate(selected.eventDate) : 'No date given'}
                {selected.guestCount ? ` · ${selected.guestCount} guests` : ''}
              </dd>
              <dt>Message</dt>
              <dd style={{ whiteSpace: 'pre-wrap' }}>{selected.message}</dd>
              {selected.respondedAt && (
                <>
                  <dt>Replied</dt>
                  <dd>
                    {formatDateTime(selected.respondedAt)}
                    {selected.respondedBy?.name ? ` · ${selected.respondedBy.name}` : ''}
                  </dd>
                </>
              )}
            </dl>

            <div className="form-grid">
              <Field label="Status" htmlFor="inquiry-draft-status">
                <select
                  id="inquiry-draft-status"
                  className="field__control"
                  value={draft.status}
                  onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {titleCase(status)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Reply to the guest" htmlFor="inquiry-response" className="field--full">
                <textarea
                  id="inquiry-response"
                  className="field__control"
                  rows={4}
                  maxLength={3000}
                  value={draft.staffResponse}
                  onChange={(event) => setDraft((current) => ({ ...current, staffResponse: event.target.value }))}
                />
              </Field>
              <Field
                label="Internal notes"
                htmlFor="inquiry-notes"
                className="field--full"
                hint="Only the staff desk can see this."
              >
                <textarea
                  id="inquiry-notes"
                  className="field__control"
                  rows={3}
                  maxLength={3000}
                  value={draft.staffNotes}
                  onChange={(event) => setDraft((current) => ({ ...current, staffNotes: event.target.value }))}
                />
              </Field>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
