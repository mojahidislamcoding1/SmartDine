import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../features/auth/roles.js';

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-2xl border border-rose-800/60 bg-slate-900/70 p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">403 Forbidden</p>
        <h1 className="mt-2 text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-400">
          Your current role (
          <span className="text-slate-200 font-medium">{ROLE_LABELS[user?.role] || 'Guest'}</span>)
          does not have permission to view this page.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          Back to Overview
        </Link>
      </section>
    </main>
  );
}
