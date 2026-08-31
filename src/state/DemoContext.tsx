import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { demoAccounts } from '../data/demoData';
import type { DemoAccount, DemoAccountId, MeetingRoom, MockStock, PaperHolding, Transaction } from '../types/demo';

interface PaymentDraft {
  recipient: string;
  amount: number;
  note: string;
}

interface DemoContextValue {
  accounts: DemoAccount[];
  selectedAccount: DemoAccount;
  selectedAccountId: DemoAccountId | null;
  hasSelectedAccount: boolean;
  selectAccount: (id: DemoAccountId) => void;
  switchAccount: (id: DemoAccountId) => void;
  transactions: Transaction[];
  makePayment: (draft: PaymentDraft) => Transaction;
  requestMoney: (draft: PaymentDraft) => Transaction;
  connectionCode: string | null;
  generateConnectionCode: (opportunityId: string) => string;
  recordInvestmentInterest: (opportunityTitle: string, amount: number) => Transaction;
  meetingRooms: MeetingRoom[];
  activeMeeting: MeetingRoom | null;
  createMeeting: (scheduledFor: string) => MeetingRoom;
  joinMeeting: (code: string, participant: string) => MeetingRoom | null;
  startMeeting: (code: string) => void;
  leaveMeeting: (code: string, participant: string) => void;
  paperCash: number;
  paperHoldings: PaperHolding[];
  watchlist: string[];
  buyStock: (stock: MockStock, quantity: number) => { ok: boolean; message: string; total: number };
  sellStock: (stock: MockStock, quantity: number) => { ok: boolean; message: string; total: number };
  toggleWatchlist: (symbol: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);
const MEETING_STORAGE_KEY = 'finshield.meetingRooms';
const PAPER_STORAGE_KEY = 'finshield.paperTrading';

function readMeetingRooms(): MeetingRoom[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = window.localStorage.getItem(MEETING_STORAGE_KEY);
    return stored ? JSON.parse(stored) as MeetingRoom[] : [];
  } catch {
    return [];
  }
}

type PaperState = { cash: number; holdings: PaperHolding[]; watchlist: string[] };
type PaperStateMap = Record<DemoAccountId, PaperState>;

function initialPaperState(): PaperStateMap {
  return Object.fromEntries(demoAccounts.map((account) => [account.id, { cash: 100000, holdings: [], watchlist: [] }])) as unknown as PaperStateMap;
}

function readPaperState(): PaperStateMap {
  if (typeof window === 'undefined') return initialPaperState();
  try {
    const stored = JSON.parse(window.localStorage.getItem(PAPER_STORAGE_KEY) || 'null') as Partial<PaperStateMap> | null;
    const initial = initialPaperState();
    for (const account of demoAccounts) if (stored?.[account.id]) initial[account.id] = { ...initial[account.id], ...stored[account.id] };
    return initial;
  } catch { return initialPaperState(); }
}

function uniqueNames(names: string[]) {
  return Array.from(new Set(names.filter(Boolean)));
}

