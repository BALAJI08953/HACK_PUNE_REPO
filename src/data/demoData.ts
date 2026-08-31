import type { CurrencyPair, DemoAccount, DemoContact, DemoQrTarget, FundedBusiness, GlobalEvent, MarketRegion, MarketSignal, OpportunityDeal } from '../types/demo';

export const demoAccounts: DemoAccount[] = [
  {
    id: 'arjun', name: 'Arjun Mehta', age: 21, employment: 'Student', income: 25000, savings: 40000, investments: 10000,
    insurance: 'None', risk: 'Moderate', goals: ['Savings', 'Beginner investing'], location: 'Pune', country: 'India', balance: 32400,
    spending: 11800, financialHealth: 68, retirementTargetAge: 60, pin: '2101',
    alerts: ['Start an emergency fund before adding high-risk investments.', 'No active insurance is linked to this demo profile.'],
    transactions: [
      { id: 't-a1', date: '2026-08-25', title: 'Campus Cafe', type: 'paid', amount: 180, status: 'Success', category: 'Food' },
      { id: 't-a2', date: '2026-08-24', title: 'Part-time stipend', type: 'received', amount: 8500, status: 'Success', category: 'Other' },
      { id: 't-a3', date: '2026-08-22', title: 'SIP starter fund', type: 'investment', amount: 1000, status: 'Success', category: 'Other' },
    ],
    holdings: [
      { name: 'Nifty 50 Index Fund', type: 'Mutual fund', value: 6500, allocation: 65, movement: 1.2 },
      { name: 'Digital Gold', type: 'Commodity', value: 3500, allocation: 35, movement: -0.4 },
    ],
    insurancePlans: [
      { label: 'Health protection', status: 'Missing', recommendation: 'Review a basic health cover before increasing market exposure.' },
      { label: 'Bike insurance', status: 'Not linked', recommendation: 'Add vehicle details only if applicable.' },
    ],
    gestureMappings: [
      { id: 'a-g1', label: 'Thumb sweep', gesture: 'Thumb sweep right', recipient: 'Mom', amount: 2000 },
      { id: 'a-g2', label: 'Two tap', gesture: 'Two-finger tap', recipient: 'Campus Cafe', amount: 1000 },
      { id: 'a-g3', label: 'Palm open', gesture: 'Open palm hold', recipient: 'Electricity', amount: 4000 },
    ],
  },
  {
    id: 'priya', name: 'Priya Sharma', age: 34, employment: 'Salaried', income: 120000, savings: 650000, investments: 240000,
    insurance: 'Car + health', risk: 'Moderate', goals: ['Investment', 'Insurance', 'Wealth planning'], location: 'Bengaluru', country: 'India', balance: 184000,
    spending: 62000, financialHealth: 82, retirementTargetAge: 58, pin: '3402',
    alerts: ['Health and car insurance are active; review term protection gap.', 'Portfolio is moderately diversified for this demo profile.'],
    transactions: [
      { id: 't-p1', date: '2026-08-26', title: 'Rent transfer', type: 'paid', amount: 35000, status: 'Success', category: 'Bills' },
      { id: 't-p2', date: '2026-08-25', title: 'Salary credit', type: 'received', amount: 120000, status: 'Success', category: 'Other' },
      { id: 't-p3', date: '2026-08-20', title: 'Equity fund SIP', type: 'investment', amount: 15000, status: 'Success', category: 'Other' },
    ],
    holdings: [
      { name: 'Large Cap Equity Fund', type: 'Mutual fund', value: 120000, allocation: 50, movement: 1.8 },
      { name: 'Short Duration Debt Fund', type: 'Debt', value: 72000, allocation: 30, movement: 0.3 },
      { name: 'Gold ETF', type: 'Commodity', value: 48000, allocation: 20, movement: -0.2 },
    ],
    insurancePlans: [
      { label: 'Health insurance', status: 'Active', recommendation: 'Check family coverage and room-rent limits.' },
      { label: 'Car insurance', status: 'Active', recommendation: 'Review add-ons at renewal.' },
      { label: 'Life protection', status: 'Gap possible', recommendation: 'Consider term protection aligned to dependents and liabilities.' },
    ],
    gestureMappings: [
      { id: 'p-g1', label: 'Circle', gesture: 'Clockwise circle', recipient: 'Dad', amount: 3000 },
      { id: 'p-g2', label: 'Palm open', gesture: 'Open palm hold', recipient: 'Rent', amount: 5000 },
      { id: 'p-g3', label: 'Two tap', gesture: 'Two-finger tap', recipient: 'City Pharmacy', amount: 1000 },
    ],
  },
  {
    id: 'rahul', name: 'Rahul Verma', age: 49, employment: 'Business owner', income: 250000, savings: 1800000, investments: 800000,
    insurance: 'Life + vehicle', risk: 'Conservative', goals: ['Business opportunities', 'Retirement'], location: 'Ahmedabad', country: 'India', balance: 540000,
    spending: 138000, financialHealth: 78, retirementTargetAge: 62, pin: '4903',
    alerts: ['Conservative profile: review liquidity before funding new deals.', 'Retirement planning needs inflation and business-cycle buffers.'],
    transactions: [
      { id: 't-r1', date: '2026-08-26', title: 'Vendor payment', type: 'paid', amount: 82000, status: 'Success', category: 'Other' },
      { id: 't-r2', date: '2026-08-23', title: 'Client receipt', type: 'received', amount: 310000, status: 'Success', category: 'Other' },
      { id: 't-r3', date: '2026-08-18', title: 'Debt fund allocation', type: 'investment', amount: 50000, status: 'Success', category: 'Other' },
    ],
    holdings: [
      { name: 'Corporate Bond Fund', type: 'Debt', value: 360000, allocation: 45, movement: 0.4 },
      { name: 'Balanced Advantage Fund', type: 'Hybrid', value: 280000, allocation: 35, movement: 0.9 },
      { name: 'Gold ETF', type: 'Commodity', value: 160000, allocation: 20, movement: -0.2 },
    ],
    insurancePlans: [
      { label: 'Life insurance', status: 'Active', recommendation: 'Review nominee and business-liability alignment.' },
      { label: 'Vehicle insurance', status: 'Active', recommendation: 'Check commercial usage coverage.' },
      { label: 'Health protection', status: 'Review', recommendation: 'Check coverage adequacy for age and family needs.' },
    ],
    gestureMappings: [
      { id: 'r-g1', label: 'Thumb sweep', gesture: 'Thumb sweep right', recipient: 'Vendor Helper', amount: 5000 },
      { id: 'r-g2', label: 'Circle', gesture: 'Clockwise circle', recipient: 'Electricity', amount: 4000 },
      { id: 'r-g3', label: 'Two tap', gesture: 'Two-finger tap', recipient: 'Dad', amount: 3000 },
    ],
  },
];

