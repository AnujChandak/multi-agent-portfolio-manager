from typing import Dict, Any, Tuple, Optional
import json
import re
from llms import llm
from langchain.tools import tool

# Weights for decision framework (sum = 1.00)
WEIGHTS = {
    'sma': 0.45,        # Foundation signal (5 vs 20-day SMA)
    'rsi': 0.20,        # Risk management
    'macd': 0.15,       # Trend confirmation
    'sentiment': 0.10,  # FinBERT news + Reddit sentiment
    'ml': 0.10          # PyTorch LSTM next-day return prediction
}

def _extract_prediction_return(prediction_str: str) -> float:
    """
    Extract the predicted return percentage from the prediction agent's string output.
    
    Args:
        prediction_str: String output from prediction agent
        
    Returns:
        float: Predicted return as a percentage (e.g., 2.5 for +2.5%)
    """
    try:
        # Look for pattern like "Predicted Return for Next Day: +2.50%"
        match = re.search(r'Predicted Return.*?:\s*([+-]?\d+\.\d+)%', prediction_str)
        if match:
            return float(match.group(1))
    except Exception:
        pass
    return 0.0

def _calculate_confidence(
    tech_analysis: Dict[str, Any],
    prediction: Any,
    sentiment_analysis: Optional[Dict[str, Any]] = None,
) -> Tuple[str, float, float]:
    """
    Calculate final decision, confidence, and position size based on weighted indicators.

    Args:
        tech_analysis: Dictionary containing technical indicators
        prediction: String or dict containing ML prediction data
        sentiment_analysis: Optional dict containing FinBERT sentiment output

    Returns:
        tuple: (decision, confidence, position_size)
    """
    # Initialize base values
    decision = 'hold'
    confidence = 0.7  # Start with neutral confidence

    # Extract technical indicators
    sma_signal = tech_analysis.get('simple_signal', 'hold').lower()
    rsi = tech_analysis.get('rsi')
    macd_hist = tech_analysis.get('macd', {}).get('hist', 0)

    # Get sentiment score if available and error-free
    sentiment_score = None
    if isinstance(sentiment_analysis, dict) and 'error' not in sentiment_analysis:
        raw_score = sentiment_analysis.get('overall_score')
        if isinstance(raw_score, (int, float)):
            sentiment_score = float(raw_score)

    # Get ML prediction if available
    ml_return = 0.0
    if isinstance(prediction, str):
        ml_return = _extract_prediction_return(prediction)
    elif isinstance(prediction, dict) and 'prediction' in prediction:
        ml_return = float(prediction['prediction'])

    # Base decision on SMA signal (45% weight)
    if sma_signal == 'buy':
        decision = 'buy'
        confidence += 0.2 * WEIGHTS['sma']
    elif sma_signal == 'sell':
        decision = 'sell'
        confidence += 0.2 * WEIGHTS['sma']

    # Apply RSI overrides (20% weight)
    if rsi is not None:
        if decision == 'buy' and rsi > 75:  # Extreme overbought
            decision = 'sell'
            confidence += 0.3 * WEIGHTS['rsi']
        elif decision == 'buy' and rsi > 65:  # Approaching overbought
            decision = 'hold'
            confidence -= 0.15 * WEIGHTS['rsi']
        elif decision == 'sell' and rsi < 25:  # Extreme oversold
            decision = 'buy'
            confidence += 0.3 * WEIGHTS['rsi']
        elif decision == 'sell' and rsi < 35:  # Approaching oversold
            decision = 'hold'
            confidence -= 0.15 * WEIGHTS['rsi']

    # MACD confirmation (15% weight)
    if (decision == 'buy' and macd_hist > 0) or (decision == 'sell' and macd_hist < 0):
        confidence += 0.2 * WEIGHTS['macd']
    else:
        confidence -= 0.1 * WEIGHTS['macd']

    # Sentiment confirmation (10% weight)
    if sentiment_score is not None and abs(sentiment_score) > 0.2:
        if (sentiment_score > 0 and decision == 'buy') or (sentiment_score < 0 and decision == 'sell'):
            confidence += 0.2 * WEIGHTS['sentiment']
        elif decision in ('buy', 'sell'):
            confidence -= 0.15 * WEIGHTS['sentiment']

    # ML prediction influence (10% weight) — trigger at >= 0.5% daily return
    if abs(ml_return) >= 0.5:
        if (ml_return > 0 and decision == 'buy') or (ml_return < 0 and decision == 'sell'):
            confidence += 0.15 * WEIGHTS['ml']
        elif decision in ('buy', 'sell'):
            confidence -= 0.15 * WEIGHTS['ml']

    # Calculate position size based on confidence
    if confidence > 0.85:
        position_size = 1.0
    elif confidence > 0.7:
        position_size = 0.8
    elif confidence > 0.5:
        position_size = 0.6
    else:
        position_size = 0.3

    # Ensure confidence is within bounds
    confidence = max(0.0, min(1.0, confidence))

    return decision, confidence, position_size

