import React, { useState } from 'react';
import { Coins, Gem, Landmark, LineChart, Users } from 'lucide-react';
import { companyAssets, currencyPairs, marketSignals, mockStocks, opportunities } from '../data/demoData';
import { formatInr, useDemo } from '../state/DemoContext';
import type { OpportunityDeal } from '../types/demo';
import { api, type AIAnalysisResponse } from '../services/api';

type Tab = 'shares' | 'gold' | 'silver' | 'currency' | 'business';

export default function Invest() {
  const { selectedAccount, generateConnectionCode, recordInvestmentInterest } = useDemo();
  const [tab, setTab] = useState<Tab>('shares');
  const [amount, setAmount] = useState('50000');
  const [pairKey, setPairKey] = useState('USD/INR');
  const [message, setMessage] = useState('');
  const [aiResult, setAiResult] = useState<AIAnalysisResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const pair = currencyPairs.find((item) => `${item.base}/${item.quote}` === pairKey) || currencyPairs[0];
  const inr = Number(amount || 0);
  const units = inr / pair.rate;
  const future = pair.rate * (1 + pair.movement / 100);
  const net = units * future - inr - Math.max(25, inr * 0.004);

  const interest = (opp: OpportunityDeal) => {
    const value = Math.min(Math.max(Number(amount) || 0, 0), 500000);
    recordInvestmentInterest(opp.title, value);
    const code = generateConnectionCode(opp.id);
    setMessage(`Interest recorded for ${opp.owner}. Connection code: ${code}.`);
  };

  const explainInvestment = async () => {
    setAiLoading(true);
    try {
      setAiResult(await api.investmentAI({
        question: 'Explain this illustrative currency scenario.',
        context: { amount: inr, pair, units, futureRate: Number(future.toFixed(2)), net: Number(net.toFixed(2)) },
      }));
    } catch {
      setAiResult({
        status: 'fallback',
        provider: 'frontend-deterministic',
        summary: 'Local AI unavailable. Showing deterministic scenario explanation.',
        bullets: [
          `Initial amount: ${formatInr(inr)}.`,
          `If ${pair.base}/${pair.quote} moves from Rs ${pair.rate} to Rs ${future.toFixed(2)}, the illustrative INR value changes accordingly.`,
          `Estimated result after demo fees: ${net >= 0 ? '+' : ''}${formatInr(net)}.`,
        ],
        disclaimer: 'ILLUSTRATIVE SCENARIO only. This is not a prediction.',
        used_fallback: true,
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-slate-950 p-5 text-white shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Invest</p>
        <h1 className="mt-2 text-3xl font-black">Shares, gold, silver, currency</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Illustrative asset allocation and small-business opportunity matching for {selectedAccount.name}.</p>
      </header>
      <div className="flex gap-2 overflow-x-auto pb-1">{(['shares', 'gold', 'silver', 'currency', 'business'] as Tab[]).map((item) => <button key={item} onClick={() => setTab(item)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-black ${tab === item ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}>{item === 'business' ? 'Business' : item.toUpperCase()}</button>)}</div>
      {tab === 'shares' ? <Shares /> : null}
      {tab === 'gold' ? <Commodity title="Gold" icon={Coins} price="Rs 6,880 / gram scenario" factors="China exposure, central-bank demand, USD/INR, global risk appetite" movement="Potential hedge movement if global uncertainty rises" risk="Low to moderate" /> : null}
      {tab === 'silver' ? <Commodity title="Silver" icon={Gem} price="Rs 86 / gram scenario" factors="Industrial demand, solar manufacturing, electronics, dollar movement" movement="Higher volatility than gold; watch industrial cycle" risk="Moderate to high" /> : null}
      {tab === 'currency' ? <Currency amount={amount} setAmount={setAmount} pairKey={pairKey} setPairKey={setPairKey} pair={pair} units={units} future={future} net={net} explainInvestment={explainInvestment} aiLoading={aiLoading} aiResult={aiResult} /> : null}
      {tab === 'business' ? <Business amount={amount} setAmount={setAmount} interest={interest} message={message} /> : null}
    </div>
  );
}

function Shares() {
  const asset = companyAssets[0];
  return <><section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]"><article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><LineChart className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 text-xl font-black">Share investment</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><Field label="Company" value={asset.company} /><Field label="Price" value={asset.price} /><Field label="Movement" value={asset.movement} /><Field label="Sector" value={asset.sector} /><Field label="Risk" value={asset.breakout.risk} /><Field label="Timeline" value="Intraday to 12-month scenario" /></div><p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">Potential opportunity only. The user decides whether to invest.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Analysis</h2><p className="mt-2 text-sm leading-6 text-slate-600">{asset.exposure}</p><div className="mt-4 space-y-3">{marketSignals.slice(0, 3).map((signal) => <Field key={signal.asset} label={signal.asset} value={`${signal.signal}: ${signal.entry}`} />)}</div></article></section><PortfolioPanel /></>;
}

function PortfolioPanel() {
  const { paperCash, paperHoldings, watchlist, sellStock } = useDemo();
  const [symbol, setSymbol] = useState(paperHoldings[0]?.symbol || '');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const selected = mockStocks.find((stock) => stock.symbol === symbol);
  const invested = paperHoldings.reduce((sum, holding) => sum + holding.averagePrice * holding.quantity, 0);
  const current = paperHoldings.reduce((sum, holding) => sum + (mockStocks.find((stock) => stock.symbol === holding.symbol)?.price || holding.averagePrice) * holding.quantity, 0);
  const todayPnl = paperHoldings.reduce((sum, holding) => { const stock = mockStocks.find((item) => item.symbol === holding.symbol); return sum + ((stock?.price || holding.averagePrice) - (stock?.previousClose || holding.averagePrice)) * holding.quantity; }, 0);
  const overallPnl = current - invested;
  const sell = () => { if (!selected) return; const result = sellStock(selected, quantity); setMessage(result.message); if (result.ok) setQuantity(1); };
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wide text-amber-700">Paper Trading / Demo Investment</p><h2 className="mt-1 text-2xl font-black">Portfolio</h2></div><p className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-800">Cash {formatInr(paperCash)}</p></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Field label="Available demo cash" value={formatInr(paperCash)} /><Field label="Total invested" value={formatInr(invested)} /><Field label="Current portfolio value" value={formatInr(current)} /><Field label="Today demo P&L" value={`${todayPnl >= 0 ? "+" : ""}${formatInr(todayPnl)}`} /><Field label="Overall demo P&L" value={`${overallPnl >= 0 ? "+" : ""}${formatInr(overallPnl)}`} /></div><div className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.8fr]"><div><h3 className="font-black">Holdings</h3>{paperHoldings.length ? <div className="mt-3 space-y-2">{paperHoldings.map((holding) => { const stock = mockStocks.find((item) => item.symbol === holding.symbol); const pnl = ((stock?.price || holding.averagePrice) - holding.averagePrice) * holding.quantity; return <div key={holding.symbol} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-4"><div><p className="font-black">{holding.symbol}</p><p className="text-sm text-slate-600">{holding.quantity} shares · Avg {formatInr(holding.averagePrice)} · Current {formatInr(stock?.price || holding.averagePrice)}</p></div><span className={`font-black ${pnl >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{pnl >= 0 ? '+' : ''}{formatInr(pnl)}</span></div>; })}</div> : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm font-bold text-slate-600">No demo holdings yet. Search Markets and confirm a paper buy.</p>}</div><div className="rounded-xl bg-slate-950 p-4 text-white"><h3 className="font-black">Sell demo stock</h3><select value={symbol} onChange={(event) => setSymbol(event.target.value)} disabled={!paperHoldings.length} className="mt-3 w-full rounded-xl bg-white px-3 py-3 text-slate-950"><option value="">Select holding</option>{paperHoldings.map((holding) => <option key={holding.symbol} value={holding.symbol}>{holding.symbol} ({holding.quantity})</option>)}</select><div className="mt-3 flex items-center justify-between gap-3"><span className="text-sm font-bold">Sell quantity</span><input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))} className="w-24 rounded-xl px-3 py-3 text-slate-950" /></div><p className="mt-3 text-sm text-slate-300">Estimated value: {formatInr((selected?.price || 0) * quantity)}</p><button onClick={sell} disabled={!selected} className="mt-4 w-full rounded-xl bg-rose-400 px-4 py-3 text-sm font-black text-slate-950 disabled:opacity-50">SELL DEMO STOCK</button>{message ? <p className="mt-3 text-sm font-bold text-emerald-300">{message}</p> : null}</div></div><div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="font-black">Watchlist</p><p className="mt-1 text-sm text-slate-600">{watchlist.length ? watchlist.map((item) => `${item} · ${formatInr(mockStocks.find((stock) => stock.symbol === item)?.price || 0)}`).join(' | ') : 'No stocks saved yet.'}</p></div></section>;
}

function Commodity({ title, icon: Icon, price, factors, movement, risk }: { title: string; icon: React.ElementType; price: string; factors: string; movement: string; risk: string }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Icon className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 text-xl font-black">{title} investment scenario</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Field label="Price" value={price} /><Field label="Global factors" value={factors} /><Field label="India impact" value="Currency and import-cost sensitivity" /><Field label="Risk" value={risk} /></div><p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{movement}. This is mock commodity analysis, not a live quote.</p></section>;
}

function Currency({ amount, setAmount, pairKey, setPairKey, pair, units, future, net, explainInvestment, aiLoading, aiResult }: { amount: string; setAmount: (v: string) => void; pairKey: string; setPairKey: (v: string) => void; pair: (typeof currencyPairs)[number]; units: number; future: number; net: number; explainInvestment: () => void; aiLoading: boolean; aiResult: AIAnalysisResponse | null }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Landmark className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 text-xl font-black">Currency investment</h2><p className="mt-1 text-xs font-black uppercase tracking-wide text-amber-700">ILLUSTRATIVE CURRENCY SCENARIO</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="grid gap-2 text-sm font-bold">Initial INR<input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><label className="grid gap-2 text-sm font-bold">Currency<select value={pairKey} onChange={(event) => setPairKey(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3">{currencyPairs.map((item) => <option key={`${item.base}/${item.quote}`}>{item.base}/{item.quote}</option>)}</select></label></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Field label="Exchange rate" value={`Rs ${pair.rate}`} /><Field label="Converted amount" value={`${units.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${pair.base}`} /><Field label="Future scenario" value={`Rs ${future.toFixed(2)}`} /><Field label="Net result" value={`${net >= 0 ? '+' : ''}${formatInr(net)}`} /></div><p className="mt-4 text-sm leading-6 text-slate-600">Includes a synthetic conversion cost and risk label. This does not promise profit.</p><button onClick={explainInvestment} className="mt-4 w-full rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950">{aiLoading ? 'Explaining...' : 'Explain with Local AI'}</button>{aiResult ? <div className="mt-4 rounded-xl bg-slate-950 p-4 text-sm leading-6 text-white"><p className="text-xs font-black uppercase tracking-wide text-emerald-300">{aiResult.used_fallback ? 'Local AI unavailable' : `Ollama ${aiResult.model || ''}`}</p><p className="mt-2 font-bold">{aiResult.summary}</p><ul className="mt-2 space-y-1 text-slate-200">{aiResult.bullets.map((item) => <li key={item}>- {item}</li>)}</ul><p className="mt-3 text-xs font-bold text-amber-300">{aiResult.disclaimer}</p></div> : null}</section>;
}

function Business({ amount, setAmount, interest, message }: { amount: string; setAmount: (v: string) => void; interest: (opp: OpportunityDeal) => void; message: string }) {
  return <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]"><article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Users className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 text-xl font-black">Investor preference</h2><label className="mt-4 grid gap-2 text-sm font-bold">Capital, max Rs 5,00,000<input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label>{message ? <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">{message}</p> : null}</article><div className="space-y-3">{opportunities.map((opp) => <article key={opp.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-lg font-black">{opp.owner}</h3><p className="mt-1 text-sm text-slate-600">{opp.title}</p><div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><p><strong>Funding:</strong> {formatInr(opp.fundingRequired)}</p><p><strong>Region:</strong> {opp.region}</p><p><strong>Stake:</strong> {opp.stake}</p><p><strong>Risk:</strong> {opp.risk}</p></div><p className="mt-2 text-sm text-slate-600">{opp.metrics}</p><button onClick={() => interest(opp)} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Show Interest</button></article>)}</div></section>;
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-black text-slate-950">{value}</p></div>;
}
