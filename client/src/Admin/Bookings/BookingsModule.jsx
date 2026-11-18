import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { absoluteApiUrl, getErrorMessage } from '../../api';
import usePageTitle from '../../hooks/usePageTitle';
import {
  formatDate,
  formatDateRange,
  formatDateTime,
  formatMoney,
} from '../../utils/format';
import EmptyState from '../../components/ui/EmptyState';
import Field from '../../components/ui/Field';
import Icon from '../../components/ui/Icon';
import { LoadingBlock } from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';

const STATUSES = ['Pending Confirmation', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];

const ACTION_COPY = {
  confirm: {
    title: 'Confirm this booking?',
    description: 'The guest is notified by email as soon as the stay is confirmed.',
    label: 'Confirm booking',
    tone: 'btn btn--pine',
  },
  reject: {
    title: 'Reject this booking',
    description: 'Tell the guest why the deposit could not be verified. The reason is sent to them.',
    label: 'Reject booking',
    tone: 'btn btn--danger',
  },
  complete: {
    title: 'Mark this stay completed?',
    description: 'Use this once the guest has checked out. It closes the booking for good.',
    label: 'Mark completed',
    tone: 'btn btn--pine',
  },
  cancel: {
    title: 'Cancel this booking',
    description: 'The room or hall is released back to the calendar and the guest is notified.',
    label: 'Cancel booking',
    tone: 'btn btn--danger',
  },
};