export const demoContacts: DemoContact[] = [
  { id: 'mom', name: 'Mom', upiId: 'mom@finshield.demo', mobileId: '+91 90000 11111', accountNumber: '000123450001', ifsc: 'FINS0002101' },
  { id: 'dad', name: 'Dad', upiId: 'dad@finshield.demo', mobileId: '+91 90000 22222', accountNumber: '000123450002', ifsc: 'FINS0003402' },
  { id: 'merchant', name: 'Demo Merchant', upiId: 'merchant@finshield.demo', mobileId: '+91 90000 33333', accountNumber: '000123450003', ifsc: 'FINS0004903' },
  { id: 'cafe', name: 'Campus Cafe', upiId: 'cafe@finshield.demo', mobileId: '+91 90000 44444', accountNumber: '000123450004', ifsc: 'FINS0005173' },
  { id: 'pharmacy', name: 'City Pharmacy', upiId: 'pharmacy@finshield.demo', mobileId: '+91 90000 55555', accountNumber: '000123450005', ifsc: 'FINS0008440' },
];

export const marketRegions: MarketRegion[] = [
  { region: 'India', index: 'NIFTY demo basket', movement: 0.8, sentiment: 'Positive', sectors: ['Banks', 'IT', 'Autos'] },
  { region: 'USA', index: 'S&P demo basket', movement: -0.3, sentiment: 'Neutral', sectors: ['Technology', 'Healthcare', 'Energy'] },
  { region: 'China', index: 'Shanghai demo basket', movement: -0.9, sentiment: 'Cautious', sectors: ['Manufacturing', 'EV supply chain'] },
  { region: 'Europe', index: 'Euro Stoxx demo basket', movement: 0.2, sentiment: 'Neutral', sectors: ['Industrials', 'Luxury', 'Energy'] },
  { region: 'UK', index: 'FTSE demo basket', movement: 0.1, sentiment: 'Neutral', sectors: ['Financials', 'Commodities'] },
  { region: 'Japan', index: 'Nikkei demo basket', movement: 0.6, sentiment: 'Positive', sectors: ['Exporters', 'Robotics'] },
  { region: 'Other major regions', index: 'Emerging markets demo basket', movement: -0.1, sentiment: 'Cautious', sectors: ['Commodities', 'Consumer'] },
];

