import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BarChart3, Briefcase, Hand, History, Home, Landmark, Menu, Receipt, ShieldCheck, SlidersHorizontal, UserRound, WalletCards, X } from 'lucide-react';
import { useDemo } from '../../state/DemoContext';

const primary = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/pay', icon: WalletCards, label: 'Pay' },
  { to: '/markets', icon: BarChart3, label: 'Markets' },
  { to: '/invest', icon: Briefcase, label: 'Invest' },
  { to: '/spending', icon: Receipt, label: 'Spending' },
];

const secondary = [
  { to: '/access', icon: Hand, label: 'Access' },
  { to: '/insurance', icon: ShieldCheck, label: 'Insurance' },
  { to: '/meeting', icon: Briefcase, label: 'Meeting' },
  { to: '/plan', icon: Landmark, label: 'Plan' },
  { to: '/raise', icon: Briefcase, label: 'Raise Money' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/profile', icon: UserRound, label: 'Profile' },
  { to: '/settings', icon: SlidersHorizontal, label: 'Settings' },
];

const allItems = [...primary, ...secondary];

export default function AppShell({ children }: React.PropsWithChildren) {
  const { selectedAccount } = useDemo();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const current = allItems.find((item) => item.to === location.pathname)?.label || 'FINSHIELD';

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100 text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[82px] flex-col items-center gap-2 border-r border-slate-800 bg-slate-950 py-5 text-white shadow-xl lg:flex">
        <BrandRail />
        <button onClick={() => setMenuOpen(true)} className="mt-3 grid h-11 w-11 touch-manipulation place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15 active:scale-[0.98]" aria-label="Open navigation menu" aria-expanded={menuOpen}>
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <nav className="mt-5 flex flex-1 flex-col gap-2" aria-label="Desktop navigation">
          {allItems.map((item) => <RailNavItem key={item.to} {...item} />)}
        </nav>
      </aside>

      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950 px-4 py-3 text-white shadow-lg backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Brand compact dark />
          <button onClick={() => setMenuOpen(true)} className="inline-flex min-h-[44px] min-w-0 touch-manipulation items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-black text-white transition hover:bg-white/15 active:scale-[0.98]" aria-expanded={menuOpen}>
            <Menu className="h-4 w-4" aria-hidden="true" /> {current}
          </button>
        </div>
      </header>

      <MobileSlideMenu open={menuOpen} close={() => setMenuOpen(false)} accountName={selectedAccount.name} risk={selectedAccount.risk} />

      <main className="min-w-0 pb-24 lg:ml-[82px] lg:pb-0">
        <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 lg:px-7 lg:py-7">{children}</div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-5 border-t border-slate-800 bg-slate-950 shadow-[0_-8px_24px_rgba(15,23,42,0.20)] lg:hidden" aria-label="Phone navigation">
        {primary.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-bold transition ${isActive ? 'text-emerald-300' : 'text-slate-300'}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function MobileSlideMenu({ open, close, accountName, risk }: { open: boolean; close: () => void; accountName: string; risk: string }) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}>
      <button aria-label="Close navigation menu" onClick={close} className={`absolute inset-0 bg-slate-950/55 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside className={`absolute inset-y-0 left-0 w-[min(20rem,88vw)] overflow-y-auto border-r border-slate-800 bg-slate-950 p-4 text-white shadow-2xl transition-transform duration-300 ease-out will-change-transform ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between gap-3">
          <Brand dark />
          <button onClick={close} className="grid h-11 w-11 touch-manipulation place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15 active:scale-[0.98]" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-black uppercase tracking-wide text-emerald-300">Demo Account</p>
          <p className="mt-1 font-black">{accountName}</p>
          <p className="text-xs text-slate-300">{risk} risk profile</p>
        </div>
        <nav className="mt-5 grid gap-2" aria-label="Mobile slide navigation">
          {allItems.map((item) => <MobileNavItem key={item.to} close={close} {...item} />)}
        </nav>
      </aside>
    </div>
  );
}

function BrandRail() {
  return <div className="grid h-12 w-12 place-items-center rounded-2xl border border-emerald-200/30 bg-emerald-400 text-slate-950 shadow-lg"><ShieldCheck className="h-7 w-7" aria-hidden="true" /></div>;
}

function Brand({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald-200/30 bg-emerald-400 text-slate-950 shadow-sm"><ShieldCheck className="h-6 w-6" aria-hidden="true" /></div>
      <div><p className={`${compact ? 'text-lg' : 'text-xl'} font-black ${dark ? 'text-white' : 'text-slate-950'}`}>FINSHIELD</p>{!compact ? <p className={`text-xs font-medium ${dark ? 'text-slate-300' : 'text-slate-500'}`}>Financial-life super-app</p> : null}</div>
    </div>
  );
}

function RailNavItem({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) {
  return <NavLink to={to} end={to === '/'} title={label} aria-label={label} className={({ isActive }) => `grid h-11 w-11 place-items-center rounded-xl transition ${isActive ? 'bg-emerald-400 text-slate-950' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}><Icon className="h-5 w-5" aria-hidden="true" /></NavLink>;
}

function MobileNavItem({ to, icon: Icon, label, close }: { to: string; icon: React.ElementType; label: string; close: () => void }) {
  return <NavLink to={to} onClick={close} end={to === '/'} className={({ isActive }) => `flex min-h-[52px] items-center gap-3 rounded-xl px-3 text-sm font-black ${isActive ? 'bg-emerald-400 text-slate-950' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`}><Icon className="h-5 w-5" aria-hidden="true" />{label}</NavLink>;
}
