import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, Flashlight, History, Menu, Mic2, QrCode, Receipt, ScanLine, Send, X } from 'lucide-react';
import { demoContacts, demoQrTargets } from '../data/demoData';
import { formatInr, useDemo } from '../state/DemoContext';
import type { DemoQrTarget } from '../types/demo';

type Mode = 'send' | 'request' | 'scan' | 'qr' | 'history' | 'voice';
type Method = 'bank' | 'upi' | 'mobile' | 'saved';
type Step = 'form' | 'review' | 'success';

const menuItems: Array<{ mode: Mode; label: string; icon: React.ElementType }> = [
  { mode: 'send', label: 'Send Money', icon: Send },
  { mode: 'request', label: 'Request Money', icon: Receipt },
  { mode: 'scan', label: 'Scan QR', icon: ScanLine },
  { mode: 'qr', label: 'My QR', icon: QrCode },
  { mode: 'history', label: 'Payment History', icon: History },
];

export default function Pay() {
  const { selectedAccount, makePayment, requestMoney, transactions } = useDemo();
  const [searchParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mode, setMode] = useState<Mode>(searchParams.get('mode') === 'scan' ? 'scan' : 'send');
  const [method, setMethod] = useState<Method>('upi');
  const [step, setStep] = useState<Step>('form');
  const [recipient, setRecipient] = useState(demoContacts[0].name);
  const [identifier, setIdentifier] = useState(demoContacts[0].upiId);
  const [amount, setAmount] = useState('2000');
  const [note, setNote] = useState('Demo payment');
  const [message, setMessage] = useState('');
  const [flash, setFlash] = useState(false);
  const [transcript, setTranscript] = useState('Send two thousand rupees to Mom.');
  const myQr = demoQrTargets.find((target) => target.accountId === selectedAccount.id) || demoQrTargets[0];

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  useEffect(() => {
    if (searchParams.get('mode') === 'scan') {
      setMode('scan');
      setStep('form');
      setDrawerOpen(false);
    }
  }, [searchParams]);

  const openMode = (next: Mode) => {
    setMode(next);
    setStep('form');
    setMessage('');
    setDrawerOpen(false);
  };

  const setContact = (name: string) => {
    const contact = demoContacts.find((item) => item.name === name) || demoContacts[0];
    setRecipient(contact.name);
    setIdentifier(method === 'bank' ? `${contact.accountNumber} / ${contact.ifsc}` : method === 'mobile' ? contact.mobileId : contact.upiId);
  };

  const setPayMethod = (next: Method) => {
    setMethod(next);
    const contact = demoContacts.find((item) => item.name === recipient) || demoContacts[0];
    setIdentifier(next === 'bank' ? `${contact.accountNumber} / ${contact.ifsc}` : next === 'mobile' ? contact.mobileId : contact.upiId);
  };

  const confirm = () => {
    const value = Math.max(1, Math.round(Number(amount) || 0));
    const tx = mode === 'request' ? requestMoney({ recipient, amount: value, note }) : makePayment({ recipient, amount: value, note });
    setMessage(`${tx.title} ${mode === 'request' ? 'requested' : 'paid'} successfully.`);
    setStep('success');
  };

  const detectQr = (target: DemoQrTarget) => {
    setRecipient(target.name);
    setIdentifier(target.identity);
    setAmount(String(target.defaultAmount));
    setNote(target.note);
    setStep('review');
  };

  const resolveVoice = (sample?: string) => {
    const spoken = sample || transcript;
    setTranscript(spoken);
    const lower = spoken.toLowerCase();
    const value = lower.includes('two thousand') ? 2000 : lower.includes('three thousand') ? 3000 : Number(lower.match(/\d[\d,]*/)?.[0]?.replace(/,/g, '') || 1500);
    const isRequest = lower.includes('request');
    const recipientMatch = spoken.match(/(?:to|from)\s+([A-Za-z@. ]+)/i);
    setMode(isRequest ? 'request' : 'voice');
    setRecipient(recipientMatch?.[1]?.replace(/[.]/g, '').trim() || 'Mom');
    setIdentifier(lower.includes('@') ? recipientMatch?.[1]?.trim() || 'mom@upi' : 'Resolved saved contact');
    setAmount(String(value));
    setNote('Voice payment intent');
    setStep('review');
  };

  return (
    <div className="space-y-5">
      <header className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-4 text-white shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Pay</p>
            <h1 className="mt-1 text-2xl font-black leading-tight sm:text-3xl">Phone-first payments</h1>
          </div>
          <button onClick={() => setDrawerOpen(true)} className="inline-flex min-h-[44px] shrink-0 touch-manipulation items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm font-black text-white transition hover:bg-white/15 active:scale-[0.98]" aria-haspopup="dialog" aria-expanded={drawerOpen}>
            <Menu className="h-5 w-5" aria-hidden="true" /> Menu
          </button>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Send, request, QR scan, My QR, and voice intent all end in explicit confirmation.</p>
      </header>

      <PaymentDrawer open={drawerOpen} close={() => setDrawerOpen(false)} openMode={openMode} current={mode} />

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <main className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          {mode === 'send' ? <SendRequest title="Send Money" method={method} setMethod={setPayMethod} recipient={recipient} setRecipient={setContact} identifier={identifier} setIdentifier={setIdentifier} amount={amount} setAmount={setAmount} note={note} setNote={setNote} step={step} setStep={setStep} confirm={confirm} message={message} /> : null}
          {mode === 'request' ? <SendRequest title="Request Money" recipient={recipient} setRecipient={setContact} identifier="Request link identity" setIdentifier={() => undefined} amount={amount} setAmount={setAmount} note={note} setNote={setNote} step={step} setStep={setStep} confirm={confirm} message={message} /> : null}
          {mode === 'scan' ? <Scanner flash={flash} setFlash={setFlash} close={() => openMode('send')} targets={demoQrTargets.filter((target) => target.accountId !== selectedAccount.id)} step={step} setStep={setStep} detectQr={detectQr} amount={amount} setAmount={setAmount} recipient={recipient} confirm={confirm} message={message} /> : null}
          {mode === 'qr' ? <MyQr qr={myQr} /> : null}
          {mode === 'voice' ? <Voice transcript={transcript} setTranscript={setTranscript} resolveVoice={resolveVoice} step={step} recipient={recipient} identifier={identifier} amount={amount} confirm={confirm} message={message} /> : null}
          {mode === 'history' ? <Transactions items={transactions} /> : null}
        </main>
        <Transactions items={transactions.slice(0, 6)} compact />
      </section>
    </div>
  );
}

