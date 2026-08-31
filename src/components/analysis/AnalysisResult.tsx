import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../../services/api';
import { DemoBadge } from '../feedback/StatusViews';

interface AnalysisResultProps {
  riskLevel: RiskLevel;
  riskScore: number;
  confidence: number;
  signals: string[];
  explanation: string;
  recommendedAction?: string;
  isDemoData?: boolean;
}

const styles: Record<RiskLevel, { ring: string; bg: string; text: string; icon: React.ElementType }> = {
  LOW: { ring: 'border-emerald-200', bg: 'bg-emerald-50', text: 'text-emerald-800', icon: CheckCircle2 },
  MEDIUM: { ring: 'border-amber-200', bg: 'bg-amber-50', text: 'text-amber-900', icon: Info },
  HIGH: { ring: 'border-rose-200', bg: 'bg-rose-50', text: 'text-rose-900', icon: ShieldAlert },
};

export default function AnalysisResult({
  riskLevel,
  riskScore,
  confidence,
  signals,
  explanation,
  recommendedAction,
  isDemoData,
}: AnalysisResultProps) {
  const tone = styles[riskLevel];
  const Icon = tone.icon;
  const confidencePercent = Math.round(confidence * 100);

  return (
    <section className={`rounded-lg border ${tone.ring} bg-white shadow-sm`} aria-live="polite">
      <div className={`flex flex-col gap-4 rounded-t-lg ${tone.bg} p-5 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white p-2 shadow-sm">
            <Icon className={`h-6 w-6 ${tone.text}`} aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Risk Level</p>
            <h2 className={`text-2xl font-bold ${tone.text}`}>{riskLevel}</h2>
          </div>
        </div>
        <DemoBadge show={isDemoData} />
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-3">
        <Metric label="Risk Score" value={`${riskScore}/100`} />
        <Metric label="Confidence" value={`${confidencePercent}%`} />
        <Metric label="Assessment" value="Decision support" />
      </div>

      <div className="grid gap-5 border-t border-slate-200 p-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h3 className="mb-3 font-semibold text-slate-950">Detected Signals</h3>
          {signals.length > 0 ? (
            <ul className="space-y-2">
              {signals.map((signal) => (
                <li key={signal} className="flex gap-2 text-sm text-slate-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>{signal}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">No major suspicious signals were returned by the backend.</p>
          )}
        </div>
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 font-semibold text-slate-950">Why this was flagged</h3>
            <p className="text-sm leading-6 text-slate-700">{explanation}</p>
          </div>
          {recommendedAction ? (
            <div className="rounded-lg bg-slate-950 p-4 text-white">
              <h3 className="mb-2 font-semibold">Recommended action</h3>
              <p className="text-sm leading-6 text-slate-200">{recommendedAction}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-950">{value}</p>
    </div>
  );
}
