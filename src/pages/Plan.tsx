import React, { useMemo, useState } from 'react';
import { Calculator, Landmark } from 'lucide-react';
import { formatInr, useDemo } from '../state/DemoContext';

export default function Plan() {
  const { selectedAccount } = useDemo();
  const [monthly, setMonthly] = useState(String(Math.max(2000, Math.round(selectedAccount.income * 0.12))));
  const projection = useMemo(() => {
    const years = Math.max(selectedAccount.retirementTargetAge - selectedAccount.age, 1);
    const contribution = Number(monthly || 0) * 12 * years;
    const base = selectedAccount.savings + selectedAccount.investments + contribution;
    return { years, contribution, conservative: base * 1.25, balanced: base * 1.55 };
  }, [monthly, selectedAccount]);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Plan</p>
        <h1 className="mt-2 text-3xl font-black">Financial planning demo</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Age, income, savings, insurance, contribution, and retirement age drive illustrative planning scenarios.</p>
      </header>
      <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <Calculator className="h-6 w-6 text-emerald-700" />
          <h2 className="mt-3 text-xl font-black">Inputs for {selectedAccount.name}</h2>
          <div className="mt-4 grid gap-3">
            <Field label="Current age" value={`${selectedAccount.age}`} />
            <Field label="Income" value={`${formatInr(selectedAccount.income)}/month`} />
            <Field label="Savings" value={formatInr(selectedAccount.savings)} />
            <Field label="Insurance" value={selectedAccount.insurance} />
            <Field label="Target retirement age" value={`${selectedAccount.retirementTargetAge}`} />
            <label className="grid gap-2 text-sm font-bold">Monthly contribution<input inputMode="numeric" value={monthly} onChange={(event) => setMonthly(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3" /></label>
          </div>
        </div>
        <div className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <Landmark className="h-6 w-6 text-emerald-700" />
            <h2 className="mt-3 text-xl font-black">Illustrative projection</h2>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-amber-700">ILLUSTRATIVE PROJECTION</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Years to target" value={`${projection.years}`} />
              <Field label="Total contribution" value={formatInr(projection.contribution)} />
              <Field label="Conservative scenario" value={formatInr(projection.conservative)} />
              <Field label="Balanced scenario" value={formatInr(projection.balanced)} />
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">Scenarios are not guaranteed. Inflation, taxes, emergencies, and market risk can change the outcome.</p>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">Recommended planning focus</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {selectedAccount.alerts.map((alert) => <p key={alert} className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">{alert}</p>)}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-black text-slate-950">{value}</p></div>;
}
