import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Navbar from '@/components/navbar'
import {
  BarChart3,
  Brain,
  TrendingUp,
  Shield,
  Zap,
  Users,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Multi-Agent Equity
              <span className="text-primary block">Portfolio Manager</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              A six-agent LangChain pipeline combining sector screening, technical indicators,
              FinBERT sentiment, a 213-ticker PyTorch BalancedLSTM forecaster, and Gemini 2.5 Flash
              rationales.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="text-lg px-8 py-6">
                <Link href="/dashboard">
                  Open Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6">
                <Link href="/about">Architecture &amp; Models</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Agents Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Six Specialized Agents
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Orchestrated end-to-end through FastAPI with transparent deterministic scoring
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Company Shortlisting Agent</CardTitle>
                <CardDescription>
                  Screens 11 market sectors via yahooquery (24h CSV cache), filtering on liquidity
                  and ranking by 6-month momentum, volume, and volatility.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Data Ingestion Agent</CardTitle>
                <CardDescription>
                  Collects daily OHLCV bars via Alpha Vantage, recent headlines via NewsAPI, and
                  investor discussions from r/stocks, r/investing, and r/wallstreetbets.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Technical Analysis Agent</CardTitle>
                <CardDescription>
                  Computes SMA (5/10/20/50), EMA (10/20/50), RSI-14, and MACD on full price history
                  to emit trend and momentum signals.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Sentiment Analysis Agent</CardTitle>
                <CardDescription>
                  Encodes news and Reddit titles with FinBERT (yiyanghkust/finbert-tone) and scores
                  polarity using a trained Logistic Regression classifier.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>BalancedLSTM Prediction Agent</CardTitle>
                <CardDescription>
                  Runs per-ticker 2-layer PyTorch LSTM models (22 TA-Lib features, 10-day windows,
                  train-only z-score scaling) to forecast next-day returns across 213 stocks.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Portfolio Manager Agent</CardTitle>
                <CardDescription>
                  Combines SMA (45%), RSI overrides (20%), MACD (15%), FinBERT (10%), and LSTM
                  (10%), then uses Gemini 2.5 Flash to write tailored rationales.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Built for Transparency
              </h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-1">Leakage-Free Model Iteration</h3>
                    <p className="text-muted-foreground">
                      Documents the shift from a raw-price Min-Max baseline to a return-based
                      BalancedLSTM and a strict 70/15/15 train/val/test CLI trainer.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-1">Deterministic Decisions, LLM Explanations</h3>
                    <p className="text-muted-foreground">
                      Signals and position sizes (0.3x–1.0x) are computed reproducibly in Python;
                      Gemini 2.5 Flash explains them relative to your risk tolerance and horizon.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-1">Two-Phase User Workflow</h3>
                    <p className="text-muted-foreground">
                      Shortlist a sector first, pick the tickers you care about, and run full
                      multi-agent analysis only on your selection.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:pl-12">
              <Card className="p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border-2">
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-2xl mb-2">Explore the Pipeline</CardTitle>
                  <CardDescription className="text-base">
                    Run live analysis against your local FastAPI server or inspect the source code
                    and notebooks on GitHub.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 text-center">
                  <Button size="lg" asChild className="w-full text-lg py-6">
                    <Link href="/dashboard">
                      Launch Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="w-full">
                    <a
                      href="https://github.com/AnujChandak/multi-agent-portfolio-manager"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Source on GitHub
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <BarChart3 className="h-8 w-8 text-primary" />
                <span className="font-bold text-xl">InvestAI</span>
              </div>
              <p className="text-muted-foreground mb-4">
                2025 B.Tech capstone project for educational and research purposes only. Not
                financial advice.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Links</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/dashboard" className="hover:text-foreground">Dashboard</Link></li>
                <li><Link href="/about" className="hover:text-foreground">About</Link></li>
                <li>
                  <a
                    href="https://github.com/AnujChandak/multi-agent-portfolio-manager"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
