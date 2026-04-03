import type { HTMLAttributes, ReactElement } from 'react'

const SKELETON_SURFACE =
  'animate-pulse rounded-lg bg-gradient-to-br from-slate-800/90 via-slate-700/35 to-slate-800/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_0_28px_-12px_rgba(148,163,184,0.14)]'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Visually hidden label for screen readers. */
  readonly label?: string
}

/**
 * Base pulse block — dark slate shimmer suitable for trading terminals.
 */
export function Skeleton({ className = '', label = 'Loading', ...rest }: SkeletonProps): ReactElement {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={`${SKELETON_SURFACE} ${className}`}
      {...rest}
    />
  )
}

/**
 * Full chart panel placeholder (header + plot area) aligned with `MarketChart` layout.
 */
export function SkeletonMarketChart(): ReactElement {
  return (
    <section className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] via-transparent to-transparent p-5 shadow-2xl shadow-black/50 backdrop-blur-xl sm:min-h-[480px] lg:min-h-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-3 w-28" label="Loading price label" />
          <Skeleton className="h-10 w-full max-w-[220px] sm:h-12" label="Loading price value" />
        </div>
        <div className="space-y-2 text-right">
          <Skeleton className="ml-auto h-3 w-16" label="Loading session label" />
          <Skeleton className="ml-auto h-4 w-24" label="Loading session meta" />
        </div>
      </div>
      <div className="relative min-h-[280px] flex-1">
        <Skeleton
          className="h-full min-h-[260px] w-full rounded-xl"
          label="Loading chart"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-px w-3/5 max-w-md bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      </div>
    </section>
  )
}

/**
 * AI decision card body: badge row, gauge band, reasoning lines.
 */
export function SkeletonDecisionPanel(): ReactElement {
  return (
    <div className="space-y-4" role="status" aria-busy="true" aria-label="Loading AI analysis">
      <div>
        <Skeleton className="mb-2 h-3 w-20" label="Loading decision label" />
        <Skeleton className="h-9 w-28 rounded-md" label="Loading decision badge" />
      </div>
      <div className="border-t border-white/[0.06] pt-4">
        <Skeleton className="mx-auto mb-2 h-3 w-28" label="Loading confidence label" />
        <Skeleton className="mx-auto h-20 w-[132px] rounded-2xl" label="Loading confidence gauge" />
      </div>
      <div>
        <Skeleton className="mb-2 h-3 w-24" label="Loading reasoning label" />
        <div className="space-y-2 rounded-xl border border-dashed border-white/[0.08] bg-black/15 p-3">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-[95%]" />
          <Skeleton className="h-3 w-[88%]" />
        </div>
      </div>
    </div>
  )
}
