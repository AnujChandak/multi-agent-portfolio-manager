const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export interface InvestorProfile {
  risk_tolerance: 'low' | 'medium' | 'high' | string
  investment_horizon: 'short_term' | 'medium_term' | 'long_term' | string
  preferred_sectors: string[]
}

async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${detail}`)
  }
  return res.json()
}

export const agentAPI = {
  shortlistCompanies: (sector: string, top_n: number) =>
    postJSON<{ status: string; data: any[] }>('/agents/shortlist', { sector, top_n }),

  analyzeCompanies: (tickers: string[], investor_profile: InvestorProfile) =>
    postJSON<{ status: string; data: any }>('/agents/analyze-companies', {
      tickers,
      investor_profile,
    }),
}