export const marketSignals: MarketSignal[] = [
  { date: '2026-08-29', asset: 'NIFTY demo basket', price: '24,850', movement: '+0.8%', signal: 'Watch', entry: 'Potential entry only above strength confirmation.', exit: 'Exit scenario if momentum fades below support.', risk: 'Moderate', confidence: 68 },
  { date: '2026-08-29', asset: 'Banking sector basket', price: '52,100', movement: '+1.1%', signal: 'Potential Buy', entry: 'Potential staggered entry after volume confirmation.', exit: 'Protect capital if credit-risk signals worsen.', risk: 'Moderate', confidence: 64 },
  { date: '2026-08-29', asset: 'Small-cap demo basket', price: '18,420', movement: '-0.6%', signal: 'Avoid', entry: 'Avoid fresh exposure until volatility cools.', exit: 'Reduce if position exceeds risk limit.', risk: 'High', confidence: 72 },
  { date: '2026-08-29', asset: 'Gold ETF demo', price: '6,880', movement: '-0.2%', signal: 'Watch', entry: 'Potential hedge only within allocation limits.', exit: 'Trim if currency and rate signals reverse.', risk: 'Low', confidence: 58 },
];

export const currencyPairs: CurrencyPair[] = [
  { base: 'USD', quote: 'INR', rate: 83.7, movement: 0.24, trend: 'Slight INR weakness', explanation: 'Demo movement reflects global dollar demand and oil import sensitivity.', momentum: 72, volatility: 48, rates: 76, inflation: 58, eventExposure: 67, sentiment: 64 },
  { base: 'EUR', quote: 'INR', rate: 91.2, movement: -0.12, trend: 'Stable', explanation: 'Demo movement reflects mixed European growth signals.', momentum: 51, volatility: 42, rates: 53, inflation: 49, eventExposure: 44, sentiment: 50 },
  { base: 'JPY', quote: 'INR', rate: 0.57, movement: 0.18, trend: 'Yen firming', explanation: 'Demo movement reflects rate expectations and safe-haven demand.', momentum: 63, volatility: 70, rates: 45, inflation: 38, eventExposure: 61, sentiment: 56 },
  { base: 'GBP', quote: 'INR', rate: 106.5, movement: 0.08, trend: 'Range-bound', explanation: 'Demo movement reflects UK inflation and risk appetite.', momentum: 55, volatility: 58, rates: 57, inflation: 62, eventExposure: 46, sentiment: 52 },
  { base: 'AUD', quote: 'INR', rate: 55.4, movement: -0.21, trend: 'Commodity-linked softness', explanation: 'Demo movement reflects commodity demand expectations.', momentum: 42, volatility: 66, rates: 48, inflation: 52, eventExposure: 71, sentiment: 43 },
  { base: 'AED', quote: 'INR', rate: 22.8, movement: 0.03, trend: 'Stable peg effect', explanation: 'Demo movement follows USD-linked currency behavior.', momentum: 57, volatility: 18, rates: 70, inflation: 45, eventExposure: 35, sentiment: 60 },
];