export default function BookingsModule() {
  usePageTitle('Bookings');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState({ status: '', q: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page, limit: 15 };
        if (query.status) params.status = query.status;
        if (query.q) params.q = query.q;
        const { data } = await API.get('/admin/bookings', { params });
        if (!cancelled) {
          setItems(data.items || []);
          setPagination(data.pagination || null);
        }
      } catch (requestError) {
        if (!cancelled) setError(getErrorMessage(requestError, 'Bookings could not be loaded.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [query, page, reloadKey]);

  const applyStatus = (event) => {
    setPage(1);
    setQuery((current) => ({ ...current, status: event.target.value }));
  };

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery((current) => ({ ...current, q: search.trim() }));
  };

  const openAction = useCallback((booking, type) => {
    setSelected(null);
    setReason('');
    setAction({ type, booking });
  }, []);

  const submitAction = async (event) => {
    event.preventDefault();
    const { type, booking } = action;

    setBusy(true);
    try {
      const payload = type === 'reject' || type === 'cancel' ? { reason: reason.trim() } : {};
      const { data } = await API.put(`/admin/bookings/${booking._id}/${type}`, payload);
      toast.success(data.message || 'Booking updated');
      setItems((current) =>
        current.map((item) =>
          item._id === booking._id
            ? {
                ...item,
                status: data.data.status,
                rejectionReason: data.data.rejectionReason,
                cancellationReason: data.data.cancellationReason,
              }
            : item
        )
      );
      setAction(null);
      setReason('');
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'That change could not be saved.'));
    } finally {
      setBusy(false);
    }
  };

  const detail = selected;
  const actionCopy = action ? ACTION_COPY[action.type] : null;
  const reasonRequired = action?.type === 'reject';

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Bookings.</h1>
          <p>Every hold, deposit and confirmed stay, newest first. Verify proof before confirming.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-filter-row">
        <Field label="Status" htmlFor="booking-status">
          <select id="booking-status" className="field__control" value={query.status} onChange={applyStatus}>
            <option value="">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === 'Pending Confirmation' ? 'Pending confirmation' : status}
              </option>
            ))}
          </select>
        </Field>
        <form className="admin-filter-row" onSubmit={applySearch} style={{ flex: 1, marginBottom: 0 }}>
          <Field label="Search" htmlFor="booking-q" className="field--grow">
            <input
              id="booking-q"
              className="field__control"
              type="search"
              placeholder="Name, email or reference"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Field>
          <button type="submit" className="btn btn--quiet btn--sm">
            <Icon name="search" size={14} />
            Search
          </button>
        </form>
        {pagination && <span className="admin-count">{pagination.total} bookings</span>}
      </div>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Reading the booking ledger" />
      ) : items.length === 0 ? (
        <EmptyState icon="calendar" eyebrow="The ledger" title="No bookings match this view.">
          Clear the search or choose another status.
        </EmptyState>
      ) : (
        <div className="admin-panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Guest</th>
                  <th>Listing</th>
                  <th>Stay</th>
                  <th className="cell-num">Value</th>
                  <th>Status</th>
                  <th className="cell-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <button type="button" className="text-link mono" onClick={() => setSelected(booking)}>
                        {booking.code}
                      </button>
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {formatDate(booking.createdAt)}
                      </span>
                    </td>
                    <td>
                      {booking.guestName}
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {booking.guestEmail}
                      </span>
                    </td>
                    <td>
                      {booking.room?.name || '—'}
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {booking.room?.roomNumber || (booking.serviceType === 'hall' ? 'Hall' : 'Room')}
                      </span>
                    </td>
                    <td>
                      {formatDateRange(booking.checkIn, booking.checkOut)}
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {booking.nights} {booking.nights === 1 ? 'night' : 'nights'} · {booking.guests} guests
                      </span>
                    </td>
                    <td className="cell-num">
                      {formatMoney(booking.totalPrice)}
                      <span className="admin-card__meta" style={{ display: 'block' }}>
                        {formatMoney(booking.depositAmount)} deposit
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="cell-actions">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn--quiet btn--sm"
                          aria-label={`Open booking ${booking.code}`}
                          onClick={() => setSelected(booking)}
                        >
                          <Icon name="eye" size={14} />
                        </button>
                        {booking.status === 'Pending Confirmation' && (
                          <button
                            type="button"
                            className="btn btn--quiet btn--sm"
                            onClick={() => openAction(booking, 'confirm')}
                          >
                            Confirm
                          </button>
                        )}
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
        open={Boolean(detail)}
        onClose={() => setSelected(null)}
        title={detail ? `Booking ${detail.code}` : ''}
        description={detail ? `Received ${formatDateTime(detail.createdAt)}` : ''}
        size="wide"
        footer={
          detail && (
            <div className="admin-actions" style={{ marginLeft: 'auto' }}>
              {detail.status === 'Pending Confirmation' && (
                <>
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => openAction(detail, 'reject')}>
                    Reject
                  </button>
                  <button type="button" className="btn btn--pine btn--sm" onClick={() => openAction(detail, 'confirm')}>
                    Confirm
                  </button>
                </>
              )}
              {detail.status === 'Confirmed' && (
                <button type="button" className="btn btn--pine btn--sm" onClick={() => openAction(detail, 'complete')}>
                  Mark completed
                </button>
              )}
              {['Pending Confirmation', 'Confirmed'].includes(detail.status) && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => openAction(detail, 'cancel')}>
                  Cancel booking
                </button>
              )}
              <button type="button" className="btn btn--quiet btn--sm" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          )
        }
      >
        {detail && (
          <div className="editor-grid">
            <div>
              <StatusBadge status={detail.status} />
            </div>
            <dl className="detail-list">
              <dt>Guest</dt>
              <dd>
                {detail.guestName}
                <br />
                <a className="text-link" href={`mailto:${detail.guestEmail}`}>
                  {detail.guestEmail}
                </a>
                <br />
                <a className="text-link" href={`tel:${detail.guestPhone}`}>
                  {detail.guestPhone}
                </a>
                {detail.guestCnic && (
                  <>
                    <br />
                    CNIC {detail.guestCnic}
                  </>
                )}
              </dd>
              <dt>Listing</dt>
              <dd>
                {detail.room?.name || '—'}
                {detail.room?.roomNumber ? ` · ${detail.room.roomNumber}` : ''}
                <br />
                {detail.serviceType === 'hall' ? 'Wedding hall event' : 'Room stay'}
              </dd>
              <dt>Dates</dt>
              <dd>
                {formatDateRange(detail.checkIn, detail.checkOut)} · {detail.nights}{' '}
                {detail.nights === 1 ? 'night' : 'nights'} · {detail.guests} guests
              </dd>
              <dt>Value</dt>
              <dd>
                {formatMoney(detail.totalPrice)} total · {formatMoney(detail.depositAmount)} deposit
              </dd>
              <dt>Payment proof</dt>
              <dd>
                {detail.paymentProofPublicId ? (
                  <a
                    className="text-link"
                    href={absoluteApiUrl(`/admin/bookings/${detail._id}/proof`)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open the uploaded receipt
                  </a>
                ) : (
                  'No receipt was uploaded'
                )}
              </dd>
              {detail.specialRequests && (
                <>
                  <dt>Requests</dt>
                  <dd>{detail.specialRequests}</dd>
                </>
              )}
              {detail.rejectionReason && (
                <>
                  <dt>Rejected</dt>
                  <dd>{detail.rejectionReason}</dd>
                </>
              )}
              {detail.cancellationReason && (
                <>
                  <dt>Cancelled</dt>
                  <dd>{detail.cancellationReason}</dd>
                </>
              )}
            </dl>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(action)}
        onClose={() => setAction(null)}
        title={actionCopy?.title}
        description={actionCopy?.description}
        footer={
          <div className="admin-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAction(null)}>
              Keep as is
            </button>
            <button
              type="submit"
              form="booking-action-form"
              className={`${actionCopy?.tone} btn--sm`}
              disabled={busy || (reasonRequired && reason.trim().length < 3)}
            >
              {busy ? 'Saving…' : actionCopy?.label}
            </button>
          </div>
        }
      >
        <form id="booking-action-form" onSubmit={submitAction} className="editor-grid">
          {action && (
            <dl className="detail-list">
              <dt>Booking</dt>
              <dd>
                {action.booking.code} · {action.booking.guestName}
              </dd>
              <dt>Listing</dt>
              <dd>{action.booking.room?.name || '—'}</dd>
              <dt>Stay</dt>
              <dd>{formatDateRange(action.booking.checkIn, action.booking.checkOut)}</dd>
            </dl>
          )}
          {(action?.type === 'reject' || action?.type === 'cancel') && (
            <Field
              label={reasonRequired ? 'Reason for the guest' : 'Reason (optional)'}
              htmlFor="booking-reason"
              hint={
                reasonRequired
                  ? 'Between 3 and 500 characters. It is included in the guest notification.'
                  : 'Stored on the booking for the desk.'
              }
            >
              <textarea
                id="booking-reason"
                className="field__control"
                rows={3}
                maxLength={500}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required={reasonRequired}
              />
            </Field>
          )}
        </form>
      </Modal>
    </>
  );
}
