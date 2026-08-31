import React, { useEffect, useState } from 'react';
import { Database, LockKeyhole, ServerCog, ShieldCheck } from 'lucide-react';
import { api, type HealthResponse } from '../services/api';
import { ErrorPanel, LoadingPanel } from '../components/feedback/StatusViews';
import { formatInr, useDemo } from '../state/DemoContext';
import type { DemoAccountId } from '../types/demo';

export default function Settings() {
  const { accounts, selectedAccount, switchAccount } = useDemo();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.health()
      .then(setHealth)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Settings</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">FINSHIELD information</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Environment, privacy, backend, demo-mode visibility, and account switching for the Round-1 prototype.</p>
      </header>

      {error ? <ErrorPanel message={error} /> : null}
      {loading ? <LoadingPanel label="Checking backend status..." /> : null}

      <section className="grid gap-4 lg:grid-cols-2">
        <SettingCard icon={ShieldCheck} title="Product scope" text="FINSHIELD covers payments, markets, global intelligence, investment marketplace, insurance, planning, history, and profile-aware demo flows for Round 1." />
        <SettingCard icon={ServerCog} title="API backend" text={`Base URL: ${api.baseUrl}. Status: ${health?.status || 'unavailable'}. Environment: ${health?.environment || 'unknown'}.`} />
        <SettingCard icon={Database} title="Demo mode status" text={`AI provider mode: ${health?.ai_provider_mode || 'frontend deterministic demo'}. Synthetic financial, market, currency, and opportunity data is labelled as demo data.`} />
        <SettingCard icon={LockKeyhole} title="Privacy" text="The frontend does not store financial messages, OTPs, PINs, banking credentials, or card data in browser storage or URL parameters." />
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">Switch demo account</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Changing the synthetic profile updates dashboard, planning, insurance, and investment views.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {accounts.map((account) => (
            <button key={account.id} onClick={() => switchAccount(account.id as DemoAccountId)} className={`rounded-lg border p-4 text-left ${selectedAccount.id === account.id ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
              <p className="font-black">{account.name}</p>
              <p className="mt-1 text-sm text-slate-600">{account.employment} • {account.risk}</p>
              <p className="mt-2 text-sm font-bold text-slate-950">{formatInr(account.income)}/month</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function SettingCard({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <Icon className="h-6 w-6 text-emerald-700" aria-hidden="true" />
      <h2 className="mt-4 text-lg font-bold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </article>
  );
}
