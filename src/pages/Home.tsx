import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, CreditCard, Landmark, QrCode, Receipt, Send, TrendingUp, WalletCards } from 'lucide-react';
import { assistantAnswers, globalEvents, marketRegions } from '../data/demoData';
import { formatInr, useDemo } from '../state/DemoContext';

const questions = Object.keys(assistantAnswers);

export default function Home() {
  const { selectedAccount, transactions } = useDemo();
  const [answer, setAnswer] = useState(assistantAnswers['How is my money doing?']);
  const balanceAfterPayments = selectedAccount.balance - transactions.filter((tx) => tx.id.startsWith('pay-')).reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="space-y-5">
      <section className="rounded-lg bg-slate-950 p-5 text-white shadow-sm sm:p-6">
        <span className="rounded-full bg-amber-300 px-2.5 py-1 text-xs font-black text-slate-950">Demo Account</span>
        <h1 className="mt-4 text-2xl font-black sm:text-3xl">Hi, {selectedAccount.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-300">Your financial-life control center is ready.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <Metric label="Available balance" value={formatInr(balanceAfterPayments)} tone="bg-white text-slate-950" />
          <Metric label="Spending" value={formatInr(selectedAccount.spending)} />
          <Metric label="Savings" value={formatInr(selectedAccount.savings)} />
          <Metric label="Investments" value={formatInr(selectedAccount.investments)} />
        </div>
      </section>

      <section className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        <Action to="/pay" icon={WalletCards} label="Pay" /><Action to="/pay?mode=scan" icon={QrCode} label="Scan" /><Action to="/pay" icon={Send} label="Send" /><Action to="/pay" icon={CreditCard} label="Request" />
        <Action to="/invest" icon={TrendingUp} label="Invest" /><Action to="/markets" icon={Landmark} label="Markets" /><Action to="/spending" icon={Receipt} label="Spending" /><Action to="/access" icon={Bot} label="Access" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card title="Financial Health" action={<Link to="/plan">Review plan</Link>}>
          <div className="flex items-end gap-3"><span className="text-4xl font-black text-slate-950">{selectedAccount.financialHealth}</span><span className="pb-2 text-sm font-bold text-slate-500">/100</span></div>
          <div className="mt-3 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-emerald-500" style={{ width: `${selectedAccount.financialHealth}%` }} /></div>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-600">{selectedAccount.alerts.map((alert) => <li key={alert}>- {alert}</li>)}</ul>
        </Card>
        <Card title="Global Markets" action={<Link to="/markets">Open markets</Link>}>
          <p className="text-sm font-bold text-slate-950">{globalEvents[0].title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{globalEvents[0].userImpact[selectedAccount.id]}</p>
          <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">Recommended action: watch currency movement before major spending or investment decisions.</p>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card title="Recent Transactions" action={<Link to="/pay">View pay</Link>}>
          <div className="space-y-3">{transactions.slice(0, 4).map((tx) => <div key={tx.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{tx.title}</p><p className="text-xs text-slate-500">{new Date(tx.date).toLocaleDateString()}</p></div><p className={`text-sm font-black ${tx.type === 'received' || tx.type === 'request' ? 'text-emerald-700' : 'text-slate-950'}`}>{tx.type === 'received' || tx.type === 'request' ? '+' : '-'}{formatInr(tx.amount)}</p></div>)}</div>
        </Card>
        <Card title="Market Snapshot" action={<Link to="/markets">Explore</Link>}>
          <div className="grid gap-3 sm:grid-cols-2">{marketRegions.slice(0, 4).map((market) => <div key={market.region} className="rounded-lg bg-slate-50 p-3"><p className="text-sm font-black text-slate-950">{market.region}</p><p className="text-xs text-slate-500">{market.index}</p><p className={`mt-2 text-sm font-bold ${market.movement >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{market.movement >= 0 ? '+' : ''}{market.movement}% • {market.sentiment}</p></div>)}</div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-amber-700">Demo market data</p>
        </Card>
      </section>

      <Card title="Ask FINSHIELD" action={<span>Voice-ready demo</span>}>
        <div className="flex gap-2 overflow-x-auto pb-2">{questions.map((question) => <button key={question} onClick={() => setAnswer(assistantAnswers[question])} className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">{question}</button>)}</div>
        <p className="mt-3 rounded-lg bg-slate-950 p-4 text-sm leading-6 text-white">{answer}</p>
      </Card>
    </div>
  );
}

function Metric({ label, value, tone = 'bg-white/10 text-white' }: { label: string; value: string; tone?: string }) { return <div className={`rounded-lg p-3 ${tone}`}><p className="text-[11px] font-bold uppercase tracking-wide opacity-70">{label}</p><p className="mt-1 text-lg font-black">{value}</p></div>; }
function Action({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) { return <Link to={to} className="grid min-h-[74px] place-items-center rounded-lg border border-slate-200 bg-white p-2 text-center text-xs font-black text-slate-800 shadow-sm"><Icon className="mb-1 h-5 w-5 text-emerald-700" aria-hidden="true" />{label}</Link>; }
function Card({ title, action, children }: React.PropsWithChildren<{ title: string; action?: React.ReactNode }>) { return <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-black text-slate-950">{title}</h2><div className="text-xs font-bold text-emerald-700">{action}</div></div>{children}</section>; }
