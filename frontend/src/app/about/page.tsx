'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  GitBranch,
  Layers
} from 'lucide-react'

const AGENTS = [
  {
    step: 1,
    title: 'Company Shortlisting',
    icon: Brain,
    description:
      'Queries yahooquery across 11 sectors (24h CSV cache), filters for liquid stocks (>1M avg volume), and ranks by 6-month momentum, volume, and volatility.',
  },
  {
    step: 2,
    title: 'Data Ingestion',
    icon: BarChart3,
    description:
      'Pulls daily OHLCV history from Alpha Vantage, headlines from NewsAPI, and discussion posts from r/stocks, r/investing, and r/wallstreetbets via praw.',
  },
  {
    step: 3,
    title: 'Technical Analysis',
    icon: TrendingUp,
    description:
      'Computes SMA (5/10/20/50), EMA (10/20/50), RSI-14, and MACD on full history to produce trend, momentum, and overbought/oversold signals.',
  },
  {
    step: 4,
    title: 'Sentiment Analysis',
    icon: Users,
    description:
      'Embeds news and Reddit titles with FinBERT (yiyanghkust/finbert-tone) and classifies polarity with a Logistic Regression model.',
  },
  {
    step: 5,
    title: 'BalancedLSTM Forecasting',
    icon: Zap,
    description:
      'Loads per-ticker 2-layer PyTorch LSTM models (22 TA-Lib features, 10-day windows, train-only z-score scaling) to predict next-day returns.',
  },
  {
    step: 6,
    title: 'Portfolio Manager',
    icon: Shield,
    description:
      'Computes BUY/SELL/HOLD using SMA (45%), RSI overrides (20%), MACD (15%), FinBERT (10%), and LSTM (10%), with Gemini 2.5 Flash explaining the result.',
  },
]

const LSTM_VERSIONS = [
  {
    version: 'v1 — Archived Baseline',
    path: 'experiments/v1_minmax_price_lstm.ipynb',
    details: 'Raw Close price target, Min-Max scaling, 8 TA-Lib features, 5-day lookback, 2-layer LSTM (hidden=50), fixed 100 epochs.',
  },
  {
    version: 'v2 — Capstone BalancedLSTM',
    path: 'external_utils/lstm-prediction (1).ipynb',
    details: 'Next-day return target, train-only z-score scaling, 22 TA-Lib features, 10-day lookback, hidden=64, grad clipping, early stopping. 213 tickers saved (52.6% DirAcc, 1.21% MAPE on AAPL).',
  },
  {
    version: 'v2.1 — Reproducible CLI Trainer',
    path: 'training/train_lstm.py',
    details: 'Strict chronological 70/15/15 train/val/test split so early stopping and LR scheduling never touch the test set, benchmarked against a zero-return persistence baseline.',
  },
]

const TEAM = [
  { name: 'Anuj Chandak', role: 'LSTM Forecasting Pipeline, FastAPI & UI Integration' },
  { name: 'Raj Parmar', role: 'Agent Orchestration & Prediction Integration' },
  { name: 'Karan Dave', role: 'Backtesting Framework & Frontend Foundation' },
  { name: 'Kaustub Mule', role: 'Data Pipeline & Model Training Support' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge variant="secondary" className="mb-4">B.Tech Capstone Project • 2025</Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            About <span className="text-primary">InvestAI</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            A multi-agent equity research and portfolio recommendation system combining rule-based
            technical analysis, FinBERT sentiment, per-ticker PyTorch LSTM forecasting, and Gemini
            2.5 Flash explanations.
          </p>
        </div>
      </section>

      {/* Project Scope Stats */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">6</div>
            <div className="text-sm text-muted-foreground">LangChain Agents</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">213</div>
            <div className="text-sm text-muted-foreground">Pre-trained LSTM Models</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">22</div>
            <div className="text-sm text-muted-foreground">TA-Lib Features</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">11</div>
            <div className="text-sm text-muted-foreground">Market Sectors</div>
          </Card>
        </div>
      </section>

      {/* Pipeline Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">How the 6-Agent Pipeline Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Orchestrated sequentially through FastAPI from sector discovery to final rationale
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {AGENTS.map((agent) => {
              const Icon = agent.icon
              return (
                <Card key={agent.step} className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                      {agent.step}
                    </div>
                    <Icon className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-lg">{agent.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {agent.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* LSTM Model Evolution */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-5xl">
          <div className="flex items-center gap-3 mb-8">
            <GitBranch className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold">LSTM Model Iteration (v1 &rarr; v2.1)</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {LSTM_VERSIONS.map((item) => (
              <Card key={item.version}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Layers className="h-4 w-4 text-primary" />
                    {item.version}
                  </CardTitle>
                  <code className="text-xs text-muted-foreground break-all">{item.path}</code>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.details}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Capstone Team</h2>
            <p className="text-muted-foreground">
              NMIMS Mumbai — B.Tech Computer Engineering (2025)
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map((member) => (
              <Card key={member.name} className="text-center p-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                  {member.name.charAt(0)}
                </div>
                <h3 className="font-semibold text-base mb-2">{member.name}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{member.role}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="container mx-auto max-w-2xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Try It Out</h2>
          <p className="text-muted-foreground mb-6">
            Open the dashboard to shortlist a sector or inspect the code and training notebooks on GitHub.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/dashboard">
                Open Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a
                href="https://github.com/AnujChandak/multi-agent-portfolio-manager"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Repository
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
        <p>InvestAI — 2025 B.Tech capstone project for educational and research purposes only. Not financial advice.</p>
      </footer>
    </div>
  )
}
