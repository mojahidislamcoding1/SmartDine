import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS, ROLES } from '../features/auth/roles.js';
import { api, extractApiError } from '../services/api.js';

export function StaffManagementPage() {
  const { user } = useAuth();
  const isOwner = user?.role === ROLES.OWNER;

  const creatableRoles = isOwner
    ? [ROLES.ADMIN, ROLES.KITCHEN_STAFF, ROLES.WAITER, ROLES.CASHIER]
    : [ROLES.KITCHEN_STAFF, ROLES.WAITER, ROLES.CASHIER];

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: ROLES.WAITER,
  });
  const [submitting, setSubmitting] = useState(false);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/staff');
      setStaff(res.data.data.staff || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load staff members'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/staff', form);
      setStaff((prev) => [res.data.data.member, ...prev]);
      setForm({ name: '', email: '', password: '', role: ROLES.WAITER });
    } catch (err) {
      setError(extractApiError(err, 'Failed to create staff member'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (member) => {
    setError('');
    try {
      const res = await api.patch(`/staff/${member.id}`, { isActive: !member.isActive });
      const updated = res.data.data.member;
      setStaff((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err) {
      setError(extractApiError(err, 'Failed to update staff status'));
    }
  };

  const handleDelete = async (member) => {
    setError('');
    try {
      await api.delete(`/staff/${member.id}`);
      setStaff((prev) => prev.filter((m) => m.id !== member.id));
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete staff member'));
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h1 className="text-xl font-bold">Staff & Role Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Add and manage staff accounts scoped strictly to your restaurant.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-800/60 bg-rose-950/40 p-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            required
            minLength={2}
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="email"
            required
            placeholder="staff@restaurant.com"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (8+ chars)"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          >
            {creatableRoles.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Adding...' : 'Add Staff'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-lg font-semibold">Team Members ({staff.length})</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-400">Loading staff...</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {staff.map((member) => {
                  const canManage =
                    member.role !== ROLES.OWNER &&
                    member.id !== user?.id &&
                    (isOwner || member.role !== ROLES.ADMIN);

                  return (
                    <tr key={member.id}>
                      <td className="py-3 pr-4 font-medium text-slate-100">{member.name}</td>
                      <td className="py-3 pr-4 text-slate-300">{member.email}</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-200">
                          {ROLE_LABELS[member.role] || member.role}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`text-xs font-medium ${
                            member.isActive ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {member.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        {canManage ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(member)}
                              className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
                            >
                              {member.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(member)}
                              className="rounded border border-rose-800/70 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/60 cursor-pointer"
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
