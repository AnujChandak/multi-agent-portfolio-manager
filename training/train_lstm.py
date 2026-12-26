"""
Reproducible PyTorch LSTM training script for next-day stock return forecasting.

Improves on the exploratory Kaggle notebook (`external_utils/lstm-prediction (1).ipynb`)
by enforcing a strict chronological 3-way split (train / val / test):
  - Z-score scalers are fit ONLY on the training split.
  - Learning-rate scheduling and early stopping monitor ONLY the validation split.
  - Final metrics (plus a zero-return persistence baseline) are reported on the
    untouched test split.

Saved checkpoints (`{ticker}_balanced_lstm.pth` and `{ticker}_balanced_scalers.pkl`)
are directly compatible with `agents/prediction_agent.py`.
"""

import argparse
import os
import pickle
from datetime import datetime
from typing import Dict, List, Tuple

import numpy as np
import pandas as pd
import talib
import torch
import torch.nn as nn
import torch.optim as optim
import yfinance as yf


FEATURES: List[str] = [
    "Open", "High", "Low", "Volume",
    "RSI_14", "MACD", "MACD_Hist", "ATR",
    "SMA_20", "SMA_50", "EMA_12",
    "BB_Upper", "BB_Lower", "BB_Position",
    "Volume_Ratio", "ROC_10", "MOM_10",
    "Returns_1d", "Returns_5d", "Volatility_20d",
    "Close_to_SMA20", "Close_to_SMA50",
]


class BalancedLSTM(nn.Module):
    """2-layer LSTM regressor matching `agents/prediction_agent.py`."""

    def __init__(
        self,
        input_size: int,
        hidden_size: int = 64,
        num_layers: int = 2,
        output_size: int = 1,
        dropout: float = 0.2,
    ):
        super().__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        self.lstm = nn.LSTM(
            input_size,
            hidden_size,
            num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0.0,
        )
        self.dropout = nn.Dropout(dropout)
        self.fc1 = nn.Linear(hidden_size, hidden_size // 2)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(hidden_size // 2, output_size)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size, device=x.device)
        c0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size, device=x.device)
        out, _ = self.lstm(x, (h0, c0))
        out = self.dropout(out[:, -1, :])
        out = self.fc1(out)
        out = self.relu(out)
        out = self.dropout(out)
        return self.fc2(out)


def set_seed(seed: int) -> None:
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def compute_features(df: pd.DataFrame) -> pd.DataFrame:
    """Compute the 22 TA-Lib technical features and next-day return target."""
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)

    df = df.copy()
    close_prices = np.asarray(df["Close"].values, dtype=np.float64).flatten()
    high_prices = np.asarray(df["High"].values, dtype=np.float64).flatten()
    low_prices = np.asarray(df["Low"].values, dtype=np.float64).flatten()
    volume = np.asarray(df["Volume"].values, dtype=np.float64).flatten()

    df["RSI_14"] = talib.RSI(close_prices, timeperiod=14)
    macd, _, macdh = talib.MACD(close_prices, fastperiod=12, slowperiod=26, signalperiod=9)
    df["MACD"] = macd
    df["MACD_Hist"] = macdh
    df["ATR"] = talib.ATR(high_prices, low_prices, close_prices, timeperiod=14)

    df["SMA_20"] = talib.SMA(close_prices, timeperiod=20)
    df["SMA_50"] = talib.SMA(close_prices, timeperiod=50)
    df["EMA_12"] = talib.EMA(close_prices, timeperiod=12)

    upper, _, lower = talib.BBANDS(close_prices, timeperiod=20)
    df["BB_Upper"] = upper
    df["BB_Lower"] = lower
    df["BB_Position"] = (close_prices - lower) / (upper - lower + 1e-8)

    volume_sma = talib.SMA(volume, timeperiod=20)
    df["Volume_Ratio"] = volume / (volume_sma + 1e-8)
    df["ROC_10"] = talib.ROC(close_prices, timeperiod=10)
    df["MOM_10"] = talib.MOM(close_prices, timeperiod=10)

    df["Returns_1d"] = df["Close"].pct_change(1)
    df["Returns_5d"] = df["Close"].pct_change(5)
    df["Volatility_20d"] = df["Close"].rolling(window=20).std() / df["Close"]
    df["Close_to_SMA20"] = (df["Close"] - df["SMA_20"]) / df["SMA_20"]
    df["Close_to_SMA50"] = (df["Close"] - df["SMA_50"]) / df["SMA_50"]

    df["Target_Return"] = df["Close"].pct_change(1).shift(-1)
    return df.dropna()


