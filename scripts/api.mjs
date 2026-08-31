import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';

const port = Number(process.env.PORT || process.env.API_PORT || 8000);
const host = process.env.HOST || '0.0.0.0';
const ollamaBaseUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.2';
const distRoot = resolve('dist');
const contentTypes = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(JSON.stringify(body));
}

function serveFrontend(pathname, res) {
  if (!existsSync(distRoot)) return false;
  const requested = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = resolve(distRoot, requested);
  if (filePath.startsWith(`${distRoot}`) && existsSync(filePath)) {
    res.writeHead(200, { 'Content-Type': contentTypes[extname(filePath)] || 'application/octet-stream' });
    res.end(readFileSync(filePath));
    return true;
  }
  const indexPath = resolve(distRoot, 'index.html');
  res.writeHead(200, { 'Content-Type': contentTypes['.html'] });
  res.end(readFileSync(indexPath));
  return true;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function ollamaAvailable() {
  try {
    const response = await fetch(`${ollamaBaseUrl}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (!response.ok) return false;
    const data = await response.json();
    const models = Array.isArray(data.models) ? data.models : [];
    return models.some((model) => {
      const name = String(model.name || '');
      return name === ollamaModel || name.startsWith(`${ollamaModel}:`);
    });
  } catch {
    return false;
  }
}

async function askOllama(kind, payload) {
  const prompt = [
    "You are FINSHIELD's local demo analyst.",
    "Analyze only the supplied JSON demo data.",
    "Do not fabricate live market data or guaranteed predictions.",
    "Use cautious phrases: illustrative scenario, potential impact, risk.",
    `Task: ${kind}`,
    `Question: ${payload.question || ''}`,
    `Demo data JSON: ${JSON.stringify(payload.context || {})}`,
  ].join('\n');
  try {
    const response = await fetch(`${ollamaBaseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: ollamaModel, prompt, stream: false }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return String(data.response || '').trim() || null;
  } catch {
    return null;
  }
}

function fallback(kind, payload) {
  const context = payload.context || {};
  const company = context.company?.company || 'the selected asset';
  const pair = context.pair || {};
  const bulletsByKind = {
    global: [
      `Based on available demo data, ${(context.marketRegions || []).length} regional market baskets are being compared.`,
      'India and currency-sensitive assets should be read as illustrative scenarios, not live quotes.',
      'Watch demo signals for dollar movement, oil, China manufacturing, and sector rotation.',
    ],
    company: [
      `${company} is evaluated using the supplied demo overview, exposure, positives, negatives, and breakout fields.`,
      'Potential impact depends on support/resistance, global exposure, and risk profile.',
      'This does not guarantee price movement or investment returns.',
    ],
    investment: [
      `If ${pair.base || 'USD'}/${pair.quote || 'INR'} moves from Rs ${pair.rate || 'n/a'} to Rs ${context.futureRate || 'n/a'}, the illustrative INR value changes accordingly.`,
      'Fees and conversion costs reduce the illustrative result.',
      'Treat this as scenario education, not a forecast.',
    ],
  };
  return {
    status: 'fallback',
    provider: 'deterministic-demo',
    model: null,
    summary: 'Local AI unavailable. Showing deterministic demo analysis from supplied FINSHIELD data.',
    bullets: bulletsByKind[kind] || ['Local AI unavailable; deterministic demo fallback used.'],
    disclaimer: 'Illustrative scenario based on available demo data. No live market data or guaranteed prediction is used.',
    used_fallback: true,
  };
}

function recommendOpportunities(payload) {
  const budget = Number.isFinite(Number(payload.budget)) ? Number(payload.budget) : 50000;
  const location = String(payload.location || 'your area');
  const skills = Array.isArray(payload.skills) ? payload.skills.filter(Boolean) : [];
  return {
    opportunities: [{
      title: `Demo neighborhood service in ${location}`,
      fit_score: skills.length ? 82 : 72,
      capital_required: `Up to Rs ${budget}`,
      difficulty: 'Moderate',
      why_it_fits: `Matches the supplied ${payload.goal || 'side income'} goal, budget, location, and skills.`,
      risks: ['Demand uncertainty', 'Execution risk'],
      next_steps: ['Validate demand locally', 'Start with a small pilot', 'Track cash flow'],
      is_demo_data: true,
      data_source: 'local api deterministic demo',
    }],
    is_demo_data: true,
    data_source: 'local api deterministic demo',
  };
}

function compareInvestments(payload) {
  const options = Array.isArray(payload.options) ? payload.options.filter(Boolean) : [];
  const capital = payload.capital_requirements || {};
  return {
    comparison: options.map((option) => ({
      name: String(option),
      capital_requirement: capital[String(option)] || 'Demo dependent',
      risk_category: 'Moderate',
      liquidity: 'Varies',
      time_horizon: 'Illustrative',
      potential_return_range: 'Not guaranteed',
      major_risks: ['Market risk', 'Liquidity risk'],
      suitability_factors: ['Goal fit', 'Risk tolerance'],
    })),
    disclaimer: 'Demo comparison only; no guaranteed return.',
  };
}

function analyzeMessage(payload) {
  const message = String(payload.message || '');
  const risky = /(otp|password|urgent|verify now|click (this )?link|account.*block)/i.test(message);
  return {
    risk_level: risky ? 'HIGH' : 'LOW',
    risk_score: risky ? 82 : 18,
    confidence: risky ? 86 : 78,
    signals: risky ? ['Credential, urgency, or account-threat language detected'] : ['No high-risk demo signal found'],
    explanation: risky
      ? 'This message contains wording commonly used to pressure people into sharing sensitive information.'
      : 'No urgent credential-sharing or suspicious-link language was detected in this local demo check.',
    recommended_action: risky ? 'Do not share OTPs, passwords, PINs, or card details. Verify through an official channel.' : 'Continue with normal caution.',
    is_demo_data: true,
    data_source: 'local API rule-based analysis',
  };
}

function analyzeUrl(payload) {
  const value = String(payload.url || '').trim();
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return {
      is_valid_url: false,
      risk_level: 'HIGH',
      risk_score: 90,
      confidence: 96,
      evidence: ['URL format is invalid'],
      explanation: 'The supplied value is not a valid HTTP or HTTPS URL.',
      is_demo_data: true,
      data_source: 'local API rule-based analysis',
    };
  }
  const risky = /(login|verify|bonus|free|secure-update|wallet)/i.test(`${parsed.hostname}${parsed.pathname}`);
  return {
    is_valid_url: ['http:', 'https:'].includes(parsed.protocol),
    risk_level: risky ? 'MEDIUM' : 'LOW',
    risk_score: risky ? 55 : 15,
    confidence: risky ? 76 : 72,
    evidence: risky ? ['Sensitive or promotional wording in the URL'] : ['Basic URL structure only; no high-risk demo signal found'],
    explanation: risky ? 'This URL uses wording that deserves additional verification.' : 'This local check found no high-risk wording. It does not prove a website is safe.',
    is_demo_data: true,
    data_source: 'local API rule-based analysis',
  };
}

async function ai(kind, payload) {
  const text = await askOllama(kind, payload);
  if (!text) return fallback(kind, payload);
  const bullets = text.split(/\r?\n/).map((line) => line.replace(/^[-*•\s]+/, '').trim()).filter(Boolean).slice(0, 6);
  return {
    status: 'ok',
    provider: 'ollama',
    model: ollamaModel,
    summary: bullets[0] || text.slice(0, 240),
    bullets: bullets.length ? bullets : [text],
    disclaimer: 'Illustrative scenario based on available demo data. No live market data or guaranteed prediction is used.',
    used_fallback: false,
  };
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host}`);
    if (req.method === 'OPTIONS') return json(res, 204, {});
    if (req.method === 'GET' && url.pathname === '/api/v1/health') {
      const available = await ollamaAvailable();
      return json(res, 200, {
        status: 'ok',
        environment: 'local-dev',
        ai_provider_mode: available ? 'ollama' : 'deterministic fallback',
        ollama_available: available,
        ollama_base_url: ollamaBaseUrl,
        ollama_model: ollamaModel,
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/v1/ai/global') return json(res, 200, await ai('global', await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/v1/ai/company') return json(res, 200, await ai('company', await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/v1/ai/investment') return json(res, 200, await ai('investment', await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/v1/opportunities/recommend') return json(res, 200, recommendOpportunities(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/v1/investments/compare') return json(res, 200, compareInvestments(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/v1/safety/message') return json(res, 200, analyzeMessage(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/v1/safety/url') return json(res, 200, analyzeUrl(await readBody(req)));
    if (req.method === 'GET' && url.pathname === '/api/v1/history') return json(res, 200, { items: [], count: 0 });
    if (req.method === 'GET' && !url.pathname.startsWith('/api/') && serveFrontend(url.pathname, res)) return;
    return json(res, 404, { error: { code: 'API_NOT_FOUND', message: 'The backend endpoint was not found.' } });
  } catch (error) {
    return json(res, 500, { error: { code: 'API_ERROR', message: error instanceof Error ? error.message : 'Unknown API error' } });
  }
});

server.listen(port, host, () => {
  console.log(`FINSHIELD server running on http://${host}:${port}`);
});
