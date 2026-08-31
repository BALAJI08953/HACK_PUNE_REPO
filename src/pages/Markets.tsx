import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Bot, Mic2, Search, Star, X } from 'lucide-react';
import { companyAssets, currencyPairs, globalMarketQuestions, marketRegions, marketSignals, mockStocks } from '../data/demoData';
import { formatInr, useDemo } from '../state/DemoContext';
import { api, type AIAnalysisResponse } from '../services/api';

export default function Markets() {
  const { selectedAccount, paperCash, paperHoldings, watchlist, toggleWatchlist, buyStock, sellStock } = useDemo();
  const [search, setSearch] = useState('Tata');
  const [stockQuery, setStockQuery] = useState('');
  const [selectedStock, setSelectedStock] = useState<(typeof mockStocks)[number] | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState(1);
  const [orderMessage, setOrderMessage] = useState('');
  const [stockVoiceStatus, setStockVoiceStatus] = useState('Voice search ready');
  const [question, setQuestion] = useState('Why is gold moving?');
  const [amount, setAmount] = useState('50000');
  const [pairKey, setPairKey] = useState('USD/INR');
  const [globalAI, setGlobalAI] = useState<AIAnalysisResponse | null>(null);
  const [companyAI, setCompanyAI] = useState<AIAnalysisResponse | null>(null);
  const [aiLoading, setAiLoading] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('Voice ready');
  const company = useMemo(() => companyAssets.find((asset) => search.toLowerCase().includes(asset.query)) || companyAssets[0], [search]);
  const pair = currencyPairs.find((item) => `${item.base}/${item.quote}` === pairKey) || currencyPairs[0];
  const inr = Number(amount || 0);
  const units = inr / pair.rate;
  const futureRate = pair.rate * (1 + pair.movement / 100);
  const gross = units * futureRate;
  const cost = Math.max(25, inr * 0.004);
  const net = gross - inr - cost;

  const askGlobalAI = async (spokenQuestion = question) => {
    setAiLoading('global');
    try {
      const response = await api.globalAI({ question: spokenQuestion, context: { marketRegions, marketSignals, currencyPairs } });
      setGlobalAI(response);
    } catch {
      setGlobalAI({
        status: 'fallback',
        provider: 'frontend-deterministic',
        summary: 'Local AI unavailable. Showing deterministic demo analysis.',
        bullets: [globalMarketQuestions[spokenQuestion] || globalMarketQuestions[question]],
        disclaimer: 'Illustrative scenario based on available demo data.',
        used_fallback: true,
      });
    } finally {
      setAiLoading('');
    }
  };

  const askCompanyAI = async () => {
    setAiLoading('company');
    try {
      setCompanyAI(await api.companyAI({ question: `Analyze ${company.company}`, context: { company, marketSignals, currencyPairs } }));
    } catch {
      setCompanyAI({
        status: 'fallback',
        provider: 'frontend-deterministic',
        summary: 'Local AI unavailable. Showing deterministic company analysis.',
        bullets: [...company.positives, ...company.negatives].slice(0, 5),
        disclaimer: 'Illustrative scenario based on available demo data.',
        used_fallback: true,
      });
    } finally {
      setAiLoading('');
    }
  };

  const askByVoice = async () => {
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices?.getUserMedia?.({ audio: true }) || null;
    } catch {
      setVoiceStatus('Microphone permission denied. Demo voice mode available.');
    }
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      stream?.getTracks().forEach((track) => track.stop());
      setVoiceStatus('DEMO VOICE MODE');
      await askGlobalAI(question);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript || question;
      setQuestion(spoken);
      void askGlobalAI(spoken);
    };
    recognition.onerror = () => setVoiceStatus('Voice unavailable. Demo voice mode available.');
    recognition.onend = () => {
      stream?.getTracks().forEach((track) => track.stop());
      setVoiceStatus('Voice ready');
    };
    setVoiceStatus('Listening...');
    recognition.start();
  };

  const stockResults = mockStocks.filter((stock) => `${stock.company} ${stock.symbol}`.toLowerCase().includes(stockQuery.toLowerCase().trim()));
  const searchStocksByVoice = () => {
    const Recognition = (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
    if (!Recognition) { setStockVoiceStatus('DEMO VOICE MODE'); return; }
    const recognition = new Recognition(); recognition.lang = 'en-IN'; setStockVoiceStatus('Listening...');
    recognition.onresult = (event: any) => { const text = event.results?.[0]?.[0]?.transcript || ''; setStockQuery(text.replace(/show me|how is|doing/gi, '').trim()); const found = mockStocks.find((stock) => `${stock.company} ${stock.symbol}`.toLowerCase().includes(text.toLowerCase().replace(/show me|how is|doing/gi, '').trim())); if (found) setSelectedStock(found); };
    recognition.onerror = () => setStockVoiceStatus('Voice unavailable. Type a stock instead.');
    recognition.onend = () => setStockVoiceStatus('Voice search ready'); recognition.start();
  };

  const confirmBuy = () => {
    if (!selectedStock) return;
    const result = orderSide === 'BUY' ? buyStock(selectedStock, quantity) : sellStock(selectedStock, quantity);
    setOrderMessage(result.message);
    if (result.ok) { setOrderOpen(false); setQuantity(1); }
  };

  async function askCompanyAIForStock(stock: (typeof mockStocks)[number]) {
    setAiLoading('company');
    try { setCompanyAI(await api.companyAI({ question: `Why is ${stock.symbol} moving?`, context: { stock, marketSignals, currencyPairs } })); }
    catch { setCompanyAI({ status: 'fallback', provider: 'deterministic-demo', summary: 'Local AI unavailable. Showing deterministic stock analysis.', bullets: Array.from(stock.globalFactors), disclaimer: 'Illustrative scenario only. No guaranteed prediction.', used_fallback: true }); }
    finally { setAiLoading(''); }
  }

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-slate-950 p-5 text-white shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Markets</p>
        <h1 className="mt-2 text-3xl font-black">Companies, global markets, currencies</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Synthetic intelligence for company analysis, global events, breakout scenarios, and currency movement.</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wide text-amber-700">Paper Trading / Demo Investment</p><h2 className="mt-1 text-2xl font-black">Search Stocks</h2><p className="mt-1 text-sm text-slate-600">Mock market data only. No broker or real order is connected.</p></div><p className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-800">Demo cash {formatInr(paperCash)}</p></div>
        <div className="mt-4 flex min-h-[52px] items-center gap-3 rounded-xl border border-slate-300 px-3"><Search className="h-5 w-5 shrink-0 text-slate-500" /><input value={stockQuery} onChange={(event) => setStockQuery(event.target.value)} placeholder="Search Tata, TCS, Reliance, Infosys..." className="min-w-0 flex-1 outline-none" /><button onClick={searchStocksByVoice} aria-label="Search stocks by voice" className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50"><Mic2 className="h-5 w-5" /></button></div>
        <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">{stockVoiceStatus}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{stockResults.map((stock) => <button key={stock.symbol} onClick={() => { setSelectedStock(stock); setOrderMessage(''); }} className={`rounded-xl border p-4 text-left transition ${selectedStock?.symbol === stock.symbol ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:border-emerald-300'}`}><div className="flex items-start justify-between gap-2"><div><p className="font-black">{stock.company}</p><p className="mt-1 text-xs font-bold text-slate-500">{stock.symbol} · {stock.market}</p></div><span className={stock.dayChange >= 0 ? 'text-emerald-700' : 'text-rose-700'}>{stock.dayChange >= 0 ? '+' : ''}{stock.dayChange}%</span></div><p className="mt-3 text-lg font-black">{formatInr(stock.price)}</p></button>)}</div>
        {!stockResults.length ? <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm font-bold text-slate-600">No matching demo stocks. Try TCS, Tata, Reliance, Infosys, HDFC, ICICI, SBI, Adani, or ITC.</p> : null}
      </section>

      {selectedStock ? <StockDetail stock={selectedStock} inWatchlist={watchlist.includes(selectedStock.symbol)} onWatch={() => toggleWatchlist(selectedStock.symbol)} onBuy={() => { setOrderSide('BUY'); setOrderMessage(''); setOrderOpen(true); }} onSell={() => { setOrderSide('SELL'); setOrderMessage(''); setOrderOpen(true); }} onAnalyze={() => { setSearch(selectedStock.company); void askCompanyAIForStock(selectedStock); }} companyAI={companyAI} loading={aiLoading === 'company'} /> : null}
      {orderMessage ? <p className="rounded-xl bg-emerald-50 p-4 text-sm font-black text-emerald-800">{orderMessage}</p> : null}
      {orderOpen && selectedStock ? <OrderModal side={orderSide} stock={selectedStock} quantity={quantity} setQuantity={setQuantity} cash={paperCash} owned={paperHoldings.find((holding) => holding.symbol === selectedStock.symbol)?.quantity || 0} onClose={() => setOrderOpen(false)} onConfirm={confirmBuy} /> : null}

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Company search</h2>
          <label className="mt-4 flex min-h-[48px] items-center gap-3 rounded-xl border border-slate-300 px-3"><Search className="h-5 w-5 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search Tata, TCS, gold..." className="w-full outline-none" /></label>
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-black uppercase tracking-wide text-amber-700">Demo company data</p>
            <h3 className="mt-2 text-2xl font-black">{company.company}</h3>
            <p className="mt-1 text-sm font-bold text-emerald-700">{company.price} - {company.movement}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{company.performance}</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Sector" value={company.sector} />
            <Field label="Global exposure" value={company.exposure} />
            <Field label="Relevant subsidiaries" value={company.subsidiaries.join(', ')} />
            <Field label="Related companies" value={company.related.join(', ')} />
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Company analyzer</h2>
          <div className="mt-4 grid gap-3">
            <Panel title="Potential positive factors" rows={company.positives} />
            <Panel title="Potential negative factors" rows={company.negatives} />
            <div className="rounded-xl bg-slate-950 p-4 text-white">
              <p className="text-xs font-black uppercase tracking-wide text-emerald-300">Breakout analyzer</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Mini label="Momentum" value={`${company.breakout.momentum}/100`} />
                <Mini label="Trend" value={company.breakout.trend} />
                <Mini label="Support" value={company.breakout.support} />
                <Mini label="Resistance" value={company.breakout.resistance} />
                <Mini label="Risk" value={company.breakout.risk} />
                <Mini label="Confidence" value={`${company.breakout.confidence}%`} />
              </div>
            </div>
            <button onClick={askCompanyAI} className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950">{aiLoading === 'company' ? 'Analyzing...' : 'AI Analyzer'}</button>
            {companyAI ? <AIBox result={companyAI} /> : null}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Global Markets</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{marketRegions.map((market) => <div key={market.region} className="rounded-xl bg-slate-50 p-4"><p className="font-black">{market.region}</p><p className="mt-1 text-xs text-slate-500">{market.index}</p><p className={`mt-2 text-sm font-black ${market.movement >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{market.movement >= 0 ? '+' : ''}{market.movement}% - {market.sentiment}</p><p className="mt-2 text-xs text-slate-600">{market.sectors.join(', ')}</p></div>)}</div>
          <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">Scenario: China increases gold exposure. Potential impact flows through global gold demand, USD/INR, Indian landed gold prices, jewellery demand, and portfolio hedge behavior. Risk and confidence vary by rates and currency movement.</div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Bot className="h-6 w-6 text-emerald-700" />
          <h2 className="mt-3 text-xl font-black">Global Markets assistant</h2>
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)} className="mt-4 min-h-[92px] w-full rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold" />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button onClick={() => askGlobalAI()} className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950">{aiLoading === 'global' ? 'Analyzing...' : 'Ask Local AI'}</button>
            <button onClick={askByVoice} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-black"><Mic2 className="h-4 w-4" /> Mic</button>
          </div>
          <p className="mt-3 text-xs font-black uppercase tracking-wide text-amber-700">{voiceStatus}</p>
          {globalAI ? <AIBox result={globalAI} /> : <p className="mt-4 rounded-xl bg-slate-950 p-4 text-sm leading-6 text-white">{globalMarketQuestions[question] || 'Ask about demo global market conditions, gold, China, US markets, sectors, or the dollar.'}</p>}
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black">Market timeline and risk</h2>
        <div className="mt-4 space-y-3">{marketSignals.map((signal) => <article key={signal.asset} className="rounded-xl bg-slate-50 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-black">{signal.asset}</h3><p className="mt-1 text-xs text-slate-500">{signal.date} - {signal.price} - {signal.movement}</p></div><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-900">{signal.signal}</span></div><div className="mt-3 grid gap-3 sm:grid-cols-3"><Field label="Potential entry" value={signal.entry} /><Field label="Potential exit" value={signal.exit} /><Field label="Risk / confidence" value={`${signal.risk} / ${signal.confidence}%`} /></div></article>)}</div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black">Currency scenario</h2>
        <p className="mt-1 text-xs font-black uppercase tracking-wide text-amber-700">ILLUSTRATIVE CURRENCY SCENARIO</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3"><label className="grid gap-2 text-sm font-bold">Initial INR<input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><label className="grid gap-2 text-sm font-bold">Currency<select value={pairKey} onChange={(event) => setPairKey(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3">{currencyPairs.map((item) => <option key={`${item.base}/${item.quote}`}>{item.base}/{item.quote}</option>)}</select></label><div className="rounded-xl bg-slate-950 p-4 text-white"><ArrowRightLeft className="h-5 w-5 text-emerald-300" /><p className="mt-2 text-sm">{units.toLocaleString('en-IN', { maximumFractionDigits: 2 })} {pair.base}</p></div></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4"><Field label="Exchange rate" value={`Rs ${pair.rate}`} /><Field label="Future scenario" value={`Rs ${futureRate.toFixed(2)}`} /><Field label="Conversion cost" value={formatInr(cost)} /><Field label="Net result" value={`${net >= 0 ? '+' : ''}${formatInr(net)}`} /></div>
      </section>
    </div>
  );
  }

function Field({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-black text-slate-950">{value}</p></div>;
}

function StockDetail({ stock, inWatchlist, onWatch, onBuy, onSell, onAnalyze, companyAI, loading }: { stock: (typeof mockStocks)[number]; inWatchlist: boolean; onWatch: () => void; onBuy: () => void; onSell: () => void; onAnalyze: () => void; companyAI: AIAnalysisResponse | null; loading: boolean }) {
  const [period, setPeriod] = useState('1D');
  const multipliers: Record<string, number[]> = { '1D': [0.99, 1.0, 0.995, 1.002, 1.008], '1W': [0.96, 0.98, 0.975, 1.0, 1.02], '1M': [0.91, 0.94, 0.97, 1.0, 1.06], '6M': [0.82, 0.88, 0.91, 1.0, 1.12] };
  const points = (multipliers[period] || multipliers['1D']).map((multiplier) => stock.price * multiplier);
  const min = Math.min(...points); const max = Math.max(...points);
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-wide text-emerald-700">Selected demo stock</p><h2 className="mt-1 text-2xl font-black">{stock.company}</h2><p className="mt-1 text-sm font-bold text-slate-500">{stock.symbol} · {stock.market} · {stock.sector}</p></div><div className="text-left sm:text-right"><p className="text-3xl font-black">{formatInr(stock.price)}</p><p className={`font-black ${stock.dayChange >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{stock.dayChange >= 0 ? '+' : ''}{stock.dayChange}% today</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{[['Open', stock.open], ['High', stock.high], ['Low', stock.low], ['Previous close', stock.previousClose], ['Demo volume', stock.volume]].map(([label, value]) => <div key={String(label)} className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-black">{typeof value === 'number' ? formatInr(value) : value}</p></div>)}</div><div className="mt-5 rounded-xl bg-slate-950 p-4 text-white"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-black">Demo price chart · {period}</p><div className="flex gap-1">{Object.keys(multipliers).map((item) => <button key={item} onClick={() => setPeriod(item)} className={`rounded-lg px-3 py-1 text-xs font-bold ${period === item ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-white'}`}>{item}</button>)}</div></div><div className="mt-4 flex h-28 items-end gap-2">{points.map((point) => <div key={point} className="flex-1 rounded-t-lg bg-emerald-400" style={{ height: `${35 + ((point - min) / Math.max(max - min, 1)) * 60}%` }} title={formatInr(point)}><span className="sr-only">{formatInr(point)}</span></div>)}</div></div><div className="mt-4 flex flex-wrap gap-2"><button onClick={onBuy} className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-slate-950">BUY</button><button onClick={onSell} className="rounded-xl bg-rose-100 px-5 py-3 text-sm font-black text-rose-800">SELL</button><button onClick={onWatch} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-black"><Star className={`h-4 w-4 ${inWatchlist ? 'fill-amber-400 text-amber-500' : ''}`} />{inWatchlist ? 'WATCHLISTED' : 'WATCHLIST'}</button><button onClick={onAnalyze} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-black">{loading ? 'Analyzing...' : 'Why is this moving?'}</button></div>{companyAI ? <AIBox result={companyAI} /> : null}</section>;
}

function OrderModal({ side, stock, quantity, setQuantity, cash, owned, onClose, onConfirm }: { side: 'BUY' | 'SELL'; stock: (typeof mockStocks)[number]; quantity: number; setQuantity: (value: number) => void; cash: number; owned: number; onClose: () => void; onConfirm: () => void }) {
  const total = stock.price * quantity;
  return <div className="fixed inset-0 z-50 grid place-items-end bg-slate-950/60 p-3 sm:place-items-center"><div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-wide text-amber-700">Paper Trading / Demo Investment</p><h2 className="mt-1 text-xl font-black">Review {side} order</h2></div><button onClick={onClose} aria-label="Close order sheet" className="rounded-lg p-2 hover:bg-slate-100"><X className="h-5 w-5" /></button></div><div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="font-black">{side} {quantity} {stock.symbol}</p><p className="mt-1 text-sm text-slate-600">{formatInr(stock.price)} each · MARKET - DEMO</p><div className="mt-4 flex items-center justify-between"><span className="text-sm font-bold">Quantity {side === 'SELL' ? `(owned: ${owned})` : ''}</span><div className="flex items-center gap-3"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="h-9 w-9 rounded-lg border font-black">-</button><span className="w-6 text-center font-black">{quantity}</span><button onClick={() => setQuantity(quantity + 1)} className="h-9 w-9 rounded-lg border font-black">+</button></div></div><div className="mt-4 flex justify-between border-t pt-3"><span className="font-bold">Estimated value</span><strong>{formatInr(total)}</strong></div><p className="mt-2 text-xs font-bold text-slate-500">{side === 'BUY' ? `Available demo cash: ${formatInr(cash)}` : `Shares owned: ${owned}`}</p></div><button onClick={onConfirm} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">CONFIRM DEMO {side}</button></div></div>;
}

function Mini({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-white/10 p-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-300">{label}</p><p className="mt-1 text-sm font-black">{value}</p></div>;
}

function Panel({ title, rows }: { title: string; rows: string[] }) {
  return <div className="rounded-xl bg-slate-50 p-4"><h3 className="font-black">{title}</h3><ul className="mt-2 space-y-1 text-sm leading-6 text-slate-600">{rows.map((row) => <li key={row}>- {row}</li>)}</ul></div>;
}

function AIBox({ result }: { result: AIAnalysisResponse }) {
  return (
    <div className="mt-4 rounded-xl bg-slate-950 p-4 text-sm leading-6 text-white">
      <p className="text-xs font-black uppercase tracking-wide text-emerald-300">{result.used_fallback ? 'Local AI unavailable' : `Ollama ${result.model || ''}`}</p>
      <p className="mt-2 font-bold">{result.summary}</p>
      <ul className="mt-2 space-y-1 text-slate-200">{result.bullets.map((item) => <li key={item}>- {item}</li>)}</ul>
      <p className="mt-3 text-xs font-bold text-amber-300">{result.disclaimer}</p>
    </div>
  );
}
