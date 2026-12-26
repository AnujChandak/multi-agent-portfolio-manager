'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Navbar from '@/components/navbar'
import {
  Brain,
  BarChart3,
  TrendingUp,
  Users,
  Zap,
  Shield,
  ArrowRight,
  Target,
  Lightbulb
} from 'lucide-react'

const TEAM = [
  { name: 'Anuj Chandak', initial: 'A', role: 'PyTorch LSTM pipeline (213 models), FastAPI & Next.js integration' },
  { name: 'Raj Parmar', initial: 'R', role: 'Multi-agent pipeline architecture & LangChain orchestration' },
  { name: 'Karan Dave', initial: 'K', role: 'Next.js frontend, testing & backtesting framework' },
  { name: 'Kaustub Mule', initial: 'K', role: 'Data ingestion, workflows & model support' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              About <span className="text-primary">InvestAI</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              A 2025 B.Tech capstone combining deterministic quantitative signals, NLP sentiment
              analysis, per-ticker PyTorch LSTM forecasting, and LLM-generated explanations.
            </p>
          </div>
        </div>
      </section>

      {/* Project Overview Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Project Goal</h2>
              <p className="text-lg text-muted-foreground mb-6">
                Retail investors often evaluate price charts, news sentiment, and ML forecasts in
                isolation. This system unifies those steps inside a transparent two-phase research
                workflow where every intermediate signal can be inspected.
              </p>
              <p className="text-lg text-muted-foreground">
                The decision itself is calculated deterministically with explicit weights, while
                Gemini 2.5 Flash synthesizes a readable brief tailored to the selected risk profile.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">6</div>
                <div className="text-sm text-muted-foreground">Specialized Agents</div>
              </Card>
              <Card className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">213</div>
                <div className="text-sm text-muted-foreground">Pre-trained LSTM Models</div>
              </Card>
              <Card className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">22</div>
                <div className="text-sm text-muted-foreground">TA-Lib Input Features</div>
              </Card>
              <Card className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">11</div>
                <div className="text-sm text-muted-foreground">Market Sectors</div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How the Pipeline Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Six sequential LangChain steps orchestrated via FastAPI
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary font-bold text-xl">1</span>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Company Shortlisting</h3>
              <p className="text-muted-foreground">
                Uses yahooquery screeners (24h CSV cache) to filter liquid equities and rank by
                6-month momentum, volume, and volatility.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary font-bold text-xl">2</span>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Data Ingestion</h3>
              <p className="text-muted-foreground">
                Collects daily OHLCV bars from Alpha Vantage, news headlines from NewsAPI, and
                ticker discussions from Reddit via PRAW.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary font-bold text-xl">3</span>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Sentiment Analysis</h3>
              <p className="text-muted-foreground">
                Embeds news and Reddit titles with FinBERT (`yiyanghkust/finbert-tone`) and scores
                sentiment using a Logistic Regression classifier.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary font-bold text-xl">4</span>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Technical Analysis</h3>
              <p className="text-muted-foreground">
                Computes SMA (5/10/20/50), EMA (10/20/50), RSI-14, and MACD over full OHLCV history
                to flag momentum and crossover signals.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary font-bold text-xl">5</span>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Prediction Engine</h3>
              <p className="text-muted-foreground">
                Loads per-ticker PyTorch BalancedLSTM checkpoints (22 TA-Lib features, 10-day window,
                train-only z-score scaling) to forecast next-day returns.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary font-bold text-xl">6</span>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Portfolio Manager</h3>
              <p className="text-muted-foreground">
                Weighted framework (SMA 45%, RSI 20%, MACD 15%, Sentiment 10%, LSTM 10%) plus
                Gemini 2.5 Flash narrative commentary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Model Evolution Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-6">
              <Lightbulb className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              LSTM Modeling Iteration
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <Badge variant="secondary" className="mb-3">v1 Baseline (Archived)</Badge>
              <h3 className="font-semibold text-lg mb-2">Raw-Price Min-Max LSTM</h3>
              <p className="text-sm text-muted-foreground">
                8 TA-Lib features, 5-day sequences, hidden size 50, predicting raw Close price with
                Min-Max scaling. Struggles to extrapolate beyond training price highs.
              </p>
            </Card>
            <Card className="p-6 border-primary/50">
              <Badge className="mb-3">v2 Production (213 Tickers)</Badge>
              <h3 className="font-semibold text-lg mb-2">Return-Based BalancedLSTM</h3>
              <p className="text-sm text-muted-foreground">
                22 TA-Lib features, 10-day sequences, 2-layer LSTM (hidden 64), predicting next-day
                percentage returns with z-score scaling and a strict 70/15/15 CLI trainer.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Capstone Team</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              NMIMS Mumbai &middot; B.Tech Computer Engineering (2025)
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {TEAM.map((member) => (
              <Card key={member.name} className="text-center">
                <CardContent className="pt-8">
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary">{member.initial}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{member.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{member.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Explore the Pipeline
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Start the FastAPI backend and launch the two-phase analysis dashboard.
            </p>
            <Button size="lg" asChild className="text-lg px-8 py-6">
              <Link href="/dashboard">
                Open Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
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
                For educational and research purposes only.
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
