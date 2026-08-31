import React, { useState } from 'react';
import { Lightbulb, Send } from 'lucide-react';
import { api, type Opportunity } from '../services/api';
import { DemoBadge, EmptyState, ErrorPanel } from '../components/feedback/StatusViews';

const goals = ['side_income', 'full_time', 'skill_building'];

export default function Opportunities() {
  const [goal, setGoal] = useState('side_income');
  const [budget, setBudget] = useState('50000');
  const [skills, setSkills] = useState('Python, Teaching');
  const [time, setTime] = useState('3');
  const [location, setLocation] = useState('Hubli');
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setItems([]);
    const parsedBudget = Number(budget);
    const parsedTime = Number(time);

    if (!goal.trim()) return setError('Choose a goal before generating recommendations.');
    if (!location.trim()) return setError('Enter a location.');
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) return setError('Budget must be zero or a positive number.');
    if (!Number.isFinite(parsedTime) || parsedTime < 0 || parsedTime > 168) return setError('Available time must be between 0 and 168 hours per week.');

    setLoading(true);
    try {
      const response = await api.recommendOpportunities({
        budget: Math.round(parsedBudget),
        location: location.trim(),
        skills: skills.split(',').map((skill) => skill.trim()).filter(Boolean),
        time_available_hours: Math.round(parsedTime),
        goal,
      });
      setItems(response.opportunities);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Opportunity Recommendations</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">Find responsible small-scale opportunities</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Recommendations are potential opportunities based on your inputs. FINSHIELD does not promise income or returns.</p>
      </header>

      <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-slate-900">Goal
              <select value={goal} onChange={(event) => setGoal(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3 text-sm font-medium outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100">
                {goals.map((item) => <option key={item} value={item}>{item.replace('_', ' ')}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-900">Budget (INR)
              <input inputMode="numeric" value={budget} onChange={(event) => setBudget(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-900">Skills
              <input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="Python, Teaching, Sales" className="rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-900">Available Time (hours/week)
              <input inputMode="numeric" value={time} onChange={(event) => setTime(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-900">Location
              <input value={location} onChange={(event) => setLocation(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
          </div>
          {error ? <div className="mt-4"><ErrorPanel message={error} /></div> : null}
          <button disabled={loading} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
            <Send className="h-4 w-4" aria-hidden="true" /> {loading ? 'Generating...' : 'Generate Recommendations'}
          </button>
        </form>

        <div className="space-y-4">
          {items.length ? items.map((item) => <OpportunityCard key={item.title} item={item} />) : <EmptyState title="Generate recommendations to compare fit, capital, risks, and next steps." />}
        </div>
      </section>
    </div>
  );
}

function OpportunityCard({ item }: { item: Opportunity }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-emerald-700"><Lightbulb className="h-5 w-5" aria-hidden="true" /><span className="text-xs font-bold uppercase tracking-wide">Potential opportunity</span></div>
          <h2 className="mt-2 text-xl font-black text-slate-950">{item.title}</h2>
        </div>
        <div className="flex items-center gap-2"><DemoBadge show={Boolean(item.is_demo_data || item.data_source === 'synthetic_demo')} /><span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">Fit {item.fit_score}/100</span></div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <SmallMetric label="Capital" value={item.capital_required} />
        <SmallMetric label="Difficulty" value={item.difficulty} />
        <SmallMetric label="Time" value="Based on input" />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-700">{item.why_it_fits}</p>
      <List title="Risks" items={item.risks} />
      <List title="Next steps" items={item.next_steps} />
    </article>
  );
}

function SmallMetric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-sm font-bold text-slate-950">{value}</p></div>;
}

function List({ title, items }: { title: string; items: string[] }) {
  return <div className="mt-4"><h3 className="text-sm font-bold text-slate-950">{title}</h3><ul className="mt-2 space-y-1 text-sm leading-6 text-slate-600">{items.map((item) => <li key={item}>- {item}</li>)}</ul></div>;
}
