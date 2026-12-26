'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Navbar from '@/components/navbar'
import { agentAPI } from '@/lib/fastapi'
import { TrendingUp, Building2, CheckCircle2, Loader2 } from 'lucide-react'
import { StockCard } from '@/components/dashboard/stock-card'

interface Company {
  symbol: string
  shortName?: string
  name?: string
  sector?: string
  [key: string]: any
}

export default function DashboardPage() {
  const SECTOR_OPTIONS = useMemo(() => ({
    ms_technology: 'Technology',
    ms_financial_services: 'Financial Services',
    ms_healthcare: 'Healthcare',
    ms_consumer_cyclical: 'Consumer Cyclical',
    ms_communication_services: 'Communication Services',
    ms_industrials: 'Industrials',
    ms_consumer_defensive: 'Consumer Defensive',
    ms_utilities: 'Utilities',
    ms_real_estate: 'Real Estate',
    ms_basic_materials: 'Basic Materials',
    ms_energy: 'Energy',
  }), [])

  // Phase 1: Shortlisting State
  const [sector, setSector] = useState('ms_technology')
  const [companyCount, setCompanyCount] = useState<number>(10)
  const [shortlisting, setShortlisting] = useState(false)
  const [shortlistedCompanies, setShortlistedCompanies] = useState<Company[]>([])
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([])

  // Phase 2: Investor Profile & Analysis State
  const [riskTolerance, setRiskTolerance] = useState<'low' | 'medium' | 'high'>('medium')
  const [investmentHorizon, setInvestmentHorizon] = useState<'short_term' | 'medium_term' | 'long_term'>('medium_term')
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResults, setAnalysisResults] = useState<any>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleShortlist = async () => {
    setShortlisting(true)
    setErrorMsg(null)
    setShortlistedCompanies([])
    setSelectedCompanies([])
    setAnalysisResults(null)

    try {
      const sectorName = SECTOR_OPTIONS[sector as keyof typeof SECTOR_OPTIONS] || sector
      const response = await agentAPI.shortlistCompanies(sectorName, companyCount)
      if (response.status === 'success' && response.data) {
        setShortlistedCompanies(response.data)
        setSelectedCompanies(response.data.map((c: Company) => c.symbol))
      }
    } catch (error) {
      console.error('Error shortlisting companies:', error)
      setErrorMsg('Failed to shortlist companies. Make sure the FastAPI backend is running on port 8000.')
    } finally {
      setShortlisting(false)
    }
  }

  const toggleCompanySelection = (symbol: string) => {
    setSelectedCompanies(prev =>
      prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    )
  }

  const formatRecommendation = (text: string) => {
    return text
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/={20,}/g, '')
      .replace(/-{20,}/g, '')
      .trim()
  }

  const handleAnalyze = async () => {
    if (selectedCompanies.length === 0) {
      setErrorMsg('Please select at least one company to analyze.')
      return
    }

    setAnalyzing(true)
    setErrorMsg(null)
    setAnalysisResults(null)

    try {
      const sectorName = SECTOR_OPTIONS[sector as keyof typeof SECTOR_OPTIONS] || sector
      const response = await agentAPI.analyzeCompanies(selectedCompanies, {
        risk_tolerance: riskTolerance,
        investment_horizon: investmentHorizon,
        preferred_sectors: [sectorName],
      })

      if (response.status === 'success' && response.data) {
        setAnalysisResults(response.data)
      }
    } catch (error) {
      console.error('Error analyzing companies:', error)
      setErrorMsg('Failed to analyze companies. Check backend logs and API keys in .env.')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Portfolio Manager</h1>
          <p className="text-gray-600">
            Two-phase research workflow &middot; SMA 45% &bull; RSI 20% &bull; MACD 15% &bull; FinBERT Sentiment 10% &bull; PyTorch LSTM 10%
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Phase 1 & 2 Controls */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Phase 1: Shortlist Companies
                </CardTitle>
                <CardDescription>Select sector and number of candidates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Sector</label>
                  <select
                    className="w-full p-2 border rounded-md bg-white"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    disabled={shortlisting}
                  >
                    {Object.entries(SECTOR_OPTIONS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Number of Companies</label>
                  <Input
                    type="number"
                    value={companyCount}
                    onChange={(e) => setCompanyCount(Math.min(50, Math.max(5, Number(e.target.value) || 5)))}
                    min="5"
                    max="50"
                    disabled={shortlisting}
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleShortlist}
                  disabled={shortlisting}
                >
                  {shortlisting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Shortlisting...
                    </>
                  ) : (
                    'Shortlist Companies'
                  )}
                </Button>
              </CardContent>
            </Card>

            {shortlistedCompanies.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Phase 2: Run Analysis
                  </CardTitle>
                  <CardDescription>
                    {selectedCompanies.length} {selectedCompanies.length === 1 ? 'company' : 'companies'} selected
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Risk Tolerance</label>
                    <select
                      className="w-full p-2 border rounded-md bg-white"
                      value={riskTolerance}
                      onChange={(e) => setRiskTolerance(e.target.value as 'low' | 'medium' | 'high')}
                      disabled={analyzing}
                    >
                      <option value="low">Low (Conservative)</option>
                      <option value="medium">Medium (Balanced)</option>
                      <option value="high">High (Aggressive)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Investment Horizon</label>
                    <select
                      className="w-full p-2 border rounded-md bg-white"
                      value={investmentHorizon}
                      onChange={(e) => setInvestmentHorizon(e.target.value as 'short_term' | 'medium_term' | 'long_term')}
                      disabled={analyzing}
                    >
                      <option value="short_term">Short-term (&lt; 1 year)</option>
                      <option value="medium_term">Medium-term (1–3 years)</option>
                      <option value="long_term">Long-term (3+ years)</option>
                    </select>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleAnalyze}
                    disabled={analyzing || selectedCompanies.length === 0}
                  >
                    {analyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Run Analysis'
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2 space-y-6">
            {shortlistedCompanies.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Shortlisted Companies</CardTitle>
                  <CardDescription>
                    Click cards to toggle which tickers are sent to the analysis pipeline
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {shortlistedCompanies.map((company) => {
                      const displayName = company.shortName || company.name
                      return (
                        <button
                          key={company.symbol}
                          onClick={() => toggleCompanySelection(company.symbol)}
                          className={`p-3 rounded-lg border-2 transition-all text-left ${
                            selectedCompanies.includes(company.symbol)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          disabled={analyzing}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-semibold text-sm">{company.symbol}</div>
                              {displayName && (
                                <div className="text-xs text-gray-600 mt-1 line-clamp-2">
                                  {displayName}
                                </div>
                              )}
                            </div>
                            {selectedCompanies.includes(company.symbol) && (
                              <CheckCircle2 className="h-4 w-4 text-blue-500 flex-shrink-0" />
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {analysisResults && (
              <Tabs defaultValue="cards" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="cards">Stock Cards</TabsTrigger>
                  <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
                </TabsList>

                <TabsContent value="cards" className="space-y-4">
                  {(() => {
                    try {
                      let parsedData = analysisResults.recommendation
                      if (typeof parsedData === 'string') {
                        parsedData = JSON.parse(parsedData)
                      } else if (parsedData?.content) {
                        parsedData = JSON.parse(parsedData.content)
                      }

                      const structuredData = parsedData?.structured_data || []
                      if (structuredData.length === 0) {
                        return (
                          <Card>
                            <CardContent className="p-6">
                              <p className="text-gray-500">No structured data available</p>
                            </CardContent>
                          </Card>
                        )
                      }

                      return structuredData.map((stock: any) => (
                        <StockCard
                          key={stock.ticker}
                          ticker={stock.ticker}
                          decision={stock.decision}
                          confidence={stock.confidence}
                          positionSize={stock.position_size}
                          reasoning={stock.reasoning}
                          news={stock.news}
                        />
                      ))
                    } catch (error) {
                      console.error('Error parsing structured data:', error)
                      return (
                        <Card>
                          <CardContent className="p-6">
                            <p className="text-red-500">Error parsing analysis results</p>
                          </CardContent>
                        </Card>
                      )
                    }
                  })()}
                </TabsContent>

                <TabsContent value="detailed">
                  <Card>
                    <CardHeader>
                      <CardTitle>Detailed Portfolio Analysis</CardTitle>
                      <CardDescription>Gemini 2.5 Flash rationale over deterministic agent signals</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                        <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm break-words overflow-hidden">
                          {(() => {
                            try {
                              let parsedData = analysisResults.recommendation
                              if (typeof parsedData === 'string') {
                                parsedData = JSON.parse(parsedData)
                              } else if (parsedData?.content) {
                                parsedData = JSON.parse(parsedData.content)
                              }
                              const llmAnalysis = parsedData?.llm_analysis || 'No analysis available'
                              return formatRecommendation(llmAnalysis)
                            } catch {
                              const content =
                                typeof analysisResults.recommendation === 'object' &&
                                analysisResults.recommendation?.content
                                  ? analysisResults.recommendation.content
                                  : JSON.stringify(analysisResults.recommendation, null, 2)
                              return formatRecommendation(content)
                            }
                          })()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}

            {shortlistedCompanies.length === 0 && !analysisResults && (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center text-gray-400">
                    <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Start by shortlisting companies from your preferred sector</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
