import React, { useState } from 'react';
import { Link2, MessageSquareText, ShieldCheck } from 'lucide-react';
import AnalysisResult from '../components/analysis/AnalysisResult';
import { ErrorPanel, EmptyState } from '../components/feedback/StatusViews';
import { api, type MessageAnalysisResponse, type UrlAnalysisResponse } from '../services/api';

type Mode = 'message' | 'url';
type Result = { kind: 'message'; data: MessageAnalysisResponse } | { kind: 'url'; data: UrlAnalysisResponse };

const demoMessage = 'URGENT: Your account will be suspended. Share your OTP and PIN immediately to avoid legal action.';
const demoUrl = 'http://secure-verify-kyc-update.tk/account@login';

export default function Analyze() {
  const [mode, setMode] = useState<Mode>('message');
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (mode === 'message') {
      if (!message.trim()) {
        setError('Paste a financial message before analysis.');
        return;
      }
      setLoading(true);
      try {
        const data = await api.analyzeMessage({ message: message.trim() });
        setResult({ kind: 'message', data });
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!url.trim()) {
      setError('Enter a URL before checking risk.');
      return;
    }
    if (!isValidUrl(url.trim())) {
      setError('Enter a valid URL including http:// or https://.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.analyzeUrl({ url: url.trim() });
      setResult({ kind: 'url', data });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Safety Analysis</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">Check financial messages and URLs</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">FINSHIELD highlights suspicious signals and recommended next steps. It supports decisions, not absolute certainty.</p>
      </header>

      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Analysis mode">
            <button type="button" onClick={() => setMode('message')} className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition ${mode === 'message' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}>
              <MessageSquareText className="h-4 w-4" aria-hidden="true" /> MESSAGE
            </button>
            <button type="button" onClick={() => setMode('url')} className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition ${mode === 'url' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}>
              <Link2 className="h-4 w-4" aria-hidden="true" /> URL
            </button>
          </div>

          {mode === 'message' ? (
            <div className="mt-5">
              <label htmlFor="message" className="text-sm font-semibold text-slate-900">Financial message</label>
              <textarea id="message" value={message} onChange={(event) => setMessage(event.target.value)} rows={9} placeholder="Paste a suspicious financial message here..." className="mt-2 w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
              <button type="button" onClick={() => setMessage(demoMessage)} className="mt-2 text-sm font-semibold text-emerald-700 hover:text-emerald-900">Use demo suspicious message</button>
            </div>
          ) : (
            <div className="mt-5">
              <label htmlFor="url" className="text-sm font-semibold text-slate-900">Suspicious URL</label>
              <input id="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
              <button type="button" onClick={() => setUrl(demoUrl)} className="mt-2 text-sm font-semibold text-emerald-700 hover:text-emerald-900">Use demo suspicious URL</button>
            </div>
          )}

          {error ? <div className="mt-4"><ErrorPanel message={error} /></div> : null}

          <button type="submit" disabled={loading} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Analyzing...' : mode === 'message' ? 'Analyze Risk' : 'Check URL'}
          </button>
        </form>

        <div>
          {result ? (
            <AnalysisResult
              riskLevel={result.data.risk_level}
              riskScore={result.data.risk_score}
              confidence={result.data.confidence}
              signals={result.kind === 'message' ? result.data.signals : result.data.evidence}
              explanation={result.data.explanation}
              recommendedAction={result.kind === 'message' ? result.data.recommended_action : result.data.is_valid_url ? 'Do not share OTPs, PINs, passwords, or banking credentials on links you do not fully trust.' : 'Treat this URL as invalid and avoid entering personal or financial information.'}
              isDemoData={Boolean(result.data.is_demo_data || result.data.data_source === 'synthetic_demo')}
            />
          ) : (
            <EmptyState title="Run an analysis to see risk level, score, signals, explanation, and recommended action." />
          )}
        </div>
      </section>
    </div>
  );
}

function isValidUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
