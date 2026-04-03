import { useCallback, useEffect, useRef, startTransition, useState } from 'react'

import type { AIDecision } from '../@types/ai'
import type { TradeHistoryEntry } from '../@types/tradeHistory'
import type { TradingSymbol } from '../@types/trading'
import { MOCK_BASE_PRICE_USD, TRADING_SYMBOLS } from '../constants/markets'

/** Per-coin reference levels used to seed mock price paths (USD). */
const BASE_PRICE_USD = MOCK_BASE_PRICE_USD

/** Intraday mock volatility by asset (random-walk step scale). */
const VOLATILITY_BY_SYMBOL: Record<TradingSymbol, number> = {
  BTC: 0.0009,
  ETH: 0.0012,
  SOL: 0.0018,
  BNB: 0.0014,
  ADA: 0.0022,
  XRP: 0.002,
}

const CHART_POINTS = 72

/**
 * Builds a short random-walk OHLC series around the asset's reference price.
 * `y` duplicates close prices for line charts and indicators.
 */
function generateMockSeries(symbol: TradingSymbol): {
  currentPrice: number
  chartData: ChartSeries
} {
  const anchor = BASE_PRICE_USD[symbol]
  const x = Array.from({ length: CHART_POINTS }, (_, i) => i)
  const volatility = VOLATILITY_BY_SYMBOL[symbol]

  const open: number[] = []
  const high: number[] = []
  const low: number[] = []
  const close: number[] = []
  const y: number[] = []

  let prevClose = anchor * (0.997 + Math.random() * 0.006)

  for (let i = 0; i < CHART_POINTS; i += 1) {
    const o = prevClose
    const shock = (Math.random() - 0.5) * 2 * volatility
    const c = o * (1 + shock)
    const wickScale = volatility * 3 * Math.random() * o
    const h = Math.max(o, c) + wickScale
    const l = Math.min(o, c) - wickScale

    open.push(o)
    high.push(h)
    low.push(l)
    close.push(c)
    y.push(c)
    prevClose = c
  }

  const currentPrice = close[close.length - 1] ?? anchor

  return {
    currentPrice,
    chartData: { x, y, open, high, low, close },
  }
}

function pickRandomDecision(): AIDecision {
  const outcomes: AIDecision[] = ['BUY', 'SELL', 'HOLD']
  return outcomes[Math.floor(Math.random() * outcomes.length)]!
}

/** Mock classifier confidence in percent (inclusive range). */
function randomConfidenceScore(): number {
  return 60 + Math.floor(Math.random() * 40)
}

/**
 * Produces a concise, institutional-style rationale (legacy one-liner; seed history).
 */
function buildReasoning(decision: AIDecision, symbol: TradingSymbol): string {
  const pair = `${symbol}-USD`
  switch (decision) {
    case 'BUY':
      return (
        `Order-book imbalance and short-term momentum on ${pair} skew positive versus our baseline regime model. ` +
        `Risk controls allow a scaled entry while funding and liquidation clusters remain within tolerance.`
      )
    case 'SELL':
      return (
        `Volatility-adjusted signals suggest near-term mean reversion risk is elevated for ${pair} relative to inventory targets. ` +
        `Reducing exposure preserves capital efficiency until spread and depth conditions improve.`
      )
    case 'HOLD':
      return (
        `Signal agreement across features is below the deployment threshold for ${pair}, indicating a marginal edge only. ` +
        `We defer action to avoid churn until confirmation strengthens on volume and microstructure metrics.`
      )
  }
}

/** Deterministic mock risk budget as a percent string (e.g. "5.2"). */
function mockRiskNotionalPct(symbol: TradingSymbol, decision: AIDecision): string {
  let h = decision === 'BUY' ? 11 : decision === 'SELL' ? 23 : 37
  for (let i = 0; i < symbol.length; i += 1) {
    h = (h * 31 + symbol.charCodeAt(i)) % 997
  }
  const raw = 3 + (h % 50) / 10
  return raw.toFixed(1)
}

