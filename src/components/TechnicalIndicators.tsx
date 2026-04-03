import { useMemo, type ReactElement } from 'react'

import type { ChartSeries } from '../hooks/useTradingDashboard'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

interface TechnicalIndicatorsProps {
  readonly chartData: ChartSeries
}

interface DerivedIndicators {
  readonly sma7: number
  readonly momentumPct: number
  readonly volatility: 'Low' | 'Med' | 'High'
  readonly trend: 'Bullish' | 'Bearish'
}

function deriveFromSeries(y: readonly number[]): DerivedIndicators {
  const n = y.length
  if (n === 0) {
    return {
      sma7: 0,
      momentumPct: 0,
      volatility: 'Med',
      trend: 'Bearish',
    }
  }

  const tail = Math.min(7, n)
  const slice = y.slice(-tail)
  const sma7 = slice.reduce((a, b) => a + b, 0) / slice.length

  const first = y[0] ?? 0
  const last = y[n - 1] ?? 0
  const momentumPct = first !== 0 ? ((last - first) / first) * 100 : 0

  const logReturns: number[] = []
  for (let i = 1; i < n; i += 1) {
    const prev = y[i - 1] ?? 1
    const cur = y[i] ?? prev
    if (prev > 0 && cur > 0) {
      logReturns.push(Math.log(cur / prev))
    }
  }
  const m = logReturns.length
  const mean = m > 0 ? logReturns.reduce((a, b) => a + b, 0) / m : 0
  const variance =
    m > 0 ? logReturns.reduce((s, r) => s + (r - mean) ** 2, 0) / m : 0
  const sigma = Math.sqrt(Math.max(variance, 0))

  let volatility: DerivedIndicators['volatility'] = 'Med'
  if (sigma < 0.0012) {
    volatility = 'Low'
  } else if (sigma > 0.0028) {
    volatility = 'High'
  }

  const trend: DerivedIndicators['trend'] = last >= first * 1.00005 ? 'Bullish' : 'Bearish'

  return { sma7, momentumPct, volatility, trend }
}

function fmtPrice(n: number): string {
  if (n >= 1000) {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  if (n >= 1) {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
  }
  return n.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 })
}

/**
 * High-density mock technical readouts derived from the visible price series.
 */
export function TechnicalIndicators({ chartData }: TechnicalIndicatorsProps): ReactElement {
  const ind = useMemo(() => deriveFromSeries(chartData.y), [chartData.y])

  const momPos = ind.momentumPct >= 0

  return (
    <div
      className={`mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 ${transitionSmooth}`}
      aria-label="Technical indicators"
    >
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 shadow-inner shadow-black/40">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-foreground-muted">
          7-Day SMA
        </p>
        <p className="font-mono text-sm font-semibold tabular-nums tracking-tight text-foreground">
          ${fmtPrice(ind.sma7)}
        </p>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 shadow-inner shadow-black/40">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-foreground-muted">
          Momentum
        </p>
        <p
          className={`font-mono text-sm font-semibold tabular-nums tracking-tight ${
            momPos ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {momPos ? '+' : ''}
          {ind.momentumPct.toFixed(2)}%
        </p>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 shadow-inner shadow-black/40">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-foreground-muted">
          Volatility Index
        </p>
        <p className="font-mono text-sm font-semibold tracking-tight text-foreground">
          <span
            className={
              ind.volatility === 'High'
                ? 'text-amber-400'
                : ind.volatility === 'Low'
                  ? 'text-sky-400'
                  : 'text-foreground'
            }
          >
            {ind.volatility}
          </span>
        </p>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 shadow-inner shadow-black/40">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-foreground-muted">
          Short-Term Trend
        </p>
        <p
          className={`font-mono text-sm font-semibold tracking-tight ${
            ind.trend === 'Bullish' ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {ind.trend}
        </p>
      </div>
    </div>
  )
}
