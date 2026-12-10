import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS, ROLES } from '../features/auth/roles.js';

export function DashboardPage() {
  const { user, restaurant } = useAuth();
  const isManagerial = [ROLES.OWNER, ROLES.ADMIN].includes(user?.role);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Tenant Workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold">Welcome, {user?.name}</h1>
        <p className="mt-1 text-sm text-slate-400">
          Signed in as <span className="text-slate-200 font-medium">{ROLE_LABELS[user?.role]}</span>{' '}
          for <span className="text-slate-200 font-medium">{restaurant?.name}</span>.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Tenant ID</p>
            <p className="mt-1 font-mono text-xs text-slate-200 break-all">
              {user?.restaurantId}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Restaurant Slug</p>
            <p className="mt-1 font-mono text-sm text-emerald-400">{restaurant?.slug}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Subscription</p>
            <p className="mt-1 text-sm font-semibold uppercase text-slate-200">
              {restaurant?.subscriptionStatus} ({restaurant?.currency})
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isManagerial && (
          <>
            <Link
              to="/staff"
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-emerald-500/60"
            >
              <h2 className="font-semibold text-slate-100">Staff & Roles</h2>
              <p className="mt-1 text-xs text-slate-400">
                Manage Admin, Kitchen Staff, Waiter, and Cashier accounts isolated to this restaurant.
              </p>
            </Link>

            <Link
              to="/settings/restaurant"
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-emerald-500/60"
            >
              <h2 className="font-semibold text-slate-100">Restaurant Settings</h2>
              <p className="mt-1 text-xs text-slate-400">
                Update restaurant name, contact info, address, and default currency.
              </p>
            </Link>
          </>
        )}

        {[ROLES.OWNER, ROLES.ADMIN, ROLES.KITCHEN_STAFF].includes(user?.role) && (
          <Link
            to="/kitchen"
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-emerald-500/60"
          >
            <h2 className="font-semibold text-slate-100">Kitchen Workspace</h2>
            <p className="mt-1 text-xs text-slate-400">
              Role-protected kitchen display route (operational KDS arrives in Phase 6).
            </p>
          </Link>
        )}

        {[ROLES.OWNER, ROLES.ADMIN, ROLES.WAITER].includes(user?.role) && (
          <Link
            to="/waiter"
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-emerald-500/60"
          >
            <h2 className="font-semibold text-slate-100">Waiter Workspace</h2>
            <p className="mt-1 text-xs text-slate-400">
              Role-protected floor & service route (waiter alerts arrive in Phase 7).
            </p>
          </Link>
        )}

        {[ROLES.OWNER, ROLES.ADMIN, ROLES.CASHIER].includes(user?.role) && (
          <Link
            to="/cashier"
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-emerald-500/60"
          >
            <h2 className="font-semibold text-slate-100">Cashier Workspace</h2>
            <p className="mt-1 text-xs text-slate-400">
              Role-protected billing route (cash settlement & receipts arrive in Phase 8).
            </p>
          </Link>
        )}
      </section>
    </div>
  );
}
