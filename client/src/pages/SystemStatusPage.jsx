import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

export function SystemStatusPage() {
  const { isAuthenticated } = useAuth();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const response = await api.get('/health');
      setHealth(response.data);
    } catch (error) {
      if (error.response?.data?.data) {
        setHealth(error.response.data);
      } else {
        setHealth(null);
        setErrorMessage(error.message || 'Unable to reach SmartDine backend API.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const dbStatus = health?.data?.database?.status || 'unknown';
  const isDbConnected = dbStatus === 'connected';

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <section className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Phase 1 Foundation
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">SmartDine SaaS Platform</h1>
            <p className="mt-1 text-sm text-slate-400">
              Multi-tenant QR-based Smart Restaurant Management System
            </p>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={loading}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Checking...' : 'Re-check Health'}
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Backend API</p>
            <p className="mt-2 text-lg font-semibold">
              {errorMessage ? (
                <span className="text-rose-400">Unreachable</span>
              ) : health ? (
                <span className="text-emerald-400">Online</span>
              ) : (
                <span className="text-slate-400">Checking...</span>
              )}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {health?.data?.architecture || 'modular-monolith-multi-tenant'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">MongoDB Connection</p>
            <p className="mt-2 text-lg font-semibold">
              {errorMessage ? (
                <span className="text-slate-500">Unknown</span>
              ) : (
                <span className={isDbConnected ? 'text-emerald-400' : 'text-amber-400'}>
                  {dbStatus}
                </span>
              )}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {health?.data?.database?.dbName
                ? `Database: ${health.data.database.dbName}`
                : 'Configure MONGODB_URI and start MongoDB'}
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-rose-800/60 bg-rose-950/40 p-4 text-sm text-rose-200">
            {errorMessage}
          </div>
        )}

        {health?.message && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
            <span className="font-medium text-slate-100">Status Message: </span>
            {health.message}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Open Workspace
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Register Restaurant
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
