import type { AIDecision } from './ai'

/** Single row in the AI trade history audit trail (mock or API-backed). */
export interface TradeHistoryEntry {
  readonly id: string
  /** Display time (local). */
  readonly timeLabel: string
  /** e.g. BTC/USD */
  readonly assetLabel: string
  readonly action: AIDecision
  readonly price: number
  /** Short excerpt for table cells; full text may exist elsewhere. */
  readonly reasoningSummary: string
}
