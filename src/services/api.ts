export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ApiErrorShape {
  error?: {
    code?: string;
    message?: string;
  };
  detail?: unknown;
}

export interface HealthResponse {
  status: string;
  environment?: string;
  ai_provider_mode?: string;
  ollama_available?: boolean;
  ollama_base_url?: string;
  ollama_model?: string;
}

export interface MessageAnalysisRequest {
  message: string;
}

export interface MessageAnalysisResponse {
  risk_level: RiskLevel;
  risk_score: number;
  confidence: number;
  signals: string[];
  explanation: string;
  recommended_action: string;
  is_demo_data?: boolean;
  data_source?: string;
}

export interface UrlAnalysisRequest {
  url: string;
}

export interface UrlAnalysisResponse {
  is_valid_url: boolean;
  risk_level: RiskLevel;
  risk_score: number;
  confidence: number;
  evidence: string[];
  explanation: string;
  is_demo_data?: boolean;
  data_source?: string;
}

export interface OpportunityRequest {
  budget: number;
  location: string;
  skills: string[];
  time_available_hours: number;
  goal: string;
}

export interface Opportunity {
  title: string;
  fit_score: number;
  capital_required: string;
  difficulty: string;
  why_it_fits: string;
  risks: string[];
  next_steps: string[];
  is_demo_data?: boolean;
  data_source?: string;
}

export interface OpportunityResponse {
  opportunities: Opportunity[];
  is_demo_data?: boolean;
  data_source?: string;
}

export interface CompareRequest {
  options: string[];
  capital_requirements?: Record<string, string>;
}

export interface ComparisonItem {
  name: string;
  capital_requirement: string;
  risk_category: string;
  liquidity: string;
  time_horizon: string;
  potential_return_range: string;
  major_risks: string[];
  suitability_factors: string[];
}

export interface CompareResponse {
  comparison: ComparisonItem[];
  disclaimer: string;
}

export interface HistoryItem {
  id: number;
  analysis_type: string;
  timestamp: string;
  risk_level?: RiskLevel | null;
  risk_score?: number | null;
  summary: string;
  is_demo_data?: boolean;
  data_source?: string;
}

export interface HistoryResponse {
  items: HistoryItem[];
  count: number;
}

export interface AIAnalysisRequest {
  question: string;
  context: Record<string, unknown>;
}

export interface AIAnalysisResponse {
  status: string;
  provider: string;
  model?: string | null;
  summary: string;
  bullets: string[];
  disclaimer: string;
  used_fallback: boolean;
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : window.location.origin)).replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw new ApiError('Backend unavailable. Start the FINSHIELD API and try again.', 0, 'NETWORK_ERROR');
  }

  if (!response.ok) {
    let payload: ApiErrorShape | null = null;
    try {
      payload = (await response.json()) as ApiErrorShape;
    } catch {
      payload = null;
    }

    const message = payload?.error?.message || validationMessage(payload?.detail) || friendlyStatusMessage(response.status);
    const code = payload?.error?.code || (response.status === 404 ? 'API_NOT_FOUND' : 'API_ERROR');
    throw new ApiError(message, response.status, code);
  }

  return (await response.json()) as T;
}

function validationMessage(detail: unknown): string | null {
  if (!Array.isArray(detail) || detail.length === 0) return null;
  const first = detail[0] as { msg?: string };
  return first.msg || null;
}

function friendlyStatusMessage(status: number): string {
  if (status === 404) return 'The backend endpoint was not found. Check the API base URL.';
  if (status === 422) return 'Please check the form values and try again.';
  if (status >= 500) return 'The backend hit a temporary error. Please try again.';
  return 'The request could not be completed.';
}

export const api = {
  baseUrl: API_BASE_URL,
  health: () => request<HealthResponse>('/api/v1/health'),
  analyzeMessage: (payload: MessageAnalysisRequest) =>
    request<MessageAnalysisResponse>('/api/v1/safety/message', { method: 'POST', body: JSON.stringify(payload) }),
  analyzeUrl: (payload: UrlAnalysisRequest) =>
    request<UrlAnalysisResponse>('/api/v1/safety/url', { method: 'POST', body: JSON.stringify(payload) }),
  recommendOpportunities: (payload: OpportunityRequest) =>
    request<OpportunityResponse>('/api/v1/opportunities/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  compare: (payload: CompareRequest) =>
    request<CompareResponse>('/api/v1/investments/compare', { method: 'POST', body: JSON.stringify(payload) }),
  history: (limit = 50) => request<HistoryResponse>(`/api/v1/history?limit=${limit}`),
  globalAI: (payload: AIAnalysisRequest) =>
    request<AIAnalysisResponse>('/api/v1/ai/global', { method: 'POST', body: JSON.stringify(payload) }),
  companyAI: (payload: AIAnalysisRequest) =>
    request<AIAnalysisResponse>('/api/v1/ai/company', { method: 'POST', body: JSON.stringify(payload) }),
  investmentAI: (payload: AIAnalysisRequest) =>
    request<AIAnalysisResponse>('/api/v1/ai/investment', { method: 'POST', body: JSON.stringify(payload) }),
};
