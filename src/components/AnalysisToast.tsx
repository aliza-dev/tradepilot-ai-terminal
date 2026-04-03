import { CheckCircle2, X } from 'lucide-react'
import { useEffect, type ReactElement } from 'react'

export interface AnalysisToastProps {
  /** Visible message; when null the toast is not rendered. */
  readonly message: string | null
  readonly onDismiss: () => void
  /** Auto-hide duration in ms. */
  readonly durationMs?: number
}

/**
 * Lightweight toast for agent completion; fixed position so it clears the chart chrome.
 */
export function AnalysisToast({
  message,
  onDismiss,
  durationMs = 4500,
}: AnalysisToastProps): ReactElement | null {
  useEffect(() => {
    if (message === null) {
      return
    }
    const id = window.setTimeout(() => {
      onDismiss()
    }, durationMs)
    return () => window.clearTimeout(id)
  }, [message, onDismiss, durationMs])

  if (message === null) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[100] flex w-[min(92vw,420px)] -translate-x-1/2 items-start gap-3 rounded-xl border border-white/[0.12] bg-surface-elevated/95 px-4 py-3 shadow-2xl shadow-black/60 backdrop-blur-xl"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-buy" aria-hidden />
      <p className="flex-1 font-mono text-sm font-medium leading-snug text-foreground">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-lg p-1 text-foreground-muted transition hover:bg-white/10 hover:text-foreground"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
