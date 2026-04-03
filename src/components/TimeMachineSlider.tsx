import { Clock3 } from 'lucide-react'
import { useMemo, type ReactElement } from 'react'

import type { TradingSymbol } from '../@types/trading'
import {
  formatBacktestPnlLabel,
  simulatedCalendarDate,
  TIME_MACHINE_DAYS,
} from '../utils/timeMachine'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

export interface TimeMachineSliderProps {
  readonly dayIndex: number
  readonly onDayChange: (dayIndex: number) => void
  readonly symbol: TradingSymbol
}

/**
 * “Time Machine” scrubber: last 30 days with mock backtest PnL badge (demo only).
 */
export function TimeMachineSlider({ dayIndex, onDayChange, symbol }: TimeMachineSliderProps): ReactElement {
  const dateLabel = useMemo(() => {
    const d = simulatedCalendarDate(dayIndex)
    return d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }, [dayIndex])

  const pnl = useMemo(() => formatBacktestPnlLabel(dayIndex, symbol), [dayIndex, symbol])

  return (
    <div
      className={`mb-4 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] via-transparent to-indigo-500/[0.04] p-4 shadow-inner shadow-black/30 backdrop-blur-md ${transitionSmooth}`}
    >
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-black/25">
            <Clock3 className="h-4 w-4 text-accent-active" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
              Time Machine
            </p>
            <p
              className={`truncate font-mono text-base font-medium tabular-nums tracking-tight text-foreground transition-opacity duration-200 ease-out sm:text-lg ${transitionSmooth}`}
              key={dateLabel}
            >
              {dateLabel}
            </p>
          </div>
        </div>
        <div
          className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-xs font-semibold tabular-nums tracking-tight shadow-lg ${transitionSmooth} ${
            pnl.positive
              ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300 shadow-[0_0_24px_-8px_rgba(16,185,129,0.55)]'
              : 'border-rose-500/40 bg-rose-500/12 text-rose-200 shadow-[0_0_24px_-8px_rgba(244,63,94,0.45)]'
          }`}
          title="Hypothetical backtest (mock)"
        >
          <span className="text-[10px] font-semibold uppercase tracking-wide text-foreground-muted/90">
            Backtest ·{' '}
          </span>
          {pnl.text}
        </div>
      </div>

      <label className="block">
        <span className="sr-only">Scrub simulated date over the last 30 days</span>
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-foreground-muted">
            −30d
          </span>
          <input
            type="range"
            min={0}
            max={TIME_MACHINE_DAYS - 1}
            step={1}
            value={dayIndex}
            onChange={(e) => onDayChange(Number(e.target.value))}
            className="time-machine-range h-2.5 flex-1"
          />
          <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-foreground-muted">
            Today
          </span>
        </div>
      </label>
    </div>
  )
}
