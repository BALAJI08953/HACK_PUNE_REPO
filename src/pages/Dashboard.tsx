import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, SearchCheck, Shield, Sparkles, TrendingUp } from 'lucide-react';
import { api, type HealthResponse, type HistoryItem } from '../services/api';
import { EmptyState, ErrorPanel, LoadingPanel } from '../components/feedback/StatusViews';

export default function Dashboard() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.health(), api.history(5)])
      .then(([healthResponse, historyResponse]) => {
        if (!active) return;
        setHealth(healthResponse);
        setHistory(historyResponse.items);
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const riskOverview = useMemo(() => {
    const scored = history.filter((item) => item.risk_level);
    return {
      total: history.length,
      high: scored.filter((item) => item.risk_level === 'HIGH').length,
      medium: scored.filter((item) => item.risk_level === 'MEDIUM').length,
      low: scored.filter((item) => item.risk_level === 'LOW').length,
    };
  }, [history]);

  return (
    <div className="space-y-6">
      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Shield className="h-4 w-4" aria-hidden="true" />
            Round-1 fintech safety platform
          </div>
          <h1 className="text-3xl font-black text-slate-950 sm:text-4xl lg:text-5xl">FINSHIELD</h1>
          <p className="mt-3 text-xl font-semibold text-slate-800">Protect your money. Make smarter opportunities.</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Detect suspicious financial messages, check risky URLs, and discover suitable small-scale opportunities with transparent decision-support signals.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to="/analyze" className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
              Analyze Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/opportunities" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
              Explore Opportunities <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
          <p className="text-sm font-semibold text-emerald-300">Backend status</p>
          {loading ? (
            <div className="mt-4 h-20 animate-pulse rounded-lg bg-white/10" />
          ) : health ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-white/10 p-4">
                <span className="text-sm text-slate-200">API</span>
                <span className="rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-emerald-950">{health.status}</span>
              </div>
              <p className="text-sm text-slate-300">Mode: {health.ai_provider_mode || 'unknown'}</p>
              <p className="text-xs leading-5 text-slate-400">Fallback mode is treated as demo-safe deterministic analysis, not live market intelligence.</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-rose-200">{error}</p>
          )}
        </div>
      </section>

      {error ? <ErrorPanel message={error} /> : null}

      <section className="grid gap-5 lg:grid-cols-3">
        <InfoCard icon={SearchCheck} title="Financial message safety" text="Paste suspect banking, KYC, OTP, or account-threat messages and get a transparent risk view." to="/analyze" />
        <InfoCard icon={Sparkles} title="Opportunity recommendations" text="Match budget, skills, time, and location against responsible small-scale opportunity options." to="/opportunities" />
        <InfoCard icon={TrendingUp} title="Compare options" text="Compare capital needs, risk, liquidity, horizon, upside language, and suitability factors." to="/compare" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Risk Overview</h2>
          <p className="mt-1 text-sm text-slate-500">Based on recent backend history. Demo-safe when backend runs in fallback mode.</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2">
            <RiskTile label="Recent" value={riskOverview.total} tone="bg-slate-100 text-slate-900" />
            <RiskTile label="High" value={riskOverview.high} tone="bg-rose-50 text-rose-800" />
            <RiskTile label="Medium" value={riskOverview.medium} tone="bg-amber-50 text-amber-900" />
            <RiskTile label="Low" value={riskOverview.low} tone="bg-emerald-50 text-emerald-800" />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-950">Recent Analysis</h2>
            <Link to="/history" className="text-sm font-semibold text-emerald-700 hover:text-emerald-900">View all</Link>
          </div>
          <div className="mt-4">
            {loading ? <LoadingPanel label="Loading recent analyses..." /> : history.length ? <RecentList items={history} /> : <EmptyState title="No analyses yet." action={<Link className="text-sm font-bold text-emerald-700" to="/analyze">Run your first analysis</Link>} />}
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ icon: Icon, title, text, to }: { icon: React.ElementType; title: string; text: string; to: string }) {
  return (
    <Link to={to} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
      <Icon className="h-6 w-6 text-emerald-700" aria-hidden="true" />
      <h2 className="mt-4 text-lg font-bold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </Link>
  );
}

function RiskTile({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`rounded-lg p-4 ${tone}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}

function RecentList({ items }: { items: HistoryItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <Clock className="mt-1 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{item.summary}</p>
            <p className="mt-1 text-xs text-slate-500">{new Date(item.timestamp).toLocaleString()}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