export const demoQrTargets: DemoQrTarget[] = [
  { id: 'qr-arjun', accountId: 'arjun', name: 'Arjun Mehta', identity: 'finshield.arjun@demo', kind: 'person', defaultAmount: 2000, note: 'Friend transfer' },
  { id: 'qr-priya', accountId: 'priya', name: 'Priya Sharma', identity: 'finshield.priya@demo', kind: 'person', defaultAmount: 2000, note: 'Shared expense' },
  { id: 'qr-rahul', accountId: 'rahul', name: 'Rahul Verma', identity: 'finshield.rahul@demo', kind: 'person', defaultAmount: 5000, note: 'Business demo transfer' },
  { id: 'qr-merchant', name: 'Demo Merchant', identity: 'finshield.merchant@demo', kind: 'merchant', defaultAmount: 750, note: 'Store payment' },
];

export const worldProfiles = [
  { country: 'India', region: 'South Asia', currency: 'INR', market: 'NIFTY demo basket', exposure: 'Oil imports, foreign flows, technology exports, domestic consumption.', demoImpact: 'Currency pressure can raise import costs while domestic demand can cushion broad-market impact.' },
  { country: 'United States', region: 'North America', currency: 'USD', market: 'S&P demo basket', exposure: 'Interest rates, technology earnings, credit conditions, dollar liquidity.', demoImpact: 'Higher yields can support USD while weighing on rate-sensitive equities and global capital flows.' },
  { country: 'China', region: 'East Asia', currency: 'CNY', market: 'Shanghai demo basket', exposure: 'Manufacturing, exports, property activity, EV supply chain.', demoImpact: 'Factory weakness can affect commodities, shipping, and Asian supplier sentiment.' },
  { country: 'Japan', region: 'East Asia', currency: 'JPY', market: 'Nikkei demo basket', exposure: 'Exporters, robotics, imported energy, currency volatility.', demoImpact: 'Yen changes can shift exporter margins and imported inflation.' },
  { country: 'Germany', region: 'Europe', currency: 'EUR', market: 'DAX demo basket', exposure: 'Industrial exports, energy costs, EU demand, autos.', demoImpact: 'Energy and trade shocks can move industrial margins and broader European sentiment.' },
  { country: 'United Kingdom', region: 'Europe', currency: 'GBP', market: 'FTSE demo basket', exposure: 'Financial services, inflation, commodities, consumer credit.', demoImpact: 'Inflation and currency swings can affect household budgets and financial-sector risk appetite.' },
  { country: 'United Arab Emirates', region: 'Middle East', currency: 'AED', market: 'Gulf demo basket', exposure: 'Oil revenue, USD peg, real estate, logistics.', demoImpact: 'Oil and dollar conditions can affect liquidity, remittances, and regional investment appetite.' },
  { country: 'Australia', region: 'Oceania', currency: 'AUD', market: 'ASX demo basket', exposure: 'Commodities, China demand, banks, household debt.', demoImpact: 'Commodity demand changes can move AUD and resource-heavy equity sectors.' },
];

