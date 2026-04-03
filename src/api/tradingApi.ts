/**
 * Trading API client — wire these functions to the FastAPI backend when ready.
 *
 * Backend team: set `VITE_API_BASE` in `.env` (e.g. `http://localhost:8000`) and replace
 * the mock implementations below with real `axios` calls to your routes. Keep response
 * shapes aligned with the interfaces so the UI stays type-safe.
 */
import axios, { type AxiosInstance } from 'axios'

import type { AIDecision } from '../@types/ai'
import type { TradingSymbol } from '../@types/trading'
import { MOCK_BASE_PRICE_USD } from '../constants/markets'

/** Base URL for FastAPI; set `VITE_API_BASE` in `.env` (e.g. http://localhost:8000). */
const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8000'

/**
 * Shared axios instance with JSON defaults. Add auth interceptors here when the API requires tokens.
 */
export const tradingHttp: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
})

// --- Response contracts (align these with your Pydantic models) ---

export interface LivePriceResponse {
  readonly symbol: TradingSymbol
  readonly price_usd: number
  readonly timestamp_iso: string
}

export interface ChartPoint {
  readonly index: number
  readonly price_usd: number
}

export interface ChartDataResponse {
  readonly symbol: TradingSymbol
  readonly points: readonly ChartPoint[]
}

export interface AITradingDecisionResponse {
  readonly symbol: TradingSymbol
  readonly decision: AIDecision
  readonly reasoning: string
  readonly model_version?: string
}

/**
 * Fetches the latest mid price for a symbol.
 *
 * Backend: e.g. `GET /api/v1/market/price?symbol=BTC` or `/prices/{symbol}` — point `tradingHttp`
 * at your route and return JSON matching `LivePriceResponse`.
 */
export async function fetchLivePrice(coin: TradingSymbol): Promise<LivePriceResponse> {
  // Example once FastAPI exists:
  // const { data } = await tradingHttp.get<LivePriceResponse>(`/api/v1/market/price`, {
  //   params: { symbol: coin },
  // })
  // return data
  void tradingHttp
  return Promise.resolve({
    symbol: coin,
    price_usd: MOCK_BASE_PRICE_USD[coin],
    timestamp_iso: new Date().toISOString(),
  })
}

/**
 * Fetches historical or recent series for charting.
 *
 * Backend: e.g. `GET /api/v1/market/chart?symbol=BTC&resolution=1m` — return `ChartDataResponse`.
 */
export async function fetchChartData(coin: TradingSymbol): Promise<ChartDataResponse> {
  // const { data } = await tradingHttp.get<ChartDataResponse>(`/api/v1/market/chart`, {
  //   params: { symbol: coin },
  // })
  // return data
  const base = MOCK_BASE_PRICE_USD[coin]
  const points: ChartPoint[] = Array.from({ length: 48 }, (_, i) => ({
    index: i,
    price_usd: base * (1 + Math.sin(i / 5) * 0.004) + i * base * 0.00008,
  }))
  return Promise.resolve({ symbol: coin, points })
}

/**
 * Invokes the AI agent / inference endpoint.
 *
 * Backend: e.g. `POST /api/v1/agent/decision` with body `{ "symbol": "BTC" }` — return `AITradingDecisionResponse`.
 */
export async function getAITradingDecision(coin: TradingSymbol): Promise<AITradingDecisionResponse> {
  // const { data } = await tradingHttp.post<AITradingDecisionResponse>(`/api/v1/agent/decision`, {
  //   symbol: coin,
  // })
  // return data
  return Promise.resolve({
    symbol: coin,
    decision: 'HOLD',
    reasoning: 'Placeholder until the FastAPI agent endpoint is connected.',
    model_version: 'mock',
  })
}
