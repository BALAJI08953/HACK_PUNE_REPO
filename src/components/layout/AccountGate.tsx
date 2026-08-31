import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { formatInr, useDemo } from '../../state/DemoContext';
import type { DemoAccountId } from '../../types/demo';

export default function AccountGate({ children }: React.PropsWithChildren) {
  const { accounts, hasSelectedAccount, selectAccount } = useDemo();
  const [splashDone, setSplashDone] = useState(false);
  const [pendingId, setPendingId] = useState<DemoAccountId | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (hasSelectedAccount) return <>{children}</>;

  if (!splashDone) {
    return (
      <main className="flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 text-white">
        <section className="w-full max-w-[17rem] text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-400 text-slate-950 shadow-lg">
            <ShieldCheck className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-4xl font-black">FINSHIELD</h1>
          <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-6 text-slate-300">Your financial-life control center for money, markets, protection, planning, and opportunities.</p>
          <button onClick={() => setSplashDone(true)} className="mt-8 inline-flex w-full max-w-[17rem] items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950 transition hover:bg-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 focus:ring-offset-slate-950">
            Select Demo Account <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      </main>
    );
  }

  const pendingAccount = accounts.find((account) => account.id === pendingId);
  const submitPin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingAccount) return;
    if (pin === pendingAccount.pin) {
      selectAccount(pendingAccount.id as DemoAccountId);
      return;
    }
    setError(`Use the synthetic PIN assigned to ${pendingAccount.name}.`);
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-950 sm:p-6">
      <section className="mx-auto max-w-6xl py-5 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Demo Access</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Choose customer or admin</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Customer accounts use synthetic PINs. The admin account opens a separate Bengaluru regional dashboard.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {accounts.map((account) => (
            <button key={account.id} onClick={() => { setPendingId(account.id as DemoAccountId); setPin(''); setError(''); }} className={`rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${pendingId === account.id ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">Customer Account</span>
              <h2 className="mt-4 text-xl font-black text-slate-950">{account.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{account.age} years - {account.employment}</p>
              <div className="mt-4 space-y-2 text-sm text-slate-700">
                <p><strong>Income:</strong> {formatInr(account.income)}/month</p>
                <p><strong>Savings:</strong> {formatInr(account.savings)}</p>
                <p><strong>Investment:</strong> {formatInr(account.investments)}</p>
                <p><strong>Risk:</strong> {account.risk}</p>
              </div>
            </button>
          ))}

          <Link to="/admin" className="rounded-2xl border border-slate-900 bg-slate-950 p-5 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
            <span className="rounded-full bg-emerald-300 px-2.5 py-1 text-xs font-bold text-slate-950">Admin Account</span>
            <h2 className="mt-4 text-xl font-black">Bengaluru Regional Admin</h2>
            <p className="mt-1 text-sm text-slate-300">Separate monitoring account</p>
            <div className="mt-4 space-y-2 text-sm text-slate-200">
              <p><strong>PIN:</strong> 9999</p>
              <p><strong>Dashboard:</strong> Businesses, promises, growth, risk</p>
            </div>
          </Link>
        </div>

        {pendingAccount ? (
          <form onSubmit={submitPin} className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-black text-slate-950">Enter demo PIN for {pendingAccount.name}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
              <input value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" className="min-h-[48px] rounded-xl border border-slate-300 px-3 py-3 text-lg font-black tracking-[0.35em]" aria-label={`Demo PIN for ${pendingAccount.name}`} />
              <button className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white">Unlock</button>
            </div>
            <p className="mt-2 text-xs font-bold text-slate-500">Synthetic PIN: {pendingAccount.pin}</p>
            {error ? <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p> : null}
          </form>
        ) : null}
      </section>
    </main>
  );
}
