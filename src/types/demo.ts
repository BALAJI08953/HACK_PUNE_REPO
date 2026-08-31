export type DemoAccountId = 'arjun' | 'priya' | 'rahul';
export type RiskPreference = 'Conservative' | 'Moderate' | 'Aggressive';

export interface Transaction {
  id: string;
  date: string;
  title: string;
  type: 'paid' | 'received' | 'bill' | 'investment' | 'request';
  amount: number;
  status: 'Success' | 'Pending';
  category?: 'Food' | 'Travel' | 'Shopping' | 'Bills' | 'Education' | 'Entertainment' | 'Other';
}

export interface DemoContact {
  id: string;
  name: string;
  upiId: string;
  mobileId: string;
  accountNumber: string;
  ifsc: string;
}

export interface GestureMapping {
  id: string;
  label: string;
  gesture: string;
  recipient: string;
  amount: 1000 | 2000 | 3000 | 4000 | 5000;
}

export interface DemoQrTarget {
  id: string;
  accountId?: DemoAccountId;
  name: string;
  identity: string;
  kind: 'person' | 'merchant';
  defaultAmount: number;
  note: string;
}

export interface Holding {
  name: string;
  type: string;
  value: number;
  allocation: number;
  movement: number;
}

export interface InsurancePlan {
  label: string;
  status: string;
  recommendation: string;
}

export interface DemoAccount {
  id: DemoAccountId;
  name: string;
  age: number;
  employment: string;
  income: number;
  savings: number;
  investments: number;
  insurance: string;
  risk: RiskPreference;
  goals: string[];
  location: string;
  country: string;
  balance: number;
  spending: number;
  financialHealth: number;
  alerts: string[];
  transactions: Transaction[];
  holdings: Holding[];
  insurancePlans: InsurancePlan[];
  retirementTargetAge: number;
  pin: string;
  gestureMappings: GestureMapping[];
}

export interface MarketRegion {
  region: string;
  index: string;
  movement: number;
  sentiment: 'Positive' | 'Neutral' | 'Cautious';
  sectors: string[];
}

export interface CurrencyPair {
  base: string;
  quote: string;
  rate: number;
  movement: number;
  trend: string;
  explanation: string;
  momentum: number;
  volatility: number;
  rates: number;
  inflation: number;
  eventExposure: number;
  sentiment: number;
}

export interface WorldProfile {
  country: string;
  region: string;
  currency: string;
  market: string;
  exposure: string;
  demoImpact: string;
}

export interface GlobalEvent {
  id: string;
  title: string;
  region: string;
  whatHappened: string;
  why: string;
  moved: string;
  affected: string;
  countryImpact: Record<string, string>;
  userImpact: Record<DemoAccountId, string>;
  watch: string[];
}

export interface OpportunityDeal {
  id: string;
  title: string;
  sector: string;
  location: string;
  fundingRequired: number;
  stake: string;
  timeline: string;
  risk: RiskPreference;
  description: string;
  useOfFunds: string;
  owner: string;
  region: 'North' | 'South' | 'East' | 'West';
  metrics: string;
}

export interface MarketSignal {
  date: string;
  asset: string;
  price: string;
  movement: string;
  signal: 'Potential Buy' | 'Potential Sell' | 'Watch' | 'Avoid';
  entry: string;
  exit: string;
  risk: 'Low' | 'Moderate' | 'High';
  confidence: number;
}

export interface FundedBusiness {
  id: string;
  business: string;
  region: 'North' | 'South' | 'East' | 'West';
  funding: number;
  investor: string;
  fundingDate: string;
  businessStatus: 'ACTIVE' | 'LOW ACTIVITY' | 'REVIEW REQUIRED';
  verificationStatus: 'VERIFIED' | 'PENDING' | 'REVIEW REQUIRED' | 'FLAGGED';
  lastVerification: string;
  transactionActivity: string;
  reportedRevenue: number;
  growthRate: number;
  promiseStatus: 'ON TRACK' | 'PARTIALLY FULFILLED' | 'OVERDUE' | 'COMPLETED' | 'UNDER REVIEW';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  activityScore: number;
  promisedObligation: string;
  dueDate: string;
  amountFulfilled: number;
  outstandingAmount: number;
  evidence: string[];
  timeline: string[];
}

export interface MeetingRoom {
  code: string;
  scheduledFor: string;
  host: string;
  participants: string[];
  status: 'Scheduled' | 'Open' | 'Live' | 'Ended';
}

export interface MockStock {
  symbol: string;
  company: string;
  price: number;
  dayChange: number;
  market: string;
  sector: string;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume: string;
  trend: 'Positive' | 'Neutral' | 'Cautious';
  globalFactors: readonly string[];
}

export interface PaperHolding {
  symbol: string;
  quantity: number;
  averagePrice: number;
}