export const globalEvents: GlobalEvent[] = [
  {
    id: 'us-rates', title: 'US interest-rate change', region: 'USA', whatHappened: 'The demo scenario shows US rates staying higher for longer.',
    why: 'Inflation signals can make central banks keep money conditions tighter.', moved: 'Dollar demand and global bond yields moved in this scenario.',
    affected: 'Borrowers, exporters, emerging markets, and globally priced assets may be affected.',
    countryImpact: { India: 'Potential pressure on INR and foreign capital flows; exporters may see mixed effects.', Japan: 'Potential yen volatility and export-price changes.', Europe: 'Potential pressure on funding costs and risk sentiment.' },
    userImpact: { arjun: 'Beginner investments may feel more volatile; keep emergency savings first.', priya: 'SIPs can continue, but review debt-equity balance.', rahul: 'Check borrowing costs and keep liquidity before new opportunity investments.' },
    watch: ['Central bank language', 'Bond yields', 'Currency movement', 'Foreign investor flows'],
  },
  {
    id: 'oil', title: 'Oil price movement', region: 'Global commodities', whatHappened: 'Demo oil prices rose after supply concerns.',
    why: 'Lower supply or shipping disruption can raise energy costs.', moved: 'Energy prices, importing-country currencies, and transport-sensitive sectors moved.',
    affected: 'Consumers, logistics-heavy businesses, airlines, and oil-importing economies may be affected.',
    countryImpact: { India: 'Potential inflation pressure because India imports significant energy.', Japan: 'Potential import-cost pressure for energy-intensive sectors.', Europe: 'Potential utility and industrial cost sensitivity.' },
    userImpact: { arjun: 'Transport and food spending may rise; keep budget buffers.', priya: 'Household fuel and travel costs may affect monthly planning.', rahul: 'Business logistics costs may rise; review pricing and working capital.' },
    watch: ['Crude prices', 'Fuel inflation', 'Transport costs', 'Government duties'],
  },
  {
    id: 'china-manufacturing', title: 'China manufacturing change', region: 'China', whatHappened: 'Demo factory activity slowed in export-heavy sectors.',
    why: 'Lower global demand can reduce manufacturing orders.', moved: 'Industrial metals, shipping expectations, and Asian market sentiment moved.',
    affected: 'Exporters, importers, commodity producers, and supply-chain businesses may be affected.',
    countryImpact: { India: 'Potential opportunity for local manufacturing, with commodity-price sensitivity.', Japan: 'Potential supply-chain and exporter impact.', Europe: 'Potential demand concern for luxury and machinery exporters.' },
    userImpact: { arjun: 'Learning tech/manufacturing skills may stay useful as supply chains shift.', priya: 'Diversified funds may cushion region-specific movement.', rahul: 'Could review local supplier opportunities and inventory risk.' },
    watch: ['PMI data', 'Metal prices', 'Shipping costs', 'Export orders'],
  },
];

export const opportunities: OpportunityDeal[] = [
  { id: 'opp-1', title: 'Cloud kitchen lunch subscription', sector: 'Food', location: 'Pune', fundingRequired: 280000, stake: '8% demo revenue share', timeline: '6-12 months', risk: 'Moderate', description: 'Neighborhood lunch subscription model for offices and students.', useOfFunds: 'Kitchen equipment, packaging, first-month ingredients.', owner: 'Asha Foods', region: 'West', metrics: '120 daily orders, 18% reported repeat customers' },
  { id: 'opp-2', title: 'EV two-wheeler service kiosk', sector: 'Mobility', location: 'Ahmedabad', fundingRequired: 450000, stake: '10% demo partnership share', timeline: '12-18 months', risk: 'Conservative', description: 'Small service kiosk for routine EV two-wheeler checks.', useOfFunds: 'Tools, lease deposit, technician training.', owner: 'Verma Mobility Kiosk', region: 'West', metrics: '46 monthly service jobs, 11 fleet clients' },
  { id: 'opp-3', title: 'Coding workshop micro-academy', sector: 'Education', location: 'Bengaluru', fundingRequired: 180000, stake: '7% demo revenue share', timeline: '4-8 months', risk: 'Moderate', description: 'Weekend coding and AI basics workshops for beginners.', useOfFunds: 'Venue, instructor setup, marketing, learning material.', owner: 'ByteStart Academy', region: 'South', metrics: '84 enrolled learners, 71% completion' },
];

