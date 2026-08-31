import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History as HistoryIcon, RefreshCw } from 'lucide-react';
import { api, type HistoryItem } from '../services/api';
import { DemoBadge, EmptyState, ErrorPanel, LoadingPanel } from '../components/feedback/StatusViews';
import { useDemo } from '../state/DemoContext';

export default function History() {
  const { selectedAccount, transactions } = useDemo();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    api.history(50)
      .then((response) => setItems(response.items))
      .catch(() => {
        setItems(demoHistory(selectedAccount.name, transactions));
        setError('Backend history is unavailable, so this page is showing deterministic demo history.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Analysis History</p>
          <h1 className="mt-2 text-3xl font-black text-slate-950">Recent backend analyses</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">History stores metadata only. Raw financial messages and sensitive content are not shown here.</p>
        </div>
        <button onClick={load} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
        </button>
      </header>

      {error ? <ErrorPanel message={error} /> : null}
      {loading ? <LoadingPanel label="Loading analysis history..." /> : items.length ? <HistoryList items={items} /> : <EmptyState title="No demo activity yet." action={<Link to="/" className="inline-flex rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white">Back to Home</Link>} />}
    </div>
  );
}

function demoHistory(accountName: string, transactions: ReturnType<typeof useDemo>['transactions']): HistoryItem[] {
  return transactions.slice(0, 5).map((tx, index) => ({
    id: index + 1,
    analysis_type: tx.type === 'investment' ? 'investment_demo' : 'payment_demo',
    timestamp: tx.date,
    risk_level: tx.amount > 100000 ? 'MEDIUM' : 'LOW',
    risk_score: tx.amount > 100000 ? 44 : 18,
    summary: `${accountName}: ${tx.title} for INR ${tx.amount.toLocaleString('en-IN')} is recorded as synthetic demo activity.`,
    is_demo_data: true,
    data_source: 'synthetic_demo',
  }));
}

function HistoryList({ items }: { items: HistoryItem[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="hidden grid-cols-[0.9fr_1fr_0.7fr_0.7fr_1.5fr_0.7fr] gap-4 border-b border-slate-200 bg-slate-100 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 lg:grid">
        <span>Type</span><span>Date/time</span><span>Risk</span><span>Score</span><span>Summary</span><span>Source</span>
      </div>
      <div className="divide-y divide-slate-200">
        {items.map((item) => (
          <article key={item.id} className="grid gap-3 p-4 lg:grid-cols-[0.9fr_1fr_0.7fr_0.7fr_1.5fr_0.7fr] lg:items-center">
            <div className="flex items-center gap-2 font-bold text-slate-950"><HistoryIcon className="h-4 w-4 text-emerald-700" aria-hidden="true" />{item.analysis_type}</div>
            <p className="text-sm text-slate-600">{new Date(item.timestamp).toLocaleString()}</p>
            <p><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${riskClass(item.risk_level)}`}>{item.risk_level || 'N/A'}</span></p>
            <p className="text-sm font-bold text-slate-900">{item.risk_score ?? 'N/A'}</p>
            <p className="text-sm leading-6 text-slate-700">{item.summary}</p>
            <p>{item.is_demo_data || item.data_source === 'synthetic_demo' ? <DemoBadge show /> : <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">Backend</span>}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function riskClass(level?: string | null) {
  if (level === 'HIGH') return 'bg-rose-50 text-rose-800';
  if (level === 'MEDIUM') return 'bg-amber-50 text-amber-900';
  if (level === 'LOW') return 'bg-emerald-50 text-emerald-800';
  return 'bg-slate-100 text-slate-600';
}