export function DemoProvider({ children }: React.PropsWithChildren) {
  const [selectedAccountId, setSelectedAccountId] = useState<DemoAccountId | null>(null);
  const [transactionMap, setTransactionMap] = useState<Record<DemoAccountId, Transaction[]>>(() =>
    Object.fromEntries(demoAccounts.map((account) => [account.id, account.transactions])) as Record<DemoAccountId, Transaction[]>,
  );
  const [connectionCode, setConnectionCode] = useState<string | null>(null);
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>(readMeetingRooms);
  const [activeMeetingCode, setActiveMeetingCode] = useState<string | null>(null);
  const [paperState, setPaperState] = useState<PaperStateMap>(readPaperState);

  const selectedAccount = demoAccounts.find((account) => account.id === selectedAccountId) || demoAccounts[0];
  const transactions = transactionMap[selectedAccount.id] || [];
  const activeMeeting = meetingRooms.find((room) => room.code === activeMeetingCode) || null;
  const currentPaper = paperState[selectedAccount.id] || { cash: 100000, holdings: [], watchlist: [] };

  useEffect(() => {
    window.localStorage.setItem(MEETING_STORAGE_KEY, JSON.stringify(meetingRooms));
  }, [meetingRooms]);

  useEffect(() => {
    window.localStorage.setItem(PAPER_STORAGE_KEY, JSON.stringify(paperState));
  }, [paperState]);

  useEffect(() => {
    const syncRooms = (event: StorageEvent) => {
      if (event.key === MEETING_STORAGE_KEY) setMeetingRooms(readMeetingRooms());
    };
    window.addEventListener('storage', syncRooms);
    return () => window.removeEventListener('storage', syncRooms);
  }, []);

  const value = useMemo<DemoContextValue>(() => ({
    accounts: demoAccounts,
    selectedAccount,
    selectedAccountId,
    hasSelectedAccount: Boolean(selectedAccountId),
    selectAccount: (id) => setSelectedAccountId(id),
    switchAccount: (id) => setSelectedAccountId(id),
    transactions,
    makePayment: ({ recipient, amount, note }) => {
      const tx: Transaction = {
        id: `pay-${Date.now()}`,
        date: new Date().toISOString(),
        title: note ? `${recipient} - ${note}` : recipient,
        type: 'paid',
        amount,
        status: 'Success',
      };
      setTransactionMap((current) => ({ ...current, [selectedAccount.id]: [tx, ...(current[selectedAccount.id] || [])] }));
      return tx;
    },
    requestMoney: ({ recipient, amount, note }) => {
      const tx: Transaction = {
        id: `req-${Date.now()}`,
        date: new Date().toISOString(),
        title: note ? `Request to ${recipient} - ${note}` : `Request to ${recipient}`,
        type: 'request',
        amount,
        status: 'Pending',
      };
      setTransactionMap((current) => ({ ...current, [selectedAccount.id]: [tx, ...(current[selectedAccount.id] || [])] }));
      return tx;
    },
    generateConnectionCode: (opportunityId) => {
      const seed = `${selectedAccount.id}-${opportunityId}-${Date.now()}`;
      let total = 0;
      for (const char of seed) total += char.charCodeAt(0);
      const code = `FS-${String(total % 9000 + 1000)}-${selectedAccount.name[0]}${opportunityId.slice(-1).toUpperCase()}`;
      setConnectionCode(code);
      return code;
    },
    recordInvestmentInterest: (opportunityTitle, amount) => {
      const tx: Transaction = {
        id: `inv-${Date.now()}`,
        date: new Date().toISOString(),
        title: `Interest: ${opportunityTitle}`,
        type: 'investment',
        amount,
        status: 'Pending',
      };
      setTransactionMap((current) => ({ ...current, [selectedAccount.id]: [tx, ...(current[selectedAccount.id] || [])] }));
      return tx;
    },
    meetingRooms,
    activeMeeting,
    createMeeting: (scheduledFor) => {
      const code = `FIN-${Math.floor(10000 + Math.random() * 89999)}`;
      const room: MeetingRoom = { code, scheduledFor, host: selectedAccount.name, participants: [selectedAccount.name], status: 'Open' };
      setMeetingRooms((current) => [room, ...current]);
      setActiveMeetingCode(code);
      return room;
    },
    joinMeeting: (code, participant) => {
      const normalized = code.trim().toUpperCase();
      const latestRooms = readMeetingRooms();
      const room = latestRooms.find((item) => item.code === normalized) || meetingRooms.find((item) => item.code === normalized);
      if (!room) return null;
      const joined: MeetingRoom = { ...room, participants: uniqueNames([...room.participants, participant]) };
      setMeetingRooms((current) => {
        const source = current.some((item) => item.code === normalized) ? current : latestRooms;
        return source.map((item) => item.code === normalized ? joined : item);
      });
      setActiveMeetingCode(normalized);
      return joined;
    },
    startMeeting: (code) => {
      const normalized = code.trim().toUpperCase();
      setMeetingRooms((current) => current.map((item) => item.code === normalized ? { ...item, status: 'Live' } : item));
      setActiveMeetingCode(normalized);
    },
    leaveMeeting: (code, participant) => {
      const normalized = code.trim().toUpperCase();
      setMeetingRooms((current) => current.map((item) => item.code === normalized ? { ...item, participants: item.participants.filter((name) => name !== participant), status: 'Ended' } : item));
      setActiveMeetingCode(null);
    },
    connectionCode,
    paperCash: currentPaper.cash,
    paperHoldings: currentPaper.holdings,
    watchlist: currentPaper.watchlist,
    buyStock: (stock, quantity) => {
      const total = stock.price * Math.floor(quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, message: 'Quantity must be a whole number above zero.', total: 0 };
      if (total > currentPaper.cash) return { ok: false, message: 'Order exceeds your available demo cash.', total };
      setPaperState((current) => {
        const account = current[selectedAccount.id];
        const existing = account.holdings.find((item) => item.symbol === stock.symbol);
        const holdings = existing ? account.holdings.map((item) => item.symbol === stock.symbol ? { ...item, quantity: item.quantity + quantity, averagePrice: ((item.quantity * item.averagePrice) + total) / (item.quantity + quantity) } : item) : [...account.holdings, { symbol: stock.symbol, quantity, averagePrice: stock.price }];
        return { ...current, [selectedAccount.id]: { ...account, cash: account.cash - total, holdings } };
      });
      setTransactionMap((current) => ({ ...current, [selectedAccount.id]: [{ id: `paper-buy-${Date.now()}`, date: new Date().toISOString(), title: `BUY ${quantity} ${stock.symbol}`, type: 'investment', amount: total, status: 'Success' }, ...(current[selectedAccount.id] || [])] }));
      return { ok: true, message: `${quantity} ${stock.symbol} shares added to your demo portfolio.`, total };
    },
    sellStock: (stock, quantity) => {
      const holding = currentPaper.holdings.find((item) => item.symbol === stock.symbol);
      const total = stock.price * Math.floor(quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, message: 'Quantity must be a whole number above zero.', total: 0 };
      if (!holding || quantity > holding.quantity) return { ok: false, message: 'You cannot sell more shares than you own.', total };
      setPaperState((current) => {
        const account = current[selectedAccount.id];
        const holdings = account.holdings.flatMap((item) => item.symbol !== stock.symbol ? [item] : item.quantity === quantity ? [] : [{ ...item, quantity: item.quantity - quantity }]);
        return { ...current, [selectedAccount.id]: { ...account, cash: account.cash + total, holdings } };
      });
      setTransactionMap((current) => ({ ...current, [selectedAccount.id]: [{ id: `paper-sell-${Date.now()}`, date: new Date().toISOString(), title: `SELL ${quantity} ${stock.symbol}`, type: 'investment', amount: total, status: 'Success' }, ...(current[selectedAccount.id] || [])] }));
      return { ok: true, message: `${quantity} ${stock.symbol} shares sold from your demo portfolio.`, total };
    },
    toggleWatchlist: (symbol) => setPaperState((current) => { const account = current[selectedAccount.id]; const watchlist = account.watchlist.includes(symbol) ? account.watchlist.filter((item) => item !== symbol) : [...account.watchlist, symbol]; return { ...current, [selectedAccount.id]: { ...account, watchlist } }; }),
  }), [activeMeeting, connectionCode, currentPaper, meetingRooms, selectedAccount, selectedAccountId, transactions]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('useDemo must be used within DemoProvider');
  return context;
}

export function formatInr(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}
