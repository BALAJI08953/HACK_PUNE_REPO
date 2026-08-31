import React, { useEffect, useRef, useState } from 'react';
import { Camera, LogOut, Mic2, Users, Video } from 'lucide-react';
import { useDemo } from '../state/DemoContext';

export default function Meeting() {
  const { selectedAccount, activeMeeting, createMeeting, joinMeeting, startMeeting, leaveMeeting } = useDemo();
  const [scheduledFor, setScheduledFor] = useState('2026-08-30T10:30');
  const [code, setCode] = useState('');
  const [joinName, setJoinName] = useState('Priya Sharma');
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  };

  const openCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera unavailable. Demo camera fallback is shown.');
      setCameraOn(false);
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
    } catch {
      setCameraError('Camera permission denied or unavailable. Demo camera fallback is shown.');
      setCameraOn(false);
    }
  };

  useEffect(() => stopCamera, []);

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  const create = () => {
    const room = createMeeting(scheduledFor);
    setCode(room.code);
    setError('');
  };

  const join = () => {
    const room = joinMeeting(code, joinName);
    setError(room ? '' : 'Meeting code not found in this demo session.');
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-slate-950 p-5 text-white shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Meeting</p>
        <h1 className="mt-2 text-3xl font-black">FINSHIELD meeting room</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Create a code, open Meeting in another tab, enter the same code, and both ends join the same persisted room.</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Create or join</h2>
          <label className="mt-4 grid gap-2 text-sm font-bold">Schedule date/time<input type="datetime-local" value={scheduledFor} onChange={(event) => setScheduledFor(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3" /></label>
          <button onClick={create} className="mt-3 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white">Create Meeting</button>
          {code ? <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-center text-2xl font-black tracking-wide text-emerald-900">{code}</p> : null}
          <div className="my-5 h-px bg-slate-200" />
          <label className="grid gap-2 text-sm font-bold">Meeting code<input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="FIN-48291" className="rounded-xl border border-slate-300 px-3 py-3" /></label>
          <label className="mt-3 grid gap-2 text-sm font-bold">Second demo user<select value={joinName} onChange={(event) => setJoinName(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-3"><option>Priya Sharma</option><option>Arjun Mehta</option><option>Rahul Verma</option><option>Bengaluru Regional Admin</option></select></label>
          <button onClick={join} className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-black">Join With Code</button>
          {error ? <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p> : null}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-xl font-black">Room</h2><p className="mt-1 text-sm text-slate-600">{activeMeeting?.code || 'Create or join a meeting'}</p></div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-800">{activeMeeting?.status || 'No room'}</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(activeMeeting?.participants || [selectedAccount.name]).map((name) => (
              <div key={name} className="relative grid aspect-video overflow-hidden rounded-2xl bg-slate-950 text-white">
                {name === selectedAccount.name && cameraOn ? (
                  <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center">
                    <Camera className="h-10 w-10 text-emerald-300" />
                    {name === selectedAccount.name && cameraError ? <p className="absolute top-3 mx-3 rounded-xl bg-rose-950/80 p-2 text-center text-xs font-bold text-rose-100">{cameraError}</p> : null}
                    {name === selectedAccount.name && !cameraOn && cameraError ? <p className="absolute bottom-11 rounded-full bg-white/10 px-3 py-1 text-xs font-black">DEMO CAMERA</p> : null}
                  </div>
                )}
                <p className="absolute bottom-3 rounded-full bg-black/45 px-3 py-1 text-xs font-black">{name}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button disabled={!activeMeeting} onClick={() => activeMeeting && startMeeting(activeMeeting.code)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-black text-slate-950 disabled:opacity-50"><Video className="h-4 w-4" /> Start</button>
            <button disabled={!activeMeeting} onClick={cameraOn ? stopCamera : openCamera} className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 disabled:opacity-50"><Camera className="h-4 w-4" /> {cameraOn ? 'Camera Off' : 'Camera'}</button>
            <button className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700"><Mic2 className="h-4 w-4" /> Mic</button>
            <button disabled={!activeMeeting} onClick={() => { stopCamera(); if (activeMeeting) leaveMeeting(activeMeeting.code, selectedAccount.name); }} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white disabled:opacity-50"><LogOut className="h-4 w-4" /> Leave</button>
          </div>
          {activeMeeting ? <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700"><Users className="mr-2 inline h-4 w-4 text-emerald-700" />Scheduled for {new Date(activeMeeting.scheduledFor).toLocaleString()}. Participants who enter {activeMeeting.code} join this same mock room.</p> : null}
        </article>
      </section>
    </div>
  );
}
