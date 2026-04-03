import { Search, Sparkles, Wallet } from 'lucide-react'
import { useState, type ReactElement } from 'react'

export interface NavbarProps {
  /** Opens the command palette (same as Ctrl/⌘ + K). */
  readonly onOpenCommandPalette?: () => void
}

function readIsApplePlatform(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }
  return (
    /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    navigator.platform.toUpperCase().includes('MAC')
  )
}

/**
 * Primary navigation bar: brand identity, live connection health, and portfolio snapshot.
 */
export function Navbar({ onOpenCommandPalette }: NavbarProps): ReactElement {
  const [isApple] = useState(() => readIsApplePlatform())

  return (
    <header className="border-b border-white/[0.06] bg-surface/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] shadow-lg shadow-black/20">
            <Sparkles className="h-4 w-4 text-accent-active" aria-hidden />
          </div>
          <div className="min-w-0">
            <span className="text-[15px] font-semibold tracking-tight text-foreground sm:text-base">
              TradePilot AI
            </span>
          </div>

          {onOpenCommandPalette ? (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="ml-1 hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] py-1.5 pl-2.5 pr-2 text-left text-xs text-foreground-muted shadow-inner shadow-black/20 transition hover:border-accent-active/35 hover:bg-white/[0.07] hover:text-foreground sm:ml-3 sm:flex"
              title="Search commands"
            >
              <Search className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden />
              <span className="hidden font-medium text-foreground/90 lg:inline">Commands</span>
              <kbd className="ml-auto hidden items-center gap-0.5 rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-foreground-muted lg:inline">
                {isApple ? (
                  <>
                    <span className="opacity-90">⌘</span>K
                  </>
                ) : (
                  <>Ctrl+K</>
                )}
              </kbd>
            </button>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 sm:gap-6">
          {onOpenCommandPalette ? (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-foreground-muted transition hover:border-accent-active/35 hover:text-foreground sm:hidden"
              aria-label="Open command palette"
              title="Commands"
            >
              <Search className="h-4 w-4" />
            </button>
          ) : null}

          <div
            className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 shadow-inner shadow-black/20"
            title="Streaming market data connection"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-buy opacity-60"
                aria-hidden
              />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-buy shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            </span>
            <span className="text-xs font-medium tracking-wide text-foreground-muted">
              Live Connection
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] to-transparent px-4 py-2 shadow-lg shadow-black/30">
            <Wallet className="h-4 w-4 text-foreground-muted" aria-hidden />
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground-muted">
                Portfolio Value
              </p>
              <p className="font-mono text-sm font-semibold tabular-nums tracking-tight text-foreground sm:text-base">
                $10,000
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
