import { useEffect, useRef, useState, startTransition, type ReactElement } from 'react'

export interface ConfidenceGaugeProps {
  /** Latest model confidence (0–100); null before any completed run. */
  readonly targetScore: number | null
  /** While true, the dial resets to zero. */
  readonly isLoading: boolean
}

const ARC_LEN = 119.38
const R = 38
const CX = 60
const CY = 58

/** Arc path: upper semicircle, left → right. */
const ARC_PATH = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`

function gaugeColors(score: number): { stroke: string; glow: string; label: string } {
  if (score > 90) {
    return {
      stroke: '#fde047',
      glow: 'rgba(253, 224, 71, 0.65)',
      label: 'text-yellow-300',
    }
  }
  if (score >= 75) {
    return {
      stroke: '#4ade80',
      glow: 'rgba(74, 222, 128, 0.45)',
      label: 'text-emerald-400',
    }
  }
  return {
    stroke: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.4)',
    label: 'text-amber-400',
  }
}

/**
 * Half-circle SVG meter with smooth fill animation and tiered neon coloring.
 */
export function ConfidenceGauge({ targetScore, isLoading }: ConfidenceGaugeProps): ReactElement {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (isLoading) {
      startTransition(() => setDisplay(0))
      return
    }
    if (targetScore === null) {
      startTransition(() => setDisplay(0))
      return
    }

    const start = performance.now()
    const duration = 950
    const to = Math.min(100, Math.max(0, targetScore))

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      setDisplay(Math.round(eased * to))
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [isLoading, targetScore])

  const pct = display / 100
  const offset = ARC_LEN * (1 - pct)
  const colors = gaugeColors(display)
  const showDash = targetScore !== null || isLoading
  const emptyState = targetScore === null && !isLoading

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-foreground-muted">
        AI confidence
      </p>
      <div className="relative mx-auto w-[132px]">
        <svg
          viewBox="0 0 120 72"
          className="h-[72px] w-full overflow-visible"
          role="img"
          aria-valuenow={emptyState ? undefined : display}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={emptyState ? 'Confidence not available' : `Confidence ${display} percent`}
        >
          <path
            d={ARC_PATH}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {showDash ? (
            <path
              d={ARC_PATH}
              fill="none"
              stroke={colors.stroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={ARC_LEN}
              strokeDashoffset={emptyState ? ARC_LEN : offset}
              className="transition-[stroke] duration-300"
              style={{
                filter: `drop-shadow(0 0 10px ${colors.glow})`,
              }}
            />
          ) : null}
        </svg>
        <div
          className={`pointer-events-none absolute left-1/2 top-[52px] -translate-x-1/2 text-center ${
            emptyState ? 'text-foreground-muted' : colors.label
          }`}
        >
          <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight drop-shadow-sm">
            {emptyState ? '—' : `${display}%`}
          </span>
        </div>
      </div>
    </div>
  )
}
