import React, { useMemo, useState } from 'react';
import { Bike, Car, HeartPulse, Plane, ShieldCheck, Umbrella } from 'lucide-react';
import { insuranceCatalog } from '../data/demoData';
import { formatInr, useDemo } from '../state/DemoContext';

const categories = [
  { key: 'CAR', icon: Car },
  { key: 'BIKE', icon: Bike },
  { key: 'HEALTH', icon: HeartPulse },
  { key: 'LIFE', icon: ShieldCheck },
  { key: 'RETIREMENT', icon: Umbrella },
  { key: 'TRAVEL', icon: Plane },
  { key: 'OTHER PROTECTION', icon: ShieldCheck },
] as const;

export default function Insurance() {
  const { selectedAccount } = useDemo();
  const [category, setCategory] = useState<keyof typeof insuranceCatalog>('CAR');
  const [budget, setBudget] = useState(String(Math.round(selectedAccount.income * 0.035)));
  const [value, setValue] = useState('800000');
  const plans = useMemo(() => insuranceCatalog[category].map((name, index) => {
    const premium = Math.max(900, Math.round(Number(budget || 0) * (0.72 + index * 0.055)));
    const score = Math.max(58, 96 - index * 4 - (selectedAccount.risk === 'Conservative' ? 0 : 3));
    return { name, premium, score, coverage: Math.round(Number(value || selectedAccount.income * 12) * (1.2 + index * 0.08)) };
  }), [budget, category, selectedAccount, value]);
  const best = plans[0];

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Insurance</p>
        <h1 className="mt-2 text-3xl font-black">Interactive protection analyzer</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Category-specific demo plan ranking based on age, income, risk profile, budget, coverage preference, and existing protection.</p>
      </header>
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {categories.map(({ key, icon: Icon }) => <button key={key} onClick={() => setCategory(key)} className={`min-h-[76px] rounded-xl border p-3 text-left text-xs font-black ${category === key ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-700'}`}><Icon className="mb-2 h-5 w-5 text-emerald-500" />{key}</button>)}
      </section>
      <section className="grid gap-4 xl:grid-cols-[0.75fr_1.25fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">{category} inputs</h2>
          <div className="mt-4 grid gap-3">
            <Input label={category === 'CAR' ? 'Car type' : category === 'BIKE' ? 'Bike age' : category === 'HEALTH' ? 'Family members' : 'Coverage goal'} placeholder="Demo selection" />
            <Input label="Location" placeholder={selectedAccount.location} />
            <Input label="Existing insurance" placeholder={selectedAccount.insurance} />
            <label className="grid gap-2 text-sm font-bold">Budget<input inputMode="numeric" value={budget} onChange={(event) => setBudget(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label>
            <label className="grid gap-2 text-sm font-bold">Estimated value / coverage requirement<input inputMode="numeric" value={value} onChange={(event) => setValue(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label>
            <Input label="Coverage preference" placeholder="Balanced coverage with useful add-ons" />
          </div>
          <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"><strong>Best fit:</strong> {best.name} because it gives broader demo coverage within the selected budget for {selectedAccount.name}'s {selectedAccount.risk.toLowerCase()} profile.</div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Top 10 suitable demo plans</h2>
          <div className="mt-4 space-y-3">{plans.map((plan, index) => <div key={plan.name} className="rounded-xl bg-slate-50 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-black">{index + 1}. {plan.name}</p><p className="mt-1 text-sm text-slate-600">Coverage {formatInr(plan.coverage)} - Suitability {plan.score}%</p></div><p className="text-sm font-black text-emerald-700">{formatInr(plan.premium)}/yr</p></div><div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-3"><span>Deductible: demo standard</span><span>Add-ons: roadside/top-up support</span><span>Risk: {index < 3 ? 'Low' : index < 7 ? 'Moderate' : 'Review'}</span></div><p className="mt-2 text-sm leading-6 text-slate-600">Benefits and limitations are illustrative; these are not live insurance quotes.</p></div>)}</div>
        </article>
      </section>
    </div>
  );
}

function Input({ label, placeholder }: { label: string; placeholder: string }) {
  return <label className="grid gap-2 text-sm font-bold">{label}<input placeholder={placeholder} className="rounded-xl border border-slate-300 px-3 py-3" /></label>;
}
