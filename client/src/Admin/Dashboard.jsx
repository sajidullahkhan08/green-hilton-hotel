import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API, { getErrorMessage } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import {
  formatDate,
  formatDateRange,
  formatMoney,
  formatMoneyShort,
} from '../utils/format';
import Icon from '../components/ui/Icon';
import { LoadingBlock } from '../components/ui/Loader';
import StatusBadge from '../components/ui/StatusBadge';

export default function Dashboard() {
  usePageTitle('Dashboard');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/admin/dashboard');
      setStats(data.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'The dashboard could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  const chartMax = Math.max(
    1,
    ...(stats?.revenueByMonth || []).map((month) => Number(month.revenue) || 0)
  );

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>The register at a glance.</h1>
          <p>Confirmed stays, deposits held and the enquiries still waiting on a reply.</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
          <Link to="/admin/bookings" className="btn btn--pine btn--sm">
            Open bookings
            <Icon name="arrowRight" size={14} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: '1.25rem' }}>
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      {loading && !stats ? (
        <LoadingBlock label="Reading the register" />
      ) : (
        stats && (
          <>
            <div className="kpi-grid">
              <div className="kpi kpi--pine">
                <span className="kpi__label">Revenue booked</span>
                <span className="kpi__value">{formatMoneyShort(stats.totalRevenue)}</span>
                <span className="kpi__hint">
                  Deposits held {formatMoneyShort(stats.totalDeposits)}
                </span>
              </div>
              <div className="kpi kpi--signal">
                <span className="kpi__label">Awaiting confirmation</span>
                <span className="kpi__value">{stats.pendingBookings}</span>
                <span className="kpi__hint">Verify the deposit, then confirm</span>
              </div>
              <div className="kpi">
                <span className="kpi__label">New enquiries</span>
                <span className="kpi__value">{stats.newInquiries}</span>
                <span className="kpi__hint">Unanswered messages from guests</span>
              </div>
              <div className="kpi">
                <span className="kpi__label">Rooms in service</span>
                <span className="kpi__value">{stats.totalRooms}</span>
                <span className="kpi__hint">{stats.confirmedBookings} stays confirmed</span>
              </div>
            </div>

            <div className="dash-grid">
              <section className="admin-panel" aria-labelledby="revenue-heading">
                <div className="admin-panel__head">
                  <h2 className="admin-panel__title" id="revenue-heading">
                    Revenue, last six months
                  </h2>
                  <span className="admin-panel__meta">Confirmed &amp; completed</span>
                </div>
                <div className="admin-panel__body">
                  <div className="chart" role="img" aria-label="Bar chart of revenue over the last six months">
                    {stats.revenueByMonth.map((month) => (
                      <div className="chart__col" key={month.key}>
                        <span className="chart__value">{formatMoneyShort(month.revenue)}</span>
                        <div className="chart__track">
                          <div
                            className="chart__fill"
                            style={{ height: `${Math.round((month.revenue / chartMax) * 100)}%` }}
                          />
                        </div>
                        <span className="chart__label">{month.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="chart__foot">
                    <span>Bookings: {stats.revenueByMonth.reduce((sum, month) => sum + month.bookings, 0)}</span>
                    <span>Total in ledger: {formatMoney(stats.totalRevenue)}</span>
                  </div>
                </div>
              </section>

              <section className="admin-panel" aria-labelledby="quick-heading">
                <div className="admin-panel__head">
                  <h2 className="admin-panel__title" id="quick-heading">
                    Quick counts
                  </h2>
                </div>
                <div className="admin-quick">
                  <Link to="/admin/bookings">
                    <span className="admin-quick__label">All bookings</span>
                    <span className="admin-quick__value">{stats.totalBookings}</span>
                  </Link>
                  <Link to="/admin/inquiries">
                    <span className="admin-quick__label">Enquiries</span>
                    <span className="admin-quick__value">{stats.newInquiries}</span>
                  </Link>
                  <Link to="/admin/rooms">
                    <span className="admin-quick__label">Rooms</span>
                    <span className="admin-quick__value">{stats.totalRooms}</span>
                  </Link>
                  <Link to="/admin/users">
                    <span className="admin-quick__label">Guest accounts</span>
                    <span className="admin-quick__value">{stats.totalGuests}</span>
                  </Link>
                </div>
              </section>
            </div>

            <section className="admin-panel" aria-labelledby="recent-heading" style={{ marginTop: '1rem' }}>
              <div className="admin-panel__head">
                <h2 className="admin-panel__title" id="recent-heading">
                  Latest bookings
                </h2>
                <Link to="/admin/bookings" className="text-link" style={{ fontSize: '0.72rem' }}>
                  View all
                </Link>
              </div>
              {stats.recentBookings.length === 0 ? (
                <div className="admin-panel__body">
                  <p style={{ color: 'var(--ink-muted)' }}>No bookings have come in yet.</p>
                </div>
              ) : (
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
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentBookings.map((booking) => (
                        <tr key={booking._id}>
                          <td>
                            <span className="mono">{booking.code}</span>
                            <span className="admin-card__meta" style={{ display: 'block' }}>
                              {formatDate(booking.createdAt)}
                            </span>
                          </td>
                          <td>{booking.guestName}</td>
                          <td>{booking.room?.name || '—'}</td>
                          <td>{formatDateRange(booking.checkIn, booking.checkOut)}</td>
                          <td className="cell-num">{formatMoney(booking.totalPrice)}</td>
                          <td>
                            <StatusBadge status={booking.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )
      )}
    </>
  );
}
