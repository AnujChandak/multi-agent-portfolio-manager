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
              Multi-Agent Portfolio
              <span className="text-primary block">Intelligence</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              A six-agent equity research pipeline combining sector screening, technical indicators,
              FinBERT news &amp; Reddit sentiment, PyTorch LSTM return forecasting, and Gemini 2.5 Flash rationales.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="text-lg px-8 py-6">
                <Link href="/dashboard">
                  Open Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6">
                <Link href="/about">Architecture &amp; Team</Link>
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
              Sequential LangChain pipeline served over FastAPI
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
                  Screens 11 sectors via yahooquery with a 24-hour CSV cache, ranking liquid stocks by
                  6-month momentum, volume, and volatility.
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
                  Pulls daily OHLCV bars and technical features from Alpha Vantage alongside news headlines
                  (NewsAPI) and Reddit discussions (PRAW).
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
                  Computes SMA (5/10/20/50), EMA (10/20/50), RSI-14, and MACD on historical OHLCV data
                  to generate trend and crossover signals.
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
                  Encodes news and Reddit titles with FinBERT embeddings (yiyanghkust/finbert-tone) and
                  scores polarity via a trained Logistic Regression classifier.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Prediction Agent</CardTitle>
                <CardDescription>
                  Runs per-ticker PyTorch BalancedLSTM models (22 TA-Lib features, 10-day sequences,
                  z-score scaling) to estimate next-day returns across 213 saved tickers.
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
                  Combines SMA (45%), RSI overrides (20%), MACD (15%), sentiment (10%), and LSTM (10%)
                  into BUY/SELL/HOLD calls with Gemini 2.5 Flash rationales.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Summary Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Built for Transparent Analysis
              </h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-1">Deterministic Scoring + LLM Rationale</h3>
                    <p className="text-muted-foreground">
                      Signals are scored reproducibly in Python before Gemini 2.5 Flash generates the written explanation.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-1">Return-Based LSTM Forecasting</h3>
                    <p className="text-muted-foreground">
                      Evolved from a raw-price Min-Max baseline to z-score scaled return prediction with a clean 3-way split trainer.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-1">Investor Profile Context</h3>
                    <p className="text-muted-foreground">
                      Risk tolerance and investment horizon flow from the dashboard into the analyst commentary.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:pl-12">
              <Card className="p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border-2">
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-2xl mb-2">Run an Analysis</CardTitle>
                  <CardDescription className="text-lg">
                    Screen a sector, pick your tickers, and inspect every agent signal
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Button size="lg" asChild className="w-full text-lg py-6">
                    <Link href="/dashboard">
                      Launch Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <p className="text-sm text-muted-foreground mt-4">
                    2025 B.Tech Capstone Project &middot; Educational Research Tool
                  </p>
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
                Multi-agent equity research and portfolio recommendation system (capstone project, 2025).
                Not financial advice.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/dashboard" className="hover:text-foreground">Dashboard</Link></li>
                <li><Link href="/about" className="hover:text-foreground">About</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 Multi-Agent Portfolio Manager Capstone Team.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
