import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { apiRequest } from '../lib/api';

interface AdminStats {
  totalUsers: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalPayments: number;
  completedPayments: number;
  totalPaidAmount: number;
  totalDestinations: number;
  totalReviews: number;
}

export function AdminDashboardPage() {
  const [tab, setTab] = useState<'overview' | 'bookings' | 'users' | 'destinations' | 'reviews' | 'audit'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    setError(null);
    try {
      const [s, b, u, d, r, a] = await Promise.all([
        apiRequest<{ stats: AdminStats }>('/api/admin/stats'),
        apiRequest<{ bookings: any[] }>('/api/admin/bookings'),
        apiRequest<{ users: any[] }>('/api/admin/users'),
        apiRequest<{ destinations: any[] }>('/api/admin/destinations'),
        apiRequest<{ reviews: any[] }>('/api/admin/reviews'),
        apiRequest<{ auditLogs: any[] }>('/api/admin/audit-logs'),
      ]);
      setStats(s.stats);
      setBookings(b.bookings);
      setUsers(u.users);
      setDestinations(d.destinations);
      setReviews(r.reviews);
      setAuditLogs(a.auditLogs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin console.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUserActive = async (userId: string, currentActive: boolean) => {
    await apiRequest(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: !currentActive }),
    });
    loadAll();
  };

  const toggleReviewApproval = async (reviewId: string, currentApproved: boolean) => {
    await apiRequest(`/api/admin/reviews/${reviewId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_approved: !currentApproved }),
    });
    loadAll();
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    await apiRequest(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const deleteDestination = async (destId: string) => {
    await apiRequest(`/api/admin/destinations/${destId}`, { method: 'DELETE' });
    loadAll();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C13D79]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Server-Enforced Admin Console
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-[#24212A]">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['overview', 'bookings', 'users', 'destinations', 'reviews', 'audit'] as const).map(
            (t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                  tab === t
                    ? 'bg-[#C13D79] text-white'
                    : 'border border-[#F2DCE6] bg-white text-[#24212A] hover:border-[#E88AB4]'
                }`}
              >
                {t}
              </button>
            ),
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {tab === 'overview' && stats && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Total Bookings', value: `${stats.totalBookings} (${stats.confirmedBookings} confirmed)` },
            { label: 'Verified Payments', value: `${stats.completedPayments} / ${stats.totalPayments}` },
            { label: 'Verified Paid Volume', value: `$${stats.totalPaidAmount.toFixed(2)}` },
          ].map((stat) => (
            <div key={stat.label} className="roamora-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C13D79]">{stat.label}</p>
              <p className="mt-2 font-display text-3xl font-bold text-[#24212A]">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="roamora-card mt-8 overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#F2DCE6] text-xs uppercase text-[#C13D79]">
              <tr>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Traveler</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b border-[#F2DCE6]/60">
                  <td className="py-3 pr-4 font-semibold">{b.title}</td>
                  <td className="py-3 pr-4 text-xs">{b.profiles?.email}</td>
                  <td className="py-3 pr-4">
                    {b.currency} {Number(b.total_amount).toFixed(2)}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="py-3">
                    <select
                      aria-label={`Change status for ${b.title}`}
                      value={b.status}
                      onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                      className="rounded-lg border border-[#F2DCE6] px-2 py-1 text-xs"
                    >
                      <option value="pending_payment">pending_payment</option>
                      <option value="confirmed">confirmed</option>
                      <option value="cancellation_requested">cancellation_requested</option>
                      <option value="cancelled">cancelled</option>
                      <option value="refunded">refunded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="roamora-card mt-8 overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#F2DCE6] text-xs uppercase text-[#C13D79]">
              <tr>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Active</th>
                <th className="py-2">Manage</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[#F2DCE6]/60">
                  <td className="py-3 pr-4">{u.email}</td>
                  <td className="py-3 pr-4">{u.full_name || '—'}</td>
                  <td className="py-3 pr-4 font-semibold uppercase text-[#C13D79]">{u.role}</td>
                  <td className="py-3 pr-4">{u.is_active ? 'Active' : 'Disabled'}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u.id, u.is_active)}
                      className="rounded-full border border-[#E88AB4] px-3 py-1 text-xs font-semibold text-[#C13D79]"
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'destinations' && (
        <div className="roamora-card mt-8 space-y-3 p-5">
          {destinations.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between rounded-xl border border-[#F2DCE6] bg-[#FFF8FB] p-3.5 text-sm"
            >
              <div>
                <strong>
                  {d.name}, {d.country}
                </strong>{' '}
                <span className="text-xs text-[#24212A]/65">({d.iata_city_code})</span>
              </div>
              <button
                type="button"
                onClick={() => deleteDestination(d.id)}
                className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="roamora-card mt-8 space-y-3 p-5">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2DCE6] bg-[#FFF8FB] p-4 text-sm"
            >
              <div>
                <p className="font-semibold">
                  {r.title} ({r.rating}/5)
                </p>
                <p className="text-xs text-[#24212A]/75">{r.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleReviewApproval(r.id, r.is_approved)}
                className="rounded-full border border-[#E88AB4] px-3 py-1 text-xs font-semibold text-[#C13D79]"
              >
                {r.is_approved ? 'Hide Review' : 'Approve Review'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="roamora-card mt-8 space-y-2 p-5 text-xs">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2DCE6] bg-[#FFF8FB] px-3.5 py-2.5"
            >
              <div>
                <strong className="text-[#C13D79]">{log.action}</strong> · {log.resource_type}{' '}
                {log.resource_id}
              </div>
              <div className="text-[#24212A]/70">
                {log.actor_email || 'system'} · {new Date(log.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
