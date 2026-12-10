import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../features/auth/roles.js';

export function RoleWorkspacePage({ title, phaseHint }) {
  const { user, restaurant } = useAuth();

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Protected Role Route
      </p>
      <h1 className="mt-1 text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-slate-300">
        Access verified for <span className="font-semibold">{user?.name}</span> (
        {ROLE_LABELS[user?.role]}) inside tenant{' '}
        <span className="font-semibold">{restaurant?.name}</span>.
      </p>
      <p className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
        {phaseHint}
      </p>
    </section>
  );
}