export const fundedBusinesses: FundedBusiness[] = [
  { id: 'biz-1', business: 'Asha Foods', region: 'West', funding: 280000, investor: 'Priya Sharma', fundingDate: '2026-07-12', businessStatus: 'ACTIVE', verificationStatus: 'VERIFIED', lastVerification: '2026-08-22', transactionActivity: 'High UPI and card demo activity', reportedRevenue: 186000, growthRate: 14, promiseStatus: 'ON TRACK', riskLevel: 'LOW', activityScore: 82, promisedObligation: '8% demo revenue share update', dueDate: '2026-09-15', amountFulfilled: 22000, outstandingAmount: 18000, evidence: ['Document verification', 'Reported transaction activity', 'Payment activity', 'Admin review'], timeline: ['Investment received', 'Kitchen equipment purchased', 'Revenue update submitted', 'Verification completed', 'Promise status reviewed'] },
  { id: 'biz-2', business: 'Verma Mobility Kiosk', region: 'West', funding: 450000, investor: 'Rahul Verma', fundingDate: '2026-06-30', businessStatus: 'LOW ACTIVITY', verificationStatus: 'REVIEW REQUIRED', lastVerification: '2026-07-29', transactionActivity: 'Sudden inactivity after strong July', reportedRevenue: 92000, growthRate: -6, promiseStatus: 'PARTIALLY FULFILLED', riskLevel: 'MEDIUM', activityScore: 58, promisedObligation: '10% demo partnership share report', dueDate: '2026-08-31', amountFulfilled: 15000, outstandingAmount: 30000, evidence: ['Verification recency', 'Payment activity drop', 'Admin review pending'], timeline: ['Investment received', 'Tools purchased', 'Customer activity dipped', 'Review requested', 'Promise partially fulfilled'] },
  { id: 'biz-3', business: 'ByteStart Academy', region: 'South', funding: 180000, investor: 'Arjun Mehta', fundingDate: '2026-08-02', businessStatus: 'ACTIVE', verificationStatus: 'PENDING', lastVerification: '2026-08-10', transactionActivity: 'Moderate enrollment payment activity', reportedRevenue: 76000, growthRate: 22, promiseStatus: 'UNDER REVIEW', riskLevel: 'LOW', activityScore: 74, promisedObligation: '7% demo revenue share milestone', dueDate: '2026-09-05', amountFulfilled: 0, outstandingAmount: 12600, evidence: ['Reported revenue', 'Customer activity', 'Document verification pending'], timeline: ['Investment received', 'First workshop completed', 'Growth update submitted', 'Verification pending', 'Milestone under review'] },
  { id: 'biz-4', business: 'Eastern Solar Repairs', region: 'East', funding: 320000, investor: 'Priya Sharma', fundingDate: '2026-05-21', businessStatus: 'REVIEW REQUIRED', verificationStatus: 'FLAGGED', lastVerification: '2026-06-19', transactionActivity: 'Large unexplained changes', reportedRevenue: 41000, growthRate: -18, promiseStatus: 'OVERDUE', riskLevel: 'HIGH', activityScore: 39, promisedObligation: 'Monthly equipment-utilization report', dueDate: '2026-08-10', amountFulfilled: 5000, outstandingAmount: 27000, evidence: ['User reports', 'Verification expired', 'Missed obligation', 'Transaction anomaly'], timeline: ['Investment received', 'Revenue drop reported', 'Complaint logged', 'Verification expired', 'Risk flag raised'] },
];

