import { Flame } from 'lucide-react'
import { useMemo, type CSSProperties, type ReactElement } from 'react'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

const TOP_COINS = [
  'BTC',
  'ETH',
  'SOL',
  'ADA',
  'XRP',
  'DOGE',
  'AVAX',
  'LINK',
  'DOT',
  'MATIC',
  'ATOM',
  'LTC',
  'UNI',
  'ARB',
  'OP',
] as const

interface SentimentCell {
  readonly coin: string
  /** Intraday-style % move, roughly −10 … +10 (mock). */
  readonly change: number
  /** Relative size weight for block height (mock market-cap proxy). */
  readonly marketCapWeight: number
}

function generateMockCells(): SentimentCell[] {
  return TOP_COINS.map((coin) => ({
    coin,
    change: -10 + Math.random() * 20,
    marketCapWeight: 0.35 + Math.random() * 1.35,
  }))
}

function blockStyle(change: number, marketCapWeight: number): CSSProperties {
  const t = Math.min(1, Math.abs(change) / 10)
  const minH = 52 + marketCapWeight * 28

  if (change >= 0) {
    const light = 26 + t * 28
    return {
      minHeight: minH,
      background: `linear-gradient(155deg, 
        hsl(160 42% 11% / 0.96) 0%, 
        hsl(152 58% ${light}% / 0.98) 48%,
        hsl(145 52% ${Math.max(light - 6, 18)}% / 0.94) 100%)`,
      boxShadow: `inset 0 1px 0 hsl(152 55% ${42 + t * 18}% / 0.22), 0 8px 32px -12px hsl(152 60% 20% / 0.45)`,
    }
  }

  const light = 26 + t * 26
  return {
    minHeight: minH,
    background: `linear-gradient(155deg, 
      hsl(350 38% 11% / 0.96) 0%, 
      hsl(350 62% ${light}% / 0.95) 48%,
      hsl(348 55% ${Math.max(light - 8, 16)}% / 0.92) 100%)`,
    boxShadow: `inset 0 1px 0 hsl(350 55% ${40 + t * 16}% / 0.2), 0 8px 32px -12px hsl(350 55% 22% / 0.42)`,
  }
}

/**
 * Mock top-15 sentiment grid: green gradients for upside, red for downside (demo only).
 */
export function SentimentHeatmap(): ReactElement {
  const cells = useMemo(() => generateMockCells(), [])

  return (
    <section
      className={`w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] via-transparent to-emerald-950/[0.15] shadow-xl shadow-black/40 backdrop-blur-md ${transitionSmooth}`}
      aria-label="Market sentiment heatmap, mock data"
    >
      <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-black/30">
          <Flame className="h-4 w-4 text-accent-buy" aria-hidden />
        </span>
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Market Sentiment</h2>
          <p className="text-[11px] text-foreground-muted">
            Top 15 · mock intraday moves and relative weights
          </p>
        </div>
      </div>

      <div className="p-3 sm:p-3.5">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2 md:grid-cols-5 md:gap-2">
          {cells.map((cell) => {
            const pos = cell.change >= 0
            return (
              <div
                key={cell.coin}
                style={blockStyle(cell.change, cell.marketCapWeight)}
                className={`flex min-h-[4rem] flex-col justify-between rounded-lg border px-2 py-2 sm:min-h-0 ${transitionSmooth} ${
                  pos
                    ? 'border-emerald-500/25 hover:border-emerald-400/45'
                    : 'border-rose-500/25 hover:border-rose-400/45'
                } hover:z-10 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/50`}
              >
                <span className="font-mono text-[11px] font-bold leading-tight tracking-tight text-white/95 drop-shadow-sm sm:text-xs">
                  {cell.coin}
                </span>
                <span
                  className={`font-mono text-[10px] font-semibold tabular-nums leading-tight sm:text-[11px] ${pos ? 'text-emerald-100' : 'text-rose-100'}`}
                >
                  {cell.change >= 0 ? '+' : ''}
                  {cell.change.toFixed(1)}%
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