def create_sequences(X: np.ndarray, y: np.ndarray, time_steps: int) -> Tuple[np.ndarray, np.ndarray]:
    xs, ys = [], []
    for i in range(len(X) - time_steps):
        xs.append(X[i : i + time_steps])
        ys.append(y[i + time_steps])
    return np.asarray(xs), np.asarray(ys)


def train_ticker(
    ticker: str,
    start_date: str,
    end_date: str,
    out_dir: str,
    time_steps: int = 10,
    hidden_size: int = 64,
    num_layers: int = 2,
    dropout: float = 0.2,
    epochs: int = 150,
    lr: float = 1e-3,
    weight_decay: float = 1e-5,
    patience: int = 30,
    seed: int = 42,
) -> Dict[str, float]:
    set_seed(seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    df_raw = yf.download(ticker, start=start_date, end=end_date, auto_adjust=True, progress=False)
    if df_raw.empty:
        raise ValueError(f"No data downloaded for {ticker}")

    df = compute_features(df_raw)
    if len(df) < 200:
        raise ValueError(f"Insufficient rows for {ticker}: {len(df)}")

    # Strict chronological 70 / 15 / 15 split
    n = len(df)
    train_end = int(n * 0.70)
    val_end = int(n * 0.85)
    df_train = df.iloc[:train_end]
    df_val = df.iloc[train_end:val_end]
    df_test = df.iloc[val_end:]

    # Fit z-score scalers strictly on training split
    X_train_raw = df_train[FEATURES].values
    y_train_raw = df_train["Target_Return"].values.reshape(-1, 1)
    X_mean = X_train_raw.mean(axis=0)
    X_std = X_train_raw.std(axis=0) + 1e-8
    y_mean = float(y_train_raw.mean())
    y_std = float(y_train_raw.std() + 1e-8)

    def scale_and_seq(frame: pd.DataFrame) -> Tuple[torch.Tensor, torch.Tensor]:
        xs = (frame[FEATURES].values - X_mean) / X_std
        ys = (frame["Target_Return"].values.reshape(-1, 1) - y_mean) / y_std
        x_seq, y_seq = create_sequences(xs, ys, time_steps)
        return (
            torch.tensor(x_seq, dtype=torch.float32, device=device),
            torch.tensor(y_seq, dtype=torch.float32, device=device),
        )

    X_train, y_train = scale_and_seq(df_train)
    X_val, y_val = scale_and_seq(df_val)
    X_test, y_test = scale_and_seq(df_test)

    model = BalancedLSTM(
        input_size=len(FEATURES),
        hidden_size=hidden_size,
        num_layers=num_layers,
        output_size=1,
        dropout=dropout,
    ).to(device)

    criterion = nn.MSELoss()
    optimizer = optim.Adam(model.parameters(), lr=lr, weight_decay=weight_decay)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=10)

    best_val_loss = float("inf")
    best_state = None
    best_epoch = 0
    bad_epochs = 0

    for epoch in range(1, epochs + 1):
        model.train()
        optimizer.zero_grad()
        loss = criterion(model(X_train), y_train)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()

        model.eval()
        with torch.no_grad():
            val_loss = criterion(model(X_val), y_val).item()
        scheduler.step(val_loss)

        if val_loss < best_val_loss:
            best_val_loss = val_loss
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
            best_epoch = epoch
            bad_epochs = 0
        else:
            bad_epochs += 1
            if bad_epochs >= patience:
                break

    if best_state is not None:
        model.load_state_dict({k: v.to(device) for k, v in best_state.items()})

    # Untouched test-set evaluation vs zero-return persistence baseline
    model.eval()
    with torch.no_grad():
        pred_scaled = model(X_test).cpu().numpy().flatten()
    actual_scaled = y_test.cpu().numpy().flatten()

    pred_ret = pred_scaled * y_std + y_mean
    actual_ret = actual_scaled * y_std + y_mean

    base_close = df_test["Close"].values[time_steps - 1 : -1]
    pred_price = base_close * (1.0 + pred_ret)
    actual_price = base_close * (1.0 + actual_ret)

    rmse = float(np.sqrt(np.mean((pred_price - actual_price) ** 2)))
    mae = float(np.mean(np.abs(pred_price - actual_price)))
    mape = float(np.mean(np.abs((actual_price - pred_price) / actual_price)) * 100.0)
    dir_acc = float(np.mean(np.sign(pred_ret) == np.sign(actual_ret)) * 100.0)

    # Naive persistence baseline: predicted return = 0 (tomorrow's close = today's close)
    naive_rmse = float(np.sqrt(np.mean((base_close - actual_price) ** 2)))
    naive_mape = float(np.mean(np.abs((actual_price - base_close) / actual_price)) * 100.0)

    os.makedirs(out_dir, exist_ok=True)
    model_path = os.path.join(out_dir, f"{ticker}_balanced_lstm.pth")
    scaler_path = os.path.join(out_dir, f"{ticker}_balanced_scalers.pkl")

    torch.save(
        {
            "model_state_dict": {k: v.cpu() for k, v in model.state_dict().items()},
            "model_config": {
                "input_size": len(FEATURES),
                "hidden_size": hidden_size,
                "num_layers": num_layers,
                "output_size": 1,
                "dropout": dropout,
            },
            "features": FEATURES,
            "ticker": ticker,
            "time_steps": time_steps,
        },
        model_path,
    )
    with open(scaler_path, "wb") as f:
        pickle.dump(
            {
                "X_mean": X_mean,
                "X_std": X_std,
                "y_mean": y_mean,
                "y_std": y_std,
                "features": FEATURES,
                "ticker": ticker,
                "time_steps": time_steps,
            },
            f,
        )

    return {
        "best_epoch": best_epoch,
        "best_val_loss": best_val_loss,
        "rmse": rmse,
        "mae": mae,
        "mape": mape,
        "direction_accuracy": dir_acc,
        "naive_rmse": naive_rmse,
        "naive_mape": naive_mape,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Train BalancedLSTM return forecasting models.")
    parser.add_argument("--tickers", nargs="+", default=["AAPL"], help="One or more ticker symbols.")
    parser.add_argument("--start", default="2010-01-01", help="Start date (YYYY-MM-DD).")
    parser.add_argument("--end", default=datetime.now().strftime("%Y-%m-%d"), help="End date (YYYY-MM-DD).")
    parser.add_argument("--out-dir", default="external_utils", help="Directory to save model and scaler files.")
    parser.add_argument("--epochs", type=int, default=150)
    parser.add_argument("--patience", type=int, default=30)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    for ticker in args.tickers:
        metrics = train_ticker(
            ticker=ticker.upper(),
            start_date=args.start,
            end_date=args.end,
            out_dir=args.out_dir,
            epochs=args.epochs,
            patience=args.patience,
            seed=args.seed,
        )
        print(
            f"[{ticker.upper()}] best_epoch={metrics['best_epoch']} "
            f"val_mse={metrics['best_val_loss']:.5f} | "
            f"test RMSE=${metrics['rmse']:.2f} (naive ${metrics['naive_rmse']:.2f}) | "
            f"MAPE={metrics['mape']:.2f}% (naive {metrics['naive_mape']:.2f}%) | "
            f"DirAcc={metrics['direction_accuracy']:.1f}%"
        )


if __name__ == "__main__":
    main()