export const companyAssets = [
  {
    query: 'tata',
    company: 'Tata Consultancy Services',
    price: 'Rs 4,120',
    movement: '+0.7%',
    sector: 'Information Technology',
    performance: 'Stable large-cap IT demo performance with global client exposure.',
    subsidiaries: ['Tata Digital', 'Tata Communications exposure', 'Tata Elxsi ecosystem'],
    related: ['Tata Motors', 'Tata Steel', 'Tata Power', 'Titan'],
    exposure: 'US technology spending, Europe enterprise budgets, INR/USD movement, global outsourcing demand.',
    events: ['US rate scenario affects tech valuation appetite', 'Currency movement can affect export margins', 'Global enterprise spending remains the key watch item'],
    positives: ['Strong demo balance-sheet profile', 'Currency sensitivity may support exporter revenue scenario', 'Recurring enterprise demand'],
    negatives: ['High valuation risk', 'Slow discretionary technology spending', 'Global recession sensitivity'],
    breakout: { momentum: 66, trend: 'Watch upward momentum', support: 'Rs 3,960', resistance: 'Rs 4,240', risk: 'Moderate', confidence: 64 },
  },
  {
    query: 'gold',
    company: 'Gold ETF demo basket',
    price: 'Rs 6,880',
    movement: '-0.2%',
    sector: 'Commodity',
    performance: 'Range-bound hedge scenario.',
    subsidiaries: ['Sovereign gold bonds concept', 'Gold ETF concept'],
    related: ['Jewellery demand', 'USD/INR', 'Central bank demand'],
    exposure: 'Global rates, China demand, central bank buying, INR movement.',
    events: ['China increases gold exposure scenario', 'Dollar movement changes landed gold price in India'],
    positives: ['Portfolio hedge', 'Currency protection scenario'],
    negatives: ['No cash flow', 'Volatility around rates'],
    breakout: { momentum: 58, trend: 'Watch', support: 'Rs 6,720', resistance: 'Rs 7,020', risk: 'Low', confidence: 59 },
  },
];

export const mockStocks = [
  { symbol: 'TCS', company: 'Tata Consultancy Services', price: 4120, dayChange: 0.7, market: 'NSE', sector: 'Information Technology', open: 4092, high: 4168, low: 4076, previousClose: 4091, volume: '2.8M', trend: 'Positive', globalFactors: ['Global technology demand', 'USD/INR exporter sensitivity'] },
  { symbol: 'RELIANCE', company: 'Reliance Industries', price: 2984, dayChange: -0.35, market: 'NSE', sector: 'Energy & Retail', open: 2998, high: 3018, low: 2962, previousClose: 2994, volume: '4.1M', trend: 'Neutral', globalFactors: ['Oil prices', 'Domestic consumption'] },
  { symbol: 'INFY', company: 'Infosys', price: 1896, dayChange: 1.12, market: 'NSE', sector: 'Information Technology', open: 1872, high: 1910, low: 1862, previousClose: 1875, volume: '3.3M', trend: 'Positive', globalFactors: ['Enterprise technology budgets', 'US dollar movement'] },
  { symbol: 'HDFCBANK', company: 'HDFC Bank', price: 1762, dayChange: -0.18, market: 'NSE', sector: 'Banking', open: 1770, high: 1784, low: 1750, previousClose: 1765, volume: '5.6M', trend: 'Neutral', globalFactors: ['Interest-rate scenario', 'Credit growth'] },
  { symbol: 'ICICIBANK', company: 'ICICI Bank', price: 1328, dayChange: 0.84, market: 'NSE', sector: 'Banking', open: 1312, high: 1340, low: 1308, previousClose: 1317, volume: '3.9M', trend: 'Positive', globalFactors: ['Domestic liquidity', 'Banking sector momentum'] },
  { symbol: 'SBIN', company: 'State Bank of India', price: 842, dayChange: 0.46, market: 'NSE', sector: 'Banking', open: 838, high: 851, low: 829, previousClose: 838, volume: '7.2M', trend: 'Positive', globalFactors: ['Credit cycle', 'Government spending'] },
  { symbol: 'ADANIENT', company: 'Adani Enterprises', price: 2410, dayChange: -1.28, market: 'NSE', sector: 'Infrastructure', open: 2448, high: 2460, low: 2382, previousClose: 2441, volume: '2.1M', trend: 'Cautious', globalFactors: ['Funding costs', 'Infrastructure cycle'] },
  { symbol: 'ITC', company: 'ITC', price: 468, dayChange: 0.22, market: 'NSE', sector: 'FMCG', open: 466, high: 472, low: 463, previousClose: 467, volume: '6.4M', trend: 'Neutral', globalFactors: ['Consumer demand', 'Input costs'] },
] as const;

