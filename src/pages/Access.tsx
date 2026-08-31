import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Eye, Fingerprint, Hand, Mic2, Plus, ShieldCheck } from 'lucide-react';
import { demoContacts } from '../data/demoData';
import { formatInr, useDemo } from '../state/DemoContext';
import type { GestureMapping } from '../types/demo';

const amounts = [1000, 2000, 3000, 4000, 5000] as const;

export default function Access() {
  const { selectedAccount, makePayment } = useDemo();
  const [commands, setCommands] = useState<GestureMapping[]>(selectedAccount.gestureMappings);
  const [recipient, setRecipient] = useState(demoContacts[0].name);
  const [amount, setAmount] = useState<(typeof amounts)[number]>(2000);
  const [gesture, setGesture] = useState('Open palm hold');
  const [selected, setSelected] = useState<GestureMapping>(commands[0]);
  const [auth, setAuth] = useState({ gesture: false, fingerprint: false, face: false });
  const [message, setMessage] = useState('');
  const setupVideoRef = useRef<HTMLVideoElement | null>(null);
  const recognizeVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraMode, setCameraMode] = useState<'setup' | 'recognize' | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [gestureCaptured, setGestureCaptured] = useState(false);
  const ready = auth.gesture && auth.fingerprint && auth.face;

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (setupVideoRef.current) setupVideoRef.current.srcObject = null;
    if (recognizeVideoRef.current) recognizeVideoRef.current.srcObject = null;
    setCameraMode(null);
  };

  const openGestureCamera = async (mode: 'setup' | 'recognize') => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera unavailable. Demo camera fallback is shown.');
      setCameraMode(mode);
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setCameraMode(mode);
      requestAnimationFrame(() => {
        const video = mode === 'setup' ? setupVideoRef.current : recognizeVideoRef.current;
        if (video) video.srcObject = stream;
      });
    } catch {
      setCameraError('Camera permission denied or unavailable. Demo camera fallback is shown.');
      setCameraMode(mode);
    }
  };

  const captureSetupGesture = () => {
    setGestureCaptured(true);
    setMessage('Gesture captured from camera preview. Save the mapping to use it in this demo.');
  };

  const captureRecognitionGesture = () => {
    setAuth({ gesture: true, fingerprint: false, face: false });
    setMessage(`${selected.gesture} recognized in controlled demo mode. Complete fingerprint and face verification.`);
  };

  useEffect(() => {
    const video = cameraMode === 'setup' ? setupVideoRef.current : cameraMode === 'recognize' ? recognizeVideoRef.current : null;
    if (video && streamRef.current) video.srcObject = streamRef.current;
  }, [cameraMode]);

  useEffect(() => {
    setCommands(selectedAccount.gestureMappings);
    setSelected(selectedAccount.gestureMappings[0]);
    setAuth({ gesture: false, fingerprint: false, face: false });
    setMessage('');
    setGestureCaptured(false);
    stopCamera();
  }, [selectedAccount]);

  useEffect(() => stopCamera, []);

  const save = () => {
    if (!gestureCaptured) {
      setMessage('Open the real camera and capture a gesture before saving this demo mapping.');
      return;
    }
    const command: GestureMapping = { id: `custom-${Date.now()}`, label: gesture, gesture, recipient, amount };
    setCommands((current) => [command, ...current]);
    setSelected(command);
    setAuth({ gesture: true, fingerprint: false, face: false });
    setMessage('Personal command saved in this demo session.');
    stopCamera();
  };

  const pay = () => {
    if (!ready) {
      setMessage('Complete demo gesture, fingerprint, and face verification first.');
      return;
    }
    const tx = makePayment({ recipient: selected.recipient, amount: selected.amount, note: 'Personal gesture access payment' });
    setMessage(`${tx.title} completed after demo authentication.`);
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-slate-950 p-5 text-white shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Access</p>
        <h1 className="mt-2 text-3xl font-black">Voice, camera, gesture, authentication</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Personalized commands and synthetic authentication states for accessible financial actions.</p>
      </header>
      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Add personal gesture</h2><Plus className="h-5 w-5 text-emerald-700" /></div>
          <div className="mt-4 grid gap-3">
            <label className="grid gap-2 text-sm font-bold">Recipient<select value={recipient} onChange={(event) => setRecipient(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3">{demoContacts.map((contact) => <option key={contact.id}>{contact.name}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-bold">Amount<select value={amount} onChange={(event) => setAmount(Number(event.target.value) as (typeof amounts)[number])} className="rounded-xl border border-slate-300 px-3 py-3">{amounts.map((value) => <option key={value} value={value}>{formatInr(value)}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-bold">Camera gesture setup<select value={gesture} onChange={(event) => setGesture(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3"><option>Open palm hold</option><option>Thumb sweep right</option><option>Two-finger tap</option><option>Clockwise circle</option></select></label>
          </div>
          <div className="relative mt-4 grid aspect-video overflow-hidden rounded-2xl bg-slate-950 text-white">
            {cameraMode === 'setup' && !cameraError ? <video ref={setupVideoRef} autoPlay playsInline muted className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center"><Camera className="h-12 w-12 text-emerald-300" /></div>}
            <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-emerald-300/70 shadow-[0_0_32px_rgba(33,214,145,0.30)]" />
            <p className="absolute bottom-4 left-4 right-4 rounded-full bg-black/45 px-3 py-1 text-center text-xs font-black uppercase tracking-wide text-slate-100">{gestureCaptured ? 'Gesture captured' : cameraMode === 'setup' && !cameraError ? 'Live gesture camera' : cameraError || 'Open camera for gesture setup'}</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <button onClick={() => openGestureCamera('setup')} className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950">Open Camera</button>
            <button onClick={captureSetupGesture} disabled={cameraMode !== 'setup'} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white disabled:opacity-50">Capture Gesture</button>
            <button onClick={() => { setGestureCaptured(false); stopCamera(); }} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-black">Retake / Close</button>
          </div>
          <button onClick={save} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Save Command</button>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Recognize and authenticate</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {commands.map((command) => <button key={command.id} onClick={() => { setSelected(command); setAuth({ gesture: false, fingerprint: false, face: false }); setMessage('Open the camera and recognize this saved gesture.'); }} className={`rounded-xl border p-4 text-left ${selected?.id === command.id ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}><p className="font-black">{command.gesture}</p><p className="mt-1 text-sm text-slate-600">{command.recipient} - {formatInr(command.amount)}</p></button>)}
          </div>
          <div className="relative mt-4 grid aspect-video overflow-hidden rounded-2xl bg-slate-950 text-white">
            {cameraMode === 'recognize' && !cameraError ? <video ref={recognizeVideoRef} autoPlay playsInline muted className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center"><Hand className="h-12 w-12 text-emerald-300" /></div>}
            <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-emerald-300/70 shadow-[0_0_32px_rgba(33,214,145,0.30)]" />
            <p className="absolute bottom-4 left-4 right-4 rounded-full bg-black/45 px-3 py-1 text-center text-xs font-black uppercase tracking-wide text-slate-100">{cameraMode === 'recognize' && !cameraError ? 'Perform saved gesture' : cameraError || 'Open camera to recognize gesture'}</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <button onClick={() => openGestureCamera('recognize')} className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950">Open Camera</button>
            <button onClick={captureRecognitionGesture} disabled={cameraMode !== 'recognize'} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white disabled:opacity-50">Recognize Gesture</button>
            <button onClick={stopCamera} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-black">Close Camera</button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Auth icon={Hand} label="Gesture recognized" active={auth.gesture} onClick={() => setAuth((value) => ({ ...value, gesture: !value.gesture }))} />
            <Auth icon={Fingerprint} label="Fingerprint verified" active={auth.fingerprint} onClick={() => setAuth((value) => ({ ...value, fingerprint: !value.fingerprint }))} />
            <Auth icon={ShieldCheck} label="Face verified" active={auth.face} onClick={() => setAuth((value) => ({ ...value, face: !value.face }))} />
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-lg font-black">Send {formatInr(selected?.amount || 0)} to {selected?.recipient}?</p>
            <p className="mt-2 text-sm text-slate-600">Demo authentication requires gesture, fingerprint, and face states before confirmation.</p>
            <button onClick={pay} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Confirm Demo Payment</button>
          </div>
          {message ? <p className="mt-3 flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800"><CheckCircle2 className="h-5 w-5" />{message}</p> : null}
        </article>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        <Info icon={Mic2} title="Voice" text="Voice payment lives in Pay and voice navigation concepts are represented here." />
        <Info icon={Camera} title="Camera" text="Camera is used for QR scanning in Pay and gesture setup in Access demo mode." />
        <Info icon={Eye} title="Accessibility Settings" text="Large controls, clear confirmations, semantic labels, and high-readability layouts are used across payment flows." />
      </section>
    </div>
  );
}

function Auth({ icon: Icon, label, active, onClick }: { icon: React.ElementType; label: string; active: boolean; onClick: () => void }) {
  return <button onClick={onClick} className={`min-h-[76px] rounded-xl border p-4 text-left ${active ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}><Icon className="h-5 w-5 text-emerald-700" /><span className="mt-2 block text-sm font-black">{label}</span></button>;
}

function Info({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Icon className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 text-lg font-black">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></article>;
}
