import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center">
      <section className="max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">404</p>
        <h1 className="mt-2 text-2xl font-black text-slate-950">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">This frontend route does not exist. Backend API errors are shown inside each page instead of redirecting here.</p>
        <Link to="/" className="mt-5 inline-flex rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">Back to Dashboard</Link>
      </section>
    </main>
  );
}
