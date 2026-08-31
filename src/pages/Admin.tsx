import React, { useMemo, useState } from 'react';
import { AlertTriangle, Building2, CheckCircle2, Landmark, TrendingUp } from 'lucide-react';
import { fundedBusinesses } from '../data/demoData';
import { formatInr } from '../state/DemoContext';

export default function Admin() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const businesses = useMemo(() => fundedBusinesses.filter((biz) => biz.region === 'South' || biz.business.includes('ByteStart')), []);
  const capital = businesses.reduce((sum, biz) => sum + biz.funding, 0);
  const txVolume = businesses.reduce((sum, biz) => sum + biz.reportedRevenue, 0);
  const overdue = businesses.filter((biz) => biz.promiseStatus === 'OVERDUE').length;
  const riskFlags = businesses.filter((biz) => biz.riskLevel !== 'LOW').length;

  if (!unlocked) {
    return <main className="mx-auto max-w-md space-y-5"><header className="rounded-2xl bg-slate-950 p-5 text-white"><p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Admin</p><h1 className="mt-2 text-3xl font-black">Bengaluru Regional Admin</h1><p className="mt-3 text-sm text-slate-300">Separate synthetic admin account. PIN: 9999.</p></header><form onSubmit={(event) => { event.preventDefault(); if (pin === '9999') setUnlocked(true); }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><label className="grid gap-2 text-sm font-bold">Admin PIN<input inputMode="numeric" value={pin} onChange={(event) => setPin(event.target.value.slice(0, 4))} className="rounded-xl border border-slate-300 px-3 py-3 text-lg font-black tracking-[0.35em]" /></label><button className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Open Admin Dashboard</button></form></main>;
  }

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-slate-950 p-5 text-white shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Bengaluru Regional Admin</p>
        <h1 className="mt-2 text-3xl font-black">Business monitoring dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Synthetic monitoring across businesses, investments, transactions, obligations, growth, and risk.</p>
      </header>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Building2} label="Registered businesses" value={String(businesses.length)} />
        <Metric icon={CheckCircle2} label="Active businesses" value={String(businesses.filter((biz) => biz.businessStatus === 'ACTIVE').length)} />
        <Metric icon={Landmark} label="Capital deployed" value={formatInr(capital)} />
        <Metric icon={AlertTriangle} label="Risk flags" value={String(riskFlags)} />
        <Metric icon={TrendingUp} label="Total transactions" value={formatInr(txVolume)} />
        <Metric icon={CheckCircle2} label="Completed deals" value="1" />
        <Metric icon={AlertTriangle} label="Pending deals" value={String(businesses.length)} />
        <Metric icon={AlertTriangle} label="Overdue obligations" value={String(overdue)} />
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-slate-200 bg-slate-100 p-4 text-xs font-black uppercase tracking-wide text-slate-500 sm:grid-cols-[1fr_0.8fr_0.8fr_0.7fr]">
            <span>Business</span><span>Promise</span><span>Verification</span><span>Risk</span>
          </div>
          {businesses.map((biz) => <article key={biz.id} className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-[1fr_0.8fr_0.8fr_0.7fr]"><div><p className="font-black">{biz.business}</p><p className="text-xs text-slate-500">{biz.investor} - {formatInr(biz.funding)}</p></div><Badge text={biz.promiseStatus} /><Badge text={biz.verificationStatus} /><Badge text={biz.riskLevel} /></article>)}
        </div>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Investor / business / FINSHIELD</h2>
          {businesses.map((biz) => <div key={biz.id} className="mt-4 rounded-xl bg-slate-50 p-4"><p className="font-black">{biz.business}</p><div className="mt-3 grid gap-2 text-sm"><p><strong>Investor earnings:</strong> {formatInr(Math.round(biz.amountFulfilled * 0.7))}</p><p><strong>Business outcome:</strong> {formatInr(biz.reportedRevenue)} reported revenue</p><p><strong>FINSHIELD fees:</strong> {formatInr(Math.round(biz.funding * 0.015))}</p><p><strong>Outstanding:</strong> {formatInr(biz.outstandingAmount)}</p></div></div>)}
        </article>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        {businesses.map((biz) => <article key={biz.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">{biz.business} activity score</h2><p className="mt-2 text-4xl font-black">{biz.activityScore}/100</p><div className="mt-3 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-emerald-500" style={{ width: `${biz.activityScore}%` }} /></div><p className="mt-3 text-sm leading-6 text-slate-600">{biz.evidence.join(', ')}. Score uses synthetic transaction activity, payment frequency, reported revenue, verification recency, customer activity, and investment utilization.</p><div className="mt-4 grid gap-2 text-sm"><p><strong>Agreed terms:</strong> {biz.promisedObligation}</p><p><strong>Due date:</strong> {biz.dueDate}</p><p><strong>Fulfilled:</strong> {formatInr(biz.amountFulfilled)}</p><p><strong>Outstanding:</strong> {formatInr(biz.outstandingAmount)}</p></div></article>)}
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><Icon className="h-5 w-5 text-emerald-700" /><p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-xl font-black text-slate-950">{value}</p></article>;
}

function Badge({ text }: { text: string }) {
  const tone = text.includes('HIGH') || text.includes('OVERDUE') || text.includes('FLAGGED') ? 'bg-rose-50 text-rose-800' : text.includes('PENDING') || text.includes('REVIEW') || text.includes('MEDIUM') || text.includes('PARTIALLY') ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-800';
  return <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-black ${tone}`}>{text}</span>;
}
