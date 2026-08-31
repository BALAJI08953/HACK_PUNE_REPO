import React, { useMemo, useState } from 'react';
import { Building2, CheckCircle2 } from 'lucide-react';
import { fundedBusinesses, opportunities } from '../data/demoData';
import { formatInr } from '../state/DemoContext';

export default function Raise() {
  const [funding, setFunding] = useState('280000');
  const [purpose, setPurpose] = useState('Kitchen equipment and first-month inventory');
  const [submitted, setSubmitted] = useState(false);
  const valid = useMemo(() => Number(funding) > 0 && Number(funding) <= 500000, [funding]);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Raise Money</p>
        <h1 className="mt-2 text-3xl font-black">Capital request concept</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Businesses can prepare a synthetic funding request up to Rs 5,00,000 and see how it connects to investor matching and regional monitoring.</p>
      </header>
      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={(event) => { event.preventDefault(); if (valid) setSubmitted(true); }} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <Building2 className="h-6 w-6 text-emerald-700" />
          <h2 className="mt-3 text-xl font-black">Funding requirement</h2>
          <div className="mt-4 grid gap-3">
            <Field label="Business" placeholder="Demo business name" />
            <label className="grid gap-2 text-sm font-bold">Funding required<input inputMode="numeric" value={funding} onChange={(event) => setFunding(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3" /></label>
            <label className="grid gap-2 text-sm font-bold">Purpose<textarea value={purpose} onChange={(event) => setPurpose(event.target.value)} className="min-h-[92px] rounded-lg border border-slate-300 px-3 py-3" /></label>
            <Field label="Location" placeholder="Pune, West" />
            <Field label="Stake / terms" placeholder="8% demo revenue share" />
            <Field label="Timeline" placeholder="6-12 months" />
          </div>
          <p className={`mt-3 text-sm font-bold ${valid ? 'text-emerald-700' : 'text-rose-700'}`}>{valid ? 'Inside MVP funding limit.' : 'Maximum MVP funding is Rs 5,00,000.'}</p>
          <button disabled={!valid} className="mt-4 w-full rounded-lg bg-slate-950 px-4 py-3 text-sm font-black text-white disabled:opacity-50">Create Demo Request</button>
          {submitted ? <p className="mt-3 flex gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800"><CheckCircle2 className="h-5 w-5" />Demo request prepared for investor matching.</p> : null}
        </form>
        <div className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">Marketplace examples</h2>
            <div className="mt-4 space-y-3">{opportunities.map((opp) => <article key={opp.id} className="rounded-lg bg-slate-50 p-4"><p className="font-black">{opp.owner}</p><p className="mt-1 text-sm text-slate-600">{opp.title}</p><p className="mt-2 text-sm font-bold text-emerald-700">{formatInr(opp.fundingRequired)} - {opp.region}</p></article>)}</div>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">Admin connection</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Funded opportunities become business records by region with verification, activity score, promise tracking, and risk indicators.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{fundedBusinesses.slice(0, 2).map((biz) => <div key={biz.id} className="rounded-lg bg-slate-50 p-3"><p className="font-black">{biz.business}</p><p className="text-sm text-slate-600">{biz.promiseStatus}</p></div>)}</div>
          </section>
        </div>
      </section>
    </div>
  );
}

function Field({ label, placeholder }: { label: string; placeholder: string }) {
  return <label className="grid gap-2 text-sm font-bold">{label}<input placeholder={placeholder} className="rounded-lg border border-slate-300 px-3 py-3" /></label>;
}