/**
 * Multi-agent swarm narrative shown in the decision panel (Quant → Risk → Execution).
 */
function buildSwarmNarrative(
  decision: AIDecision,
  symbol: TradingSymbol,
  priceAtSignal: number,
): string {
  const pair = `${symbol}-USD`
  const riskPct = mockRiskNotionalPct(symbol, decision)
  const priceStr = priceAtSignal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const analyst =
    decision === 'BUY'
      ? `Momentum and microstructure on ${pair} align: bid-side depth is building and short-term trend strength exceeds our baseline threshold.`
      : decision === 'SELL'
        ? `Technicals and order-flow show distribution into strength; liquidity overhead suggests fading rallies within the current session range.`
        : `Order book and technicals are two-sided on ${pair}; edge versus noise is below the minimum conviction bar for deployment.`

  const risk =
    decision === 'HOLD'
      ? `Stress scenarios and max drawdown limits argue for flat exposure until signal coherence improves; no VaR extension requested.`
      : `Maximum drawdown and liquidation-gap analysis permit sizing up to ${riskPct}% of notional; exposure stays inside desk policy and tail-risk caps.`

  const execution =
    decision === 'HOLD'
      ? `Synthesizing inputs: Analyst and Risk do not yet agree on a scalable edge — holding until consensus strengthens or invalidation is clear.`
      : decision === 'BUY'
        ? `Analyst signaled BUY; Risk adjusted size to ${riskPct}% to limit tail exposure. Targeting optimal entry near $${priceStr} with staged fills and policy-compliant protective levels.`
        : `Analyst signaled SELL; Risk reduced risk budget to ${riskPct}% notional to cap gap risk. Execution favors scaling out of strength near $${priceStr} while liquidity is available.`

  return `[Quant Analyst] ${analyst}\n\n[Risk Management] ${risk}\n\n[Execution] ${execution}`
}

const TP_PCT = 0.05
const SL_PCT = 0.02

function riskLevelsForDecision(
  decision: AIDecision,
  priceAtSignal: number,
): { takeProfitPrice: number | null; stopLossPrice: number | null } {
  if (decision === 'HOLD') {
    return { takeProfitPrice: null, stopLossPrice: null }
  }
  if (decision === 'BUY') {
    return {
      takeProfitPrice: priceAtSignal * (1 + TP_PCT),
      stopLossPrice: priceAtSignal * (1 - SL_PCT),
    }
  }
  return {
    takeProfitPrice: priceAtSignal * (1 - TP_PCT),
    stopLossPrice: priceAtSignal * (1 + SL_PCT),
  }
}

function summarizeReasoning(text: string, max = 100): string {
  const compact = text.replace(/\s+/g, ' ').trim()
  if (compact.length <= max) {
    return compact
  }
  return `${compact.slice(0, max - 1)}…`
}

function seedTradeHistory(): TradeHistoryEntry[] {
  const fmt = (msAgo: number) =>
    new Date(Date.now() - msAgo).toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  return [
    {
      id: 'seed-btc-1',
      timeLabel: fmt(5 * 3600000),
      assetLabel: 'BTC/USD',
      action: 'BUY',
      price: 66842.15,
      reasoningSummary: summarizeReasoning(
        buildReasoning('BUY', 'BTC'),
        110,
      ),
    },
    {
      id: 'seed-eth-1',
      timeLabel: fmt(2.5 * 3600000),
      assetLabel: 'ETH/USD',
      action: 'SELL',
      price: 3421.88,
      reasoningSummary: summarizeReasoning(
        buildReasoning('SELL', 'ETH'),
        110,
      ),
    },
    {
      id: 'seed-sol-1',
      timeLabel: fmt(45 * 60000),
      assetLabel: 'SOL/USD',
      action: 'HOLD',
      price: 141.05,
      reasoningSummary: summarizeReasoning(
        buildReasoning('HOLD', 'SOL'),
        110,
      ),
    },
    {
      id: 'seed-bnb-1',
      timeLabel: fmt(18 * 60000),
      assetLabel: 'BNB/USD',
      action: 'BUY',
      price: 608.2,
      reasoningSummary: summarizeReasoning(
        buildReasoning('BUY', 'BNB'),
        110,
      ),
    },
    {
      id: 'seed-ada-1',
      timeLabel: fmt(12 * 60000),
      assetLabel: 'ADA/USD',
      action: 'SELL',
      price: 0.471,
      reasoningSummary: summarizeReasoning(
        buildReasoning('SELL', 'ADA'),
        110,
      ),
    },
    {
      id: 'seed-xrp-1',
      timeLabel: fmt(6 * 60000),
      assetLabel: 'XRP/USD',
      action: 'HOLD',
      price: 0.5198,
      reasoningSummary: summarizeReasoning(
        buildReasoning('HOLD', 'XRP'),
        110,
      ),
    },
  ]
}