export const globalMarketQuestions: Record<string, string> = {
  'What is the current news?': 'Demo global markets are mixed: oil and dollar movement remain key signals, while India and Japan show positive synthetic momentum.',
  'Why is gold moving?': 'Gold can move when central-bank demand, China exposure, USD strength, or global risk appetite changes. This is a scenario, not live news.',
  'Which sector is showing momentum?': 'Banking and selected infrastructure baskets show the strongest demo momentum; small caps remain high risk.',
  'What is happening in China?': 'The China scenario shows manufacturing softness and possible gold exposure changes affecting commodities and Asian sentiment.',
  'How could this affect India?': 'Potential India effects include INR pressure, import-cost changes, exporter margin shifts, and commodity-linked price movement.',
  'What should I watch?': 'Watch currency movement, oil, gold demand, sector rotation, foreign flows, and whether price breaks support or resistance.',
};

export const insuranceCatalog = {
  CAR: ['DriveSure Plus', 'Motor Guard Max', 'CityDrive Shield', 'Value Car Protect', 'ZeroDep Demo', 'Smart Garage Plan', 'Roadside Secure', 'Compact Cover', 'Premium Auto Care', 'Budget Motor Shield'],
  BIKE: ['Bike Basic', 'TwoWheeler Plus', 'Ride Safe', 'ZeroDep Bike', 'Commuter Shield', 'Scooter Secure', 'Road Assist Bike', 'Value Ride', 'Urban Rider', 'Long Ride Cover'],
  HEALTH: ['Health Starter', 'Family Care', 'Hospital Plus', 'Critical Shield', 'TopUp Health', 'Young Saver Health', 'Senior Review', 'Metro Health', 'Value Mediclaim', 'Protection Plus'],
  LIFE: ['Term Core', 'Family Term', 'Income Protect', 'Loan Shield', 'Business Owner Term', 'Long Horizon Life', 'Value Term', 'Secure Life', 'Life Plus', 'Dependents Shield'],
  RETIREMENT: ['Retire Starter', 'Pension Builder', 'Balanced Retirement', 'Conservative Corpus', 'Income Later', 'Medical Reserve', 'Senior Security', 'Goal Pension', 'Retire Plus', 'Inflation Guard'],
  TRAVEL: ['Trip Basic', 'Travel Plus', 'Student Travel', 'Family Trip', 'Medical Travel', 'Baggage Care', 'Delay Shield', 'International Demo', 'Weekend Trip', 'Annual Travel'],
  'OTHER PROTECTION': ['Device Cover', 'Home Contents', 'Cyber Care', 'Income Assist', 'Emergency Fund Cover', 'Wallet Protect', 'Accident Shield', 'Rental Protect', 'Bill Guard', 'Small Business Cover'],
};

export const assistantAnswers: Record<string, string> = {
  'How is my money doing?': 'Your demo financial health is stable. The next best step is to protect essentials first, then invest according to risk and time horizon.',
  'What is happening in the world markets?': 'Demo markets are mixed: India and Japan are positive, China is cautious, and global commodities are sensitive to oil and dollar movement.',
  'How does the dollar affect India?': 'A stronger dollar can pressure INR, raise import costs like oil, and affect foreign investment flows. The impact is possible, not guaranteed.',
  'Explain this investment.': 'An investment should be judged by risk, liquidity, time horizon, costs, and whether it matches your goal. Returns are never guaranteed.',
  'How much did I spend?': 'Check your Home spending card and transactions. The number changes with your selected demo account and simulated payments.',
  'What insurance should I review?': 'Review health cover first, then vehicle or life protection depending on age, dependents, and liabilities.',
  'Where should I look for opportunities over the next 15 minutes?': 'Prototype signal: watch liquid large-cap and banking baskets only if momentum confirms. Avoid chasing high-volatility moves.',
};
