import React from 'react';
import { Receipt, TrendingDown, Wallet } from 'lucide-react';
import { formatInr, useDemo } from '../state/DemoContext';

const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Entertainment', 'Other'] as const;
const weights: Record<string, number[]> = {
  arjun: [24, 18, 14, 12, 20, 8, 4],
  priya: [16, 14, 18, 34, 4, 6, 8],
  rahul: [10, 12, 8, 28, 2, 4, 36],
};

export default function Spending() {
  const { selectedAccount, transactions } = useDemo();
  const paid = transactions.filter((tx) => tx.type === 'paid' || tx.type === 'bill');
  const total = Math.max(selectedAccount.spending + paid.filter((tx) => tx.id.startsWith('pay-')).reduce((sum, tx) => sum + tx.amount, 0), 1);
  const breakdown = categories.map((category, index) => ({ category, value: Math.round(total * (weights[selectedAccount.id][index] / 100)) }));
  const essential = breakdown.filter((item) => ['Bills', 'Education', 'Food'].includes(item.category)).reduce((sum, item) => sum + item.value, 0);
  const discretionary = total - essential;
  const savingsRate = Math.round((selectedAccount.savings / Math.max(selectedAccount.income * 12, 1)) * 100);
  const largest = [...breakdown].sort((a, b) => b.value - a.value)[0];
  const insight = selectedAccount.id === 'arjun'
    ? `Education and food dominate this student profile. Saving Rs ${Math.round(largest.value * 0.12).toLocaleString('en-IN')} from ${largest.category.toLowerCase()} would improve the monthly buffer.`
    : selectedAccount.id === 'priya'
      ? `Bills represent ${Math.round((breakdown.find((item) => item.category === 'Bills')?.value || 0) / total * 100)}% of spending; subscriptions and shopping are the review areas.`
      : `Business-linked other payments are the largest category. Review vendor cycles and recurring obligations before adding new investments.`;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Spending</p>
        <h1 className="mt-2 text-3xl font-black">Where is my money going?</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Demo spending analytics from the selected account profile and transaction activity.</p>
      </header>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Receipt} label="Total spending" value={formatInr(total)} />
        <Metric icon={Wallet} label="Monthly spending" value={formatInr(Math.round(total / 1.2))} />
        <Metric icon={TrendingDown} label="Essential" value={formatInr(essential)} />
        <Metric icon={TrendingDown} label="Savings rate" value={`${savingsRate}%`} />
      </section>
      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Category breakdown</h2>
          <div className="mt-4 space-y-3">
            {breakdown.map((item) => <div key={item.category}><div className="flex justify-between text-sm"><span className="font-bold">{item.category}</span><span>{formatInr(item.value)}</span></div><div className="mt-1 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-emerald-500" style={{ width: `${Math.max(5, Math.round(item.value / total * 100))}%` }} /></div></div>)}
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Spending insight</h2>
          <p className="mt-3 rounded-xl bg-slate-950 p-4 text-sm leading-6 text-white">{insight}</p>
          <div className="mt-4 grid gap-3">
            <Field label="Largest category" value={`${largest.category} - ${formatInr(largest.value)}`} />
            <Field label="Discretionary spending" value={formatInr(discretionary)} />
            <Field label="Recurring expenses" value={formatInr(Math.round(total * 0.22))} />
            <Field label="Possible monthly saving" value={formatInr(Math.round(discretionary * 0.18))} />
          </div>
        </article>
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><Icon className="h-5 w-5 text-emerald-700" /><p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-xl font-black text-slate-950">{value}</p></article>;
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-black text-slate-950">{value}</p></div>;
}
