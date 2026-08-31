import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import { api, type ComparisonItem } from '../services/api';
import { EmptyState, ErrorPanel } from '../components/feedback/StatusViews';

export default function Compare() {
  const [options, setOptions] = useState('Fixed Deposit, Equity Mutual Fund');
  const [capital, setCapital] = useState('Fixed Deposit: INR 10,000+');
  const [items, setItems] = useState<ComparisonItem[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setItems([]);
    const parsedOptions = options.split(',').map((option) => option.trim()).filter(Boolean);
    if (parsedOptions.length < 2) return setError('Enter at least two options to compare.');
    setLoading(true);
    try {
      const response = await api.compare({ options: parsedOptions, capital_requirements: parseCapital(capital) });
      setItems(response.comparison);
      setDisclaimer(response.disclaimer);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Compare</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">Compare opportunities and financial options</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Use backend decision support for capital, risk, liquidity, time horizon, potential upside language, risks, and suitability.</p>
      </header>

      <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-900">Options
            <textarea rows={3} value={options} onChange={(event) => setOptions(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-900">Capital requirements (optional)
            <textarea rows={3} value={capital} onChange={(event) => setCapital(event.target.value)} placeholder="Option: requirement, one per line" className="rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
          </label>
        </div>
        {error ? <div className="mt-4"><ErrorPanel message={error} /></div> : null}
        <button disabled={loading} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto">
          <Scale className="h-4 w-4" aria-hidden="true" /> {loading ? 'Comparing...' : 'Compare Options'}
        </button>
      </form>

      {items.length ? (
        <section className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => <ComparisonCard key={item.name} item={item} />)}
          <p className="xl:col-span-2 rounded-lg border border-slate-200 bg-slate-100 p-4 text-sm leading-6 text-slate-700">{disclaimer}</p>
        </section>
      ) : <EmptyState title="Run a comparison to see capital, risk, liquidity, horizon, upside language, risks, and suitability." />}
    </div>
  );
}

function parseCapital(value: string) {
  const entries = value.split('\n').flatMap((line) => line.split(',')).map((line) => line.trim()).filter(Boolean);
  const result: Record<string, string> = {};
  for (const entry of entries) {
    const [name, ...rest] = entry.split(':');
    if (name && rest.length) result[name.trim()] = rest.join(':').trim();
  }
  return Object.keys(result).length ? result : undefined;
}

function ComparisonCard({ item }: { item: ComparisonItem }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-black text-slate-950">{item.name}</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-800">{item.risk_category}</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Capital requirement" value={item.capital_requirement} />
        <Field label="Liquidity" value={item.liquidity} />
        <Field label="Time horizon" value={item.time_horizon} />
        <Field label="Potential upside" value={item.potential_return_range} />
      </div>
      <List title="Major risks" items={item.major_risks} />
      <List title="Suitability" items={item.suitability_factors} />
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-bold leading-5 text-slate-950">{value}</p></div>;
}

function List({ title, items }: { title: string; items: string[] }) {
  return <div className="mt-4"><h3 className="text-sm font-bold text-slate-950">{title}</h3><ul className="mt-2 space-y-1 text-sm leading-6 text-slate-600">{items.map((item) => <li key={item}>- {item}</li>)}</ul></div>;
}
