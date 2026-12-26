# Multi-Agent Portfolio Manager

A full-stack multi-agent equity research and portfolio recommendation system (team capstone, 2025). This repository is a cleaned, standalone copy of the capstone's `final-capstone` branch with bug fixes, a leakage-free LSTM training script, and archived v1 → v2 model iteration notebooks.

> **Attribution:** Originally built as a 2025 B.Tech capstone team project alongside Raj Parmar (`RajParmar007/PortfolioManagement-new`), Karan Dave, and Kaustub Mule.

---

## Architecture

```text
Next.js Dashboard (frontend/, TypeScript + TailwindCSS)
        │
        ▼
FastAPI Backend (fastapi_backend.py)
  ├─ Phase 1: POST /agents/shortlist          → Sector screener (yahooquery, 24h CSV cache)
  └─ Phase 2: POST /agents/analyze-companies  → Sequential 6-agent LangChain pipeline:
        1. company_shortlisting_agent.py      (momentum, volume & volatility ranking)
        2. data_ingestion_agent.py            (Alpha Vantage OHLCV + features, NewsAPI, Reddit/praw)
        3. technical_analyst_agent.py         (SMA 5/10/20/50, EMA 10/20/50, RSI-14, MACD)
        4. sentiment_analyst_agent.py         (FinBERT embeddings + Logistic Regression)
        5. prediction_agent.py                (PyTorch BalancedLSTM next-day return model)
        6. portfolio_manager_agent.py         (weighted scoring + Gemini 2.5 Flash rationale)
```

- **Decision Framework (`agents/portfolio_manager_agent.py`):** Deterministic weighted scoring across **SMA crossover (45%)**, **RSI with overbought/oversold overrides (20%)**, **MACD histogram (15%)**, **FinBERT news & Reddit sentiment (10%)**, and **PyTorch LSTM return prediction (10%, triggers at `|return| >= 0.5%`)**, paired with confidence-based position sizing (`0.3x`–`1.0x`). **Gemini 2.5 Flash** (`llms.py`) writes the human-readable rationale tailored to the user's `investor_profile` without overriding the computed signal.
- **213 Pre-trained Models (`external_utils/`):** Per-ticker `*_balanced_lstm.pth` checkpoints and `*_balanced_scalers.pkl` z-score scalers ready for inference.

---

## LSTM Evolution: v1 Baseline → v2 BalancedLSTM → Clean Script

| Version | File | Target & Scaling | Features / Window | Architecture & Training |
| :--- | :--- | :--- | :--- | :--- |
| **v1 (archived baseline)** | `experiments/v1_minmax_price_lstm.ipynb` | Raw `Close` price, Min-Max scaling | 8 TA-Lib features, 5-day lookback | 2-layer LSTM (`hidden=50`), Linear(`50→1`), fixed 100 epochs, `StepLR` |
| **v2 (capstone model)** | `external_utils/lstm-prediction (1).ipynb` | **Next-day return**, train-only z-score scaling | **22 TA-Lib features**, 10-day lookback | `BalancedLSTM`: 2-layer LSTM (`hidden=64`) → Dropout → Linear(`64→32`) → ReLU → Dropout → Linear(`32→1`), grad clipping, `ReduceLROnPlateau`, early stopping (213 tickers saved) |
| **v2.1 (reproducible CLI)** | `training/train_lstm.py` | Next-day return, **strict 70/15/15 train/val/test split** | Same 22 TA-Lib features, 10-day lookback | Early stopping & LR scheduling strictly on `val`; reports untouched `test` metrics against a naive zero-return persistence baseline |

---

## Key Improvements Made in This Copy

1. **Wired FinBERT sentiment & `investor_profile` into `portfolio_manager_agent.py`** (previously passed into `final_results` / API request body but ignored).
2. **Fixed Reddit parsing bug** in `main.py` and `fastapi_backend.py`: `get_reddit_posts` returns dicts (`{subreddit, title, score, url}`), which were previously filtered out by `isinstance(post, str)`.
3. **Fixed `SMA_50` / `EMA_50` calculation** in `agents/technical_analyst_agent.py` by computing rolling indicators on full history instead of slicing to 30 rows first.
4. **Aligned `BalancedLSTM.forward()`** between training and inference (`agents/prediction_agent.py`) and added PyTorch 2.6+ `weights_only=False` fallback.
5. **Aligned inference features** in `agents/data_ingestion_agent.py` (`ATR` Wilder smoothing `alpha=1/14`, `Volatility_20d = rolling_std(Close) / Close`) with the `TA-Lib` training pipeline.
6. **Added `training/train_lstm.py`** fixing the notebook's validation-on-test-set early stopping and benchmarking against a persistence baseline.
7. **Cleaned `main.py` & `requirements.txt`** (removed unused `langgraph` import and fixed `recommendation.content` crash on JSON string output).

---

## Setup

### 1. Environment Variables
Create a `.env` file in the repository root:
```env
GOOGLE_API_KEY=your_gemini_api_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
NEWS_API_KEY=your_newsapi_key
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret
REDDIT_USER_AGENT=multi-agent-portfolio-manager/1.0
```

### 2. Backend
```bash
python -m venv venv
# Windows: venv\Scripts\activate  |  macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python fastapi_backend.py
```
API docs are served at `http://localhost:8000/docs`.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000/dashboard`.

### 4. Re-training LSTM Models (Leakage-Free Split)
```bash
python training/train_lstm.py --tickers AAPL MSFT NVDA --epochs 150 --patience 30
```

---

## Known Limitations (Honest Notes)
- **Single-day equity return prediction is noisy.** In the capstone AAPL evaluation (`external_utils/lstm-prediction (1).ipynb`), directional accuracy was `52.6%` (`MAPE: 1.21%`, `RMSE: $3.33`). Price correlation metrics are not highlighted because predicting near-zero returns over yesterday's close inflates correlation artificially.
- **Historical backtest scope:** Saved comparison JSONs in `testing_framework/` cover a short 29-day window on `AAPL` and should not be interpreted as production alpha.
- **Data source alignment:** Saved checkpoints in `external_utils/` were trained on `yfinance` adjusted prices via `TA-Lib`; live inference uses Alpha Vantage unadjusted daily bars.