function PaymentDrawer({ open, close, openMode, current }: { open: boolean; close: () => void; openMode: (mode: Mode) => void; current: Mode }) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <button
        aria-label="Close payment menu"
        onClick={close}
        className={`absolute inset-0 touch-manipulation bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Payment menu"
        className={`absolute inset-y-0 left-0 flex h-full w-[min(21rem,88vw)] max-w-full flex-col overflow-y-auto border-r border-slate-800 bg-slate-950 p-4 text-white shadow-2xl transition-transform duration-300 ease-out will-change-transform sm:w-[22rem] ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-wide text-emerald-300">FINSHIELD</p>
            <h2 className="mt-1 truncate text-lg font-black">Payment menu</h2>
          </div>
          <button onClick={close} className="grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15 active:scale-[0.98]" aria-label="Close menu">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 grid gap-2">
          {menuItems.map(({ mode, label, icon: Icon }) => (
            <button key={mode} onClick={() => openMode(mode)} className={`flex min-h-[54px] touch-manipulation items-center gap-3 rounded-xl border px-3 text-left text-sm font-black transition active:scale-[0.99] ${current === mode ? 'border-emerald-300 bg-emerald-400 text-slate-950' : 'border-white/10 bg-white/5 text-slate-100 hover:bg-white/10'}`}>
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 truncate">{label}</span>
            </button>
          ))}
          <button onClick={() => openMode('voice')} className="flex min-h-[54px] touch-manipulation items-center gap-3 rounded-xl border border-amber-300/70 bg-amber-300 px-3 text-left text-sm font-black text-slate-950 transition active:scale-[0.99]">
            <Mic2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">Voice Pay</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

function SendRequest(props: { title: string; method?: Method; setMethod?: (m: Method) => void; recipient: string; setRecipient: (v: string) => void; identifier: string; setIdentifier: (v: string) => void; amount: string; setAmount: (v: string) => void; note: string; setNote: (v: string) => void; step: Step; setStep: (s: Step) => void; confirm: () => void; message: string }) {
  const { title, method, setMethod, recipient, setRecipient, identifier, setIdentifier, amount, setAmount, note, setNote, step, setStep, confirm, message } = props;
  return <div className="space-y-4"><h2 className="text-xl font-black">{title}</h2>{method && setMethod ? <div className="grid grid-cols-4 gap-2">{(['bank', 'upi', 'mobile', 'saved'] as Method[]).map((item) => <button key={item} onClick={() => setMethod(item)} className={`rounded-xl border px-2 py-3 text-xs font-black ${method === item ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-slate-50'}`}>{item.toUpperCase()}</button>)}</div> : null}{step === 'form' ? <><ContactSelect value={recipient} onChange={setRecipient} /><label className="grid gap-2 text-sm font-bold">Payment identity<input value={identifier} onChange={(event) => setIdentifier(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><label className="grid gap-2 text-sm font-bold">Amount<input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><label className="grid gap-2 text-sm font-bold">Reason<input value={note} onChange={(event) => setNote(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><button onClick={() => setStep('review')} className="w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Review</button></> : null}{step === 'review' ? <Review title={`${title.includes('Request') ? 'Request' : 'Send'} ${formatInr(Number(amount) || 0)} ${title.includes('Request') ? 'from' : 'to'} ${recipient}?`} detail={identifier} confirm={confirm} cancel={() => setStep('form')} /> : null}{step === 'success' ? <Success message={message} /> : null}</div>;
}

function Scanner({ flash, setFlash, close, targets, step, setStep, detectQr, amount, setAmount, recipient, confirm, message }: { flash: boolean; setFlash: (v: boolean) => void; close: () => void; targets: DemoQrTarget[]; step: Step; setStep: (s: Step) => void; detectQr: (target: DemoQrTarget) => void; amount: string; setAmount: (v: string) => void; recipient: string; confirm: () => void; message: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraState, setCameraState] = useState('Demo scan mode ready');

  useEffect(() => {
    let stream: MediaStream | null = null;
    const openCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraState('Camera preview active. Use Scan Demo QR for deterministic decoding.');
      } catch {
        setCameraState('Camera unavailable. Demo scan mode ready.');
      }
    };
    openCamera();
    return () => stream?.getTracks().forEach((track) => track.stop());
  }, []);

  return <div className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-xl font-black">Camera QR scan</h2><div className="flex gap-2"><button onClick={() => setFlash(!flash)} className={`grid h-10 w-10 place-items-center rounded-xl ${flash ? 'bg-amber-200 text-amber-950' : 'bg-slate-100 text-slate-700'}`}><Flashlight className="h-5 w-5" /></button><button onClick={close} className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700"><X className="h-5 w-5" /></button></div></div><div className="relative grid aspect-[3/4] max-h-[520px] place-items-center overflow-hidden rounded-2xl bg-slate-950 text-white"><video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover opacity-70" /><div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(16,185,129,0.28),transparent_38%)]" /><div className="relative h-56 w-56 rounded-2xl border border-emerald-300/50"><span className="absolute -left-1 -top-1 h-10 w-10 border-l-4 border-t-4 border-emerald-300" /><span className="absolute -right-1 -top-1 h-10 w-10 border-r-4 border-t-4 border-emerald-300" /><span className="absolute -bottom-1 -left-1 h-10 w-10 border-b-4 border-l-4 border-emerald-300" /><span className="absolute -bottom-1 -right-1 h-10 w-10 border-b-4 border-r-4 border-emerald-300" /><span className="absolute left-4 right-4 top-1/2 h-0.5 animate-pulse bg-emerald-300 shadow-[0_0_22px_rgba(110,231,183,0.9)]" /></div><p className="absolute bottom-5 text-xs font-black uppercase tracking-wide text-slate-300">{cameraState}</p></div>{step === 'form' ? <div className="grid gap-3 sm:grid-cols-2">{targets.map((target) => <button key={target.id} onClick={() => detectQr(target)} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left"><p className="font-black">{target.name}</p><p className="mt-1 text-xs text-slate-500">{target.identity}</p></button>)}<button onClick={() => detectQr(targets[0])} className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-black text-slate-950 sm:col-span-2">Scan Demo QR</button></div> : null}{step === 'review' ? <><label className="grid gap-2 text-sm font-bold">Detected amount<input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><Review title={`Pay ${formatInr(Number(amount) || 0)} to ${recipient}?`} detail="QR identity resolved in demo scan mode." confirm={confirm} cancel={() => setStep('form')} /></> : null}{step === 'success' ? <Success message={message} /> : null}</div>;
}

function Voice({ transcript, setTranscript, resolveVoice, step, recipient, identifier, amount, confirm, message }: { transcript: string; setTranscript: (v: string) => void; resolveVoice: (sample?: string) => void; step: Step; recipient: string; identifier: string; amount: string; confirm: () => void; message: string }) {
  const samples = ['Send two thousand rupees to Mom.', 'Send 1500 to mom@upi.', 'Request 3000 from Rahul.'];
  const [listening, setListening] = useState(false);
  const listen = () => {
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript || transcript;
      setTranscript(spoken);
      resolveVoice(spoken);
    };
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };
  return <div className="space-y-4"><div className="grid place-items-center rounded-2xl bg-slate-950 p-6 text-white"><Mic2 className={`h-12 w-12 ${listening ? 'animate-pulse text-amber-300' : 'text-emerald-300'}`} /><p className="mt-3 text-sm font-black uppercase tracking-wide text-slate-300">{listening ? 'Listening' : 'Demo voice mode'}</p></div><label className="grid gap-2 text-sm font-bold">Transcript<input value={transcript} onChange={(event) => setTranscript(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label><div className="grid gap-2">{samples.map((sample) => <button key={sample} onClick={() => resolveVoice(sample)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-left text-sm font-bold">{sample}</button>)}</div><div className="grid gap-2 sm:grid-cols-2"><button onClick={listen} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-900">Start Mic</button><button onClick={() => resolveVoice()} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Resolve Voice Intent</button></div>{step === 'review' ? <Review title={`Confirm ${formatInr(Number(amount) || 0)} for ${recipient}?`} detail={identifier} confirm={confirm} cancel={() => undefined} /> : null}{message ? <Success message={message} /> : null}</div>;
}

function MyQr({ qr }: { qr: DemoQrTarget }) {
  const cells = Array.from({ length: 49 }, (_, index) => (qr.identity.charCodeAt(index % qr.identity.length) + index) % 3 !== 0);
  return <div className="space-y-4"><h2 className="text-xl font-black">My QR</h2><div className="mx-auto grid w-full max-w-[18rem] gap-3 rounded-2xl bg-slate-950 p-4 text-white"><div className="grid aspect-square grid-cols-7 gap-1 rounded-xl bg-[#ffffff] p-3">{cells.map((filled, index) => <span key={index} className={`rounded-sm ${filled ? 'bg-slate-950' : 'bg-[#ffffff]'}`} />)}</div><div className="rounded-xl bg-[#ffffff] p-3 text-[#120d09]"><p className="text-xs font-black uppercase tracking-wide text-[#475569]">FINSHIELD DEMO ID</p><p className="mt-1 break-words text-lg font-black">{qr.identity}</p></div><button className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950"><Download className="h-4 w-4" /> Save Demo QR</button></div></div>;
}

function ContactSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-2 text-sm font-bold">Recipient<select value={value} onChange={(event) => onChange(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3">{demoContacts.map((contact) => <option key={contact.id}>{contact.name}</option>)}</select></label>;
}

function Review({ title, detail, confirm, cancel }: { title: string; detail: string; confirm: () => void; cancel: () => void }) {
  return <div className="rounded-xl bg-slate-50 p-4"><p className="text-lg font-black text-slate-950">{title}</p><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p><div className="mt-4 grid grid-cols-2 gap-2"><button onClick={cancel} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-black">Cancel</button><button onClick={confirm} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Confirm</button></div></div>;
}

function Success({ message }: { message: string }) {
  return <p className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800"><CheckCircle2 className="h-5 w-5 shrink-0" />{message}</p>;
}

function Transactions({ items, compact = false }: { items: ReturnType<typeof useDemo>['transactions']; compact?: boolean }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-black">Payment History</h2><div className="mt-4 space-y-3">{items.map((tx) => <div key={tx.id} className="flex justify-between gap-3 rounded-xl bg-slate-50 p-3"><div className="min-w-0"><p className="truncate text-sm font-bold">{tx.title}</p>{!compact ? <p className="text-xs text-slate-500">{new Date(tx.date).toLocaleString()} - {tx.status}</p> : null}</div><p className={`shrink-0 text-sm font-black ${tx.type === 'received' || tx.type === 'request' ? 'text-emerald-700' : 'text-slate-950'}`}>{tx.type === 'received' || tx.type === 'request' ? '+' : '-'}{formatInr(tx.amount)}</p></div>)}</div></section>;
}
