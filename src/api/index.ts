/**
 * HTTP clients, WebSocket adapters, and backend contract helpers for the trading API.
 */

export {
  fetchChartData,
  fetchLivePrice,
  getAITradingDecision,
  tradingHttp,
} from './tradingApi'
export type {
  AITradingDecisionResponse,
  ChartDataResponse,
  ChartPoint,
  LivePriceResponse,
} from './tradingApi'
