const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000'

export interface InvestorProfile {
  risk_tolerance: 'low' | 'medium' | 'high' | string
  investment_horizon: 'short_term' | 'medium_term' | 'long_term' | string
  preferred_sectors: string[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(errorText || `Request failed with status ${response.status}`)
  }

  return response.json() as Promise<T>
}

export const agentAPI = {
  healthCheck: () => request<{ status: string }>('/health'),

  shortlistCompanies: (sector: string, top_n: number) =>
    request<{ status: string; data: any[] }>('/agents/shortlist', {
      method: 'POST',
      body: JSON.stringify({ sector, top_n }),
    }),

  analyzeCompanies: (tickers: string[], investor_profile: InvestorProfile) =>
    request<{ status: string; data: any }>('/agents/analyze-companies', {
      method: 'POST',
      body: JSON.stringify({ tickers, investor_profile }),
    }),
}
