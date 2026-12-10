import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_LABELS, ROLES } from '../../features/auth/roles.js';

export function AppLayout() {
  const { user, restaurant, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Overview', roles: Object.values(ROLES) },
    { to: '/staff', label: 'Staff', roles: [ROLES.OWNER, ROLES.ADMIN] },
    { to: '/settings/restaurant', label: 'Restaurant Settings', roles: [ROLES.OWNER, ROLES.ADMIN] },
    { to: '/kitchen', label: 'Kitchen', roles: [ROLES.OWNER, ROLES.ADMIN, ROLES.KITCHEN_STAFF] },
    { to: '/waiter', label: 'Waiter', roles: [ROLES.OWNER, ROLES.ADMIN, ROLES.WAITER] },
    { to: '/cashier', label: 'Cashier', roles: [ROLES.OWNER, ROLES.ADMIN, ROLES.CASHIER] },
  ].filter((item) => item.roles.includes(user?.role));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-lg font-bold tracking-tight text-emerald-400">
              SmartDine
            </Link>
            {restaurant && (
              <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-0.5 text-xs text-slate-200">
                {restaurant.name} ({restaurant.slug})
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-300">{user?.name}</span>
            <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs font-medium text-emerald-300">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        <nav className="mx-auto max-w-6xl px-4 pb-2 flex flex-wrap gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/"
            className={({ isActive }) =>
              `rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`
            }
          >
            System Health
          </NavLink>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
