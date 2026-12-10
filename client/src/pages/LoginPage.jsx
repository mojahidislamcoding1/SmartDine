import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { extractApiError } from '../services/api.js';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [restaurantSlug, setRestaurantSlug] = useState('');
  const [showSlugField, setShowSlugField] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({
        email: email.trim(),
        password,
        ...(restaurantSlug.trim() ? { restaurantSlug: restaurantSlug.trim() } : {}),
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.response?.data?.code === 'RESTAURANT_SLUG_REQUIRED') {
        setShowSlugField(true);
      }
      setError(extractApiError(err, 'Unable to sign in'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          SmartDine SaaS
        </p>
        <h1 className="mt-1 text-2xl font-bold">Sign in to your restaurant</h1>
        <p className="mt-1 text-sm text-slate-400">
          Access your isolated restaurant workspace using your staff or owner account.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-800/60 bg-rose-950/40 p-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@restaurant.com"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {(showSlugField || restaurantSlug) && (
            <div>
              <label htmlFor="restaurantSlug" className="block text-xs font-medium text-slate-300">
                Restaurant Slug
              </label>
              <input
                id="restaurantSlug"
                type="text"
                value={restaurantSlug}
                onChange={(e) => setRestaurantSlug(e.target.value)}
                placeholder="e.g. urban-bistro"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}

          {!showSlugField && (
            <button
              type="button"
              onClick={() => setShowSlugField(true)}
              className="text-xs text-slate-400 hover:text-emerald-400 cursor-pointer"
            >
              Belong to multiple restaurants? Specify restaurant slug
            </button>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
          <Link to="/register" className="text-emerald-400 hover:underline">
            Register a new restaurant
          </Link>
          <Link to="/" className="hover:text-slate-200">
            System Health
          </Link>
        </div>
      </section>
    </main>
  );
}
