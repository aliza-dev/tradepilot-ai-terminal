import type { TradingSymbol } from '../@types/trading'

/** Canonical order for selectors, command palette, and compare rotation. */
export const TRADING_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'ADA', 'XRP'] as const satisfies readonly TradingSymbol[]

/** Reference USD levels for mock prices (hook + API stubs). */
export const MOCK_BASE_PRICE_USD: Record<TradingSymbol, number> = {
  BTC: 67234.52,
  ETH: 3456.78,
  SOL: 142.31,
  BNB: 612.45,
  ADA: 0.4682,
  XRP: 0.5234,
}

export interface CoinOptionMeta {
  readonly symbol: TradingSymbol
  readonly name: string
  /** Display glyph (Unicode / emoji-style). */
  readonly glyph: string
  readonly glyphClass: string
  readonly iconRing: string
}

/** Rich labels for premium dropdown rows. */
export const COIN_OPTION_META: Record<TradingSymbol, CoinOptionMeta> = {
  BTC: {
    symbol: 'BTC',
    name: 'Bitcoin',
    glyph: '₿',
    glyphClass: 'text-amber-300',
    iconRing: 'border-amber-500/35 bg-amber-500/10 shadow-[0_0_16px_-6px_rgba(245,158,11,0.45)]',
  },
  ETH: {
    symbol: 'ETH',
    name: 'Ethereum',
    glyph: 'Ξ',
    glyphClass: 'text-indigo-300',
    iconRing: 'border-indigo-500/35 bg-indigo-500/10 shadow-[0_0_16px_-6px_rgba(99,102,241,0.45)]',
  },
  SOL: {
    symbol: 'SOL',
    name: 'Solana',
    glyph: '◎',
    glyphClass: 'text-violet-300',
    iconRing: 'border-violet-500/35 bg-violet-500/10 shadow-[0_0_16px_-6px_rgba(139,92,246,0.45)]',
  },
  BNB: {
    symbol: 'BNB',
    name: 'Binance Coin',
    glyph: '◆',
    glyphClass: 'text-amber-200',
    iconRing: 'border-amber-400/40 bg-amber-400/10 shadow-[0_0_16px_-6px_rgba(251,191,36,0.4)]',
  },
  ADA: {
    symbol: 'ADA',
    name: 'Cardano',
    glyph: '₳',
    glyphClass: 'text-sky-300',
    iconRing: 'border-sky-500/35 bg-sky-500/10 shadow-[0_0_16px_-6px_rgba(14,165,233,0.4)]',
  },
  XRP: {
    symbol: 'XRP',
    name: 'Ripple',
    glyph: '✕',
    glyphClass: 'text-slate-200',
    iconRing: 'border-slate-500/35 bg-slate-500/10 shadow-[0_0_16px_-6px_rgba(148,163,184,0.4)]',
  },
}

export function coinMeta(symbol: TradingSymbol): CoinOptionMeta {
  return COIN_OPTION_META[symbol]
}