/** OHLC + close series for Plotly line and candlestick traces. `y` matches `close`. */
export interface ChartSeries {
  readonly x: number[]
  /** Close prices (same as `close`; used by line mode and technical indicators). */
  readonly y: number[]
  readonly open: number[]
  readonly high: number[]
  readonly low: number[]
  readonly close: number[]
}

export interface UseTradingDashboardResult {
  readonly selectedCoin: TradingSymbol
  readonly setSelectedCoin: (coin: TradingSymbol) => void
  readonly currentPrice: number
  readonly chartData: ChartSeries
  /** Secondary symbol for compare-mode chart (mock series). */
  readonly compareCoin: TradingSymbol
  readonly setCompareCoin: (coin: TradingSymbol) => void
  readonly comparePrice: number
  readonly compareChartData: ChartSeries
  readonly aiDecision: AIDecision | null
  readonly aiReasoning: string
  /** Mock confidence 60–99; null until a run completes. */
  readonly confidenceScore: number | null
  /** Risk levels from last BUY/SELL signal price (mock); null if HOLD or no run yet. */
  readonly takeProfitPrice: number | null
  readonly stopLossPrice: number | null
  readonly isAILoading: boolean
  readonly runAIAgent: () => void
  /** Newest-first audit log of mock agent runs (swap for API-backed history later). */
  readonly tradeHistory: readonly TradeHistoryEntry[]
}

interface MarketSnapshot {
  readonly currentPrice: number
  readonly chartData: ChartSeries
}

/**
 * Centralized mock state for the dashboard: market snapshot, chart payload, and agent output.
 * Replace `runAIAgent` internals with API calls when the backend is available.
 */