@tool("give_stock_recommendation", return_direct=False)
def give_stock_recommendation(
    final_results: Dict[str, Any],
    investor_profile: Optional[Dict[str, Any]] = None,
) -> str:
    """
    Analyze stock data using a weighted decision framework and provide recommendations.

    The decision is based on:
    - SMA Crossover (45% weight)
    - RSI Levels (20% weight)
    - MACD Confirmation (15% weight)
    - News & Reddit Sentiment (10% weight)
    - ML Predictions (10% weight)

    Args:
        final_results: Dictionary containing analysis results for each ticker
        investor_profile: Optional investor risk tolerance / horizon metadata

    Returns:
        str: JSON string with structured_data and llm_analysis
    """
    try:
        recommendations = []

        for ticker, data in final_results.items():
            tech_analysis = data.get('technical_analysis', {})
            sentiment_data = data.get('sentiment_analysis', {})
            prediction = data.get('prediction_analysis', {})
            news_data = data.get('news_data', [])

            # Get the weighted decision
            decision, confidence, position_size = _calculate_confidence(
                tech_analysis, prediction, sentiment_data
            )

            # Extract ML prediction value for display
            ml_pred_value = 'N/A'
            if isinstance(prediction, str):
                ml_return = _extract_prediction_return(prediction)
                if 'Predicted Return' in prediction:
                    ml_pred_value = f"{ml_return:+.2f}"
            elif isinstance(prediction, dict) and 'prediction' in prediction:
                ml_pred_value = f"{prediction['prediction']:+.2f}"

            # Extract sentiment summary for display
            sentiment_label = 'N/A'
            sentiment_score = 'N/A'
            if isinstance(sentiment_data, dict) and 'error' not in sentiment_data:
                sentiment_label = sentiment_data.get('overall_sentiment', 'N/A')
                raw_score = sentiment_data.get('overall_score')
                if isinstance(raw_score, (int, float)):
                    sentiment_score = round(float(raw_score), 3)

            # Format the recommendation
            rec = {
                'ticker': ticker,
                'decision': decision.upper(),
                'confidence': round(confidence, 2),
                'position_size': position_size,
                'reasoning': {
                    'sma_signal': tech_analysis.get('simple_signal', 'N/A'),
                    'rsi': tech_analysis.get('rsi', 'N/A'),
                    'macd_hist': tech_analysis.get('macd', {}).get('hist', 'N/A'),
                    'sentiment_label': sentiment_label,
                    'sentiment_score': sentiment_score,
                    'ml_prediction': ml_pred_value
                },
                'news': news_data
            }
            recommendations.append(rec)

        profile_block = ""
        if isinstance(investor_profile, dict) and investor_profile:
            risk = investor_profile.get('risk_tolerance', 'not specified')
            horizon = investor_profile.get('investment_horizon', 'not specified')
            profile_block = (
                f"\nINVESTOR PROFILE:\n"
                f"- Risk Tolerance: {risk}\n"
                f"- Investment Horizon: {horizon}\n"
                f"Tailor position-sizing caveats and risk commentary to this profile without overriding the calculated signal.\n"
            )

        # Build LLM prompt with weighted framework
        prompt = f"""You are an AI portfolio analyst providing concise, evidence-based investment notes.

WEIGHTED DECISION FRAMEWORK:
- SMA Crossover (5 vs 20-day): 45% weight (Foundation signal)
- RSI Levels: 20% weight (Risk management with overrides)
- MACD Histogram: 15% weight (Trend confirmation)
- FinBERT News & Reddit Sentiment: 10% weight (Market sentiment confirmation)
- ML Prediction (PyTorch LSTM): 10% weight (Next-day return estimate; triggers at >= 0.5%)

RSI OVERRIDE RULES:
- RSI > 75: Extreme overbought -> Force SELL
- RSI > 65: Approaching overbought -> Force HOLD
- RSI < 25: Extreme oversold -> Force BUY
- RSI < 35: Approaching oversold -> Force HOLD
{profile_block}
For each stock, provide a comprehensive analysis in this format:

================================================================================
TICKER: [TICKER]
================================================================================

RECOMMENDATION: [BUY/SELL/HOLD]
   Confidence Level: [X]%
   Suggested Position Size: [X.X]x

TECHNICAL & SIGNAL BREAKDOWN:
--------------------------------------------------------------------------------

1. SMA CROSSOVER SIGNAL (45% Weight):
   [Explain the signal and trend context]

2. RSI ANALYSIS (20% Weight):
   [Explain RSI value and any overrides applied]

3. MACD CONFIRMATION (15% Weight):
   [Explain MACD histogram and momentum]

4. SENTIMENT ANALYSIS (10% Weight):
   [Explain FinBERT sentiment label/score from news and Reddit]

5. ML PREDICTION (10% Weight):
   [Explain the next-day LSTM return prediction and its limitations]

DECISION REASONING:
--------------------------------------------------------------------------------
[Synthesize all indicators clearly]

RECENT NEWS HEADLINES:
--------------------------------------------------------------------------------
[List the news headlines provided]


Now analyze the following stocks:

"""

        for rec in recommendations:
            ticker = rec['ticker']
            decision = rec['decision']
            confidence = rec['confidence']
            position_size = rec['position_size']
            reasoning = rec['reasoning']
            news = rec['news']

            prompt += f"\n{'='*80}\n"
            prompt += f"TICKER: {ticker}\n"
            prompt += f"CALCULATED RECOMMENDATION: {decision} (Confidence: {confidence:.0%}, Position Size: {position_size:.1f}x)\n\n"
            prompt += f"SIGNALS:\n"
            prompt += f"- SMA Signal: {reasoning['sma_signal']}\n"
            prompt += f"- RSI: {reasoning['rsi']}\n"
            prompt += f"- MACD Histogram: {reasoning['macd_hist']}\n"
            prompt += f"- Sentiment: {reasoning['sentiment_label']} (score: {reasoning['sentiment_score']})\n"
            prompt += f"- ML Prediction: {reasoning['ml_prediction']}%\n\n"
            
            if news and len(news) > 0:
                prompt += f"NEWS HEADLINES:\n"
                for i, news_item in enumerate(news[:5], 1):
                    prompt += f"{i}. {news_item['title']}\n"
                    prompt += f"   URL: {news_item['url']}\n"
                prompt += "\n"
            else:
                prompt += "NEWS: No recent news available\n\n"
        
        prompt += "\nProvide detailed, human-readable analysis for each stock following the format above. Be professional, insightful, and explain the reasoning clearly."
        
        # Invoke LLM
        response = llm.invoke(prompt)
        llm_text = response.content if hasattr(response, 'content') else str(response)
        
        # Return both structured data and LLM text
        return json.dumps({
            'structured_data': recommendations,
            'llm_analysis': llm_text
        })
        
    except Exception as e:
        return json.dumps({
            'structured_data': [],
            'llm_analysis': f"Error generating recommendations: {str(e)}"
        })