export function useTradingDashboard(): UseTradingDashboardResult {
  const [selectedCoin, setSelectedCoin] = useState<TradingSymbol>('BTC')
  const [market, setMarket] = useState<MarketSnapshot>(() => {
    const snapshot = generateMockSeries('BTC')
    return { currentPrice: snapshot.currentPrice, chartData: snapshot.chartData }
  })
  const [compareCoin, setCompareCoin] = useState<TradingSymbol>('ETH')
  const [compareMarket, setCompareMarket] = useState<MarketSnapshot>(() => {
    const snapshot = generateMockSeries('ETH')
    return { currentPrice: snapshot.currentPrice, chartData: snapshot.chartData }
  })
  const [aiDecision, setAiDecision] = useState<AIDecision | null>(null)
  const [aiReasoning, setAiReasoning] = useState('')
  const [confidenceScore, setConfidenceScore] = useState<number | null>(null)
  const [takeProfitPrice, setTakeProfitPrice] = useState<number | null>(null)
  const [stopLossPrice, setStopLossPrice] = useState<number | null>(null)
  const [isAILoading, setIsAILoading] = useState(false)
  const [tradeHistory, setTradeHistory] = useState<TradeHistoryEntry[]>(seedTradeHistory)

  const loadTimeoutRef = useRef<number | null>(null)
  const skipInitialCoinEffect = useRef(true)
  const skipInitialCompareEffect = useRef(true)
  const marketRef = useRef(market)

  useEffect(() => {
    marketRef.current = market
  }, [market])

  /**
   * Regenerates mock `currentPrice` and `chartData` when the user changes coin.
   * Updates are wrapped in `startTransition` so the effect does not synchronously set state
   * (avoids cascading renders under the React 19 `set-state-in-effect` lint rule).
   */
  useEffect(() => {
    if (skipInitialCoinEffect.current) {
      skipInitialCoinEffect.current = false
      return
    }
    const snapshot = generateMockSeries(selectedCoin)
    startTransition(() => {
      setMarket({ currentPrice: snapshot.currentPrice, chartData: snapshot.chartData })
    })
  }, [selectedCoin])

  /**
   * Regenerates mock compare series when `compareCoin` changes (mirrors primary market).
   */
  useEffect(() => {
    if (skipInitialCompareEffect.current) {
      skipInitialCompareEffect.current = false
      return
    }
    const snapshot = generateMockSeries(compareCoin)
    startTransition(() => {
      setCompareMarket({ currentPrice: snapshot.currentPrice, chartData: snapshot.chartData })
    })
  }, [compareCoin])

  /** Keep primary and compare symbols distinct for side-by-side charts. */
  useEffect(() => {
    if (compareCoin !== selectedCoin) {
      return
    }
    const rotated = TRADING_SYMBOLS.find((c) => c !== selectedCoin)
    if (rotated) {
      startTransition(() => {
        setCompareCoin(rotated)
      })
    }
  }, [selectedCoin, compareCoin])

  useEffect(() => {
    return () => {
      if (loadTimeoutRef.current !== null) {
        window.clearTimeout(loadTimeoutRef.current)
      }
    }
  }, [])

  const runAIAgent = useCallback(() => {
    if (isAILoading) {
      return
    }
    setIsAILoading(true)
    setConfidenceScore(null)
    setTakeProfitPrice(null)
    setStopLossPrice(null)
    if (loadTimeoutRef.current !== null) {
      window.clearTimeout(loadTimeoutRef.current)
    }
    loadTimeoutRef.current = window.setTimeout(() => {
      const decision = pickRandomDecision()
      const priceAtSignal = marketRef.current.currentPrice
      const reasoning = buildSwarmNarrative(decision, selectedCoin, priceAtSignal)
      const score = randomConfidenceScore()
      const risk = riskLevelsForDecision(decision, priceAtSignal)
      setTakeProfitPrice(risk.takeProfitPrice)
      setStopLossPrice(risk.stopLossPrice)
      setAiDecision(decision)
      setAiReasoning(reasoning)
      setConfidenceScore(score)
      setTradeHistory((prev) => {
        const entry: TradeHistoryEntry = {
          id:
            typeof crypto !== 'undefined' && 'randomUUID' in crypto
              ? crypto.randomUUID()
              : `trade-${Date.now()}`,
          timeLabel: new Date().toLocaleString(undefined, {
            dateStyle: 'short',
            timeStyle: 'medium',
          }),
          assetLabel: `${selectedCoin}/USD`,
          action: decision,
          price: priceAtSignal,
          reasoningSummary: summarizeReasoning(reasoning, 110),
        }
        return [entry, ...prev].slice(0, 50)
      })
      setIsAILoading(false)
      loadTimeoutRef.current = null
    }, 2500)
  }, [isAILoading, selectedCoin])

  return {
    selectedCoin,
    setSelectedCoin,
    currentPrice: market.currentPrice,
    chartData: market.chartData,
    compareCoin,
    setCompareCoin,
    comparePrice: compareMarket.currentPrice,
    compareChartData: compareMarket.chartData,
    aiDecision,
    aiReasoning,
    confidenceScore,
    takeProfitPrice,
    stopLossPrice,
    isAILoading,
    runAIAgent,
    tradeHistory,
  }
}
