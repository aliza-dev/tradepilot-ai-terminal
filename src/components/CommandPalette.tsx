import {
  Bitcoin,
  Bot,
  CircleDot,
  Coins,
  Gem,
  History,
  Layers,
  Search,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  startTransition,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
} from 'react'

import type { TradingSymbol } from '../@types/trading'
import { COIN_OPTION_META, TRADING_SYMBOLS } from '../constants/markets'

const COIN_PALETTE_ICONS: Record<TradingSymbol, LucideIcon> = {
  BTC: Bitcoin,
  ETH: Coins,
  SOL: Sparkles,
  BNB: Layers,
  ADA: Gem,
  XRP: CircleDot,
}

export interface CommandPaletteProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly selectedCoin: TradingSymbol
  readonly onSelectCoin: (coin: TradingSymbol) => void
  readonly onRunAIAgent: () => void
  readonly isAILoading: boolean
  /** Scroll/focus the trade history region into view. */
  readonly onViewTradeHistory: () => void
}

interface PaletteCommand {
  readonly id: string
  readonly label: string
  readonly hint?: string
  readonly keywords: readonly string[]
  readonly icon: LucideIcon
  readonly run: () => void
}

/**
 * VS Code / Linear-style command surface: fuzzy-ish search, keyboard nav, glass overlay.
 */
export function CommandPalette({
  open,
  onOpenChange,
  selectedCoin,
  onSelectCoin,
  onRunAIAgent,
  isAILoading,
  onViewTradeHistory,
}: CommandPaletteProps): ReactElement | null {
  const titleId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const prevOpen = useRef(open)

  const closePalette = useCallback(() => {
    setQuery('')
    setActiveIndex(0)
    onOpenChange(false)
  }, [onOpenChange])

  const commands = useMemo((): PaletteCommand[] => {
    const coinCommands: PaletteCommand[] = TRADING_SYMBOLS.map((sym) => {
      const meta = COIN_OPTION_META[sym]
      const nameLower = meta.name.toLowerCase()
      return {
        id: `coin-${sym.toLowerCase()}`,
        label: `Switch to ${meta.name} (${sym})`,
        hint: selectedCoin === sym ? 'Active' : undefined,
        keywords: [
          sym.toLowerCase(),
          nameLower,
          'switch',
          'coin',
          'pair',
          ...(sym === 'XRP' ? ['ripple'] : []),
          ...(sym === 'BNB' ? ['binance'] : []),
          ...(sym === 'ADA' ? ['cardano'] : []),
        ],
        icon: COIN_PALETTE_ICONS[sym],
        run: () => {
          onSelectCoin(sym)
          closePalette()
        },
      }
    })

    return [
      ...coinCommands,
      {
        id: 'run-agent',
        label: 'Run AI Agent',
        hint: isAILoading ? 'Running…' : undefined,
        keywords: ['ai', 'agent', 'inference', 'run', 'strategy', 'model'],
        icon: Bot,
        run: () => {
          if (!isAILoading) {
            onRunAIAgent()
          }
          closePalette()
        },
      },
      {
        id: 'history',
        label: 'View Trade History',
        keywords: ['history', 'trades', 'log', 'audit', 'table', 'past'],
        icon: History,
        run: () => {
          onViewTradeHistory()
          closePalette()
        },
      },
    ]
  }, [closePalette, isAILoading, onRunAIAgent, onSelectCoin, onViewTradeHistory, selectedCoin])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length === 0) {
      return commands
    }
    return commands.filter((cmd) => {
      const hay = [cmd.label, ...cmd.keywords, cmd.hint ?? ''].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [commands, query])

  /** Opening via Navbar resets search state (keyboard open path sets this in the handler). */
  useLayoutEffect(() => {
    if (open && !prevOpen.current) {
      startTransition(() => {
        setQuery('')
        setActiveIndex(0)
      })
    }
    prevOpen.current = open
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (open) {
          closePalette()
        } else {
          setQuery('')
          setActiveIndex(0)
          onOpenChange(true)
        }
        return
      }
      if (e.key === 'Escape' && open) {
        e.preventDefault()
        closePalette()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closePalette, onOpenChange, open])

  useEffect(() => {
    if (!open) {
      return
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  const runActive = useCallback(() => {
    const cmd = filtered[activeIndex]
    if (cmd) {
      cmd.run()
    }
  }, [activeIndex, filtered])

  const onPaletteKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      runActive()
    }
  }

  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex justify-center px-4 pt-[12vh] sm:pt-[15vh]"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close command palette"
        className="absolute inset-0 animate-backdrop-enter bg-black/55 backdrop-blur-sm"
        onClick={closePalette}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[201] flex max-h-[min(72vh,560px)] w-full max-w-xl animate-palette-enter flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-surface-elevated/85 shadow-2xl shadow-black/70 backdrop-blur-xl"
        onKeyDown={onPaletteKeyDown}
      >
        <div className="border-b border-white/[0.08] px-3 py-3">
          <p id={titleId} className="sr-only">
            Command palette
          </p>
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/25 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
            <input
              ref={inputRef}
              type="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Search commands…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActiveIndex(0)
              }}
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-foreground-muted outline-none"
            />
            <kbd className="hidden shrink-0 rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-foreground-muted sm:inline">
              Esc
            </kbd>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-foreground-muted">
            Commands
          </p>
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-foreground-muted">No matching commands.</p>
          ) : (
            <ul className="space-y-0.5" role="listbox">
              {filtered.map((cmd, index) => {
                const Icon = cmd.icon
                const active = index === activeIndex
                return (
                  <li key={cmd.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'bg-accent-active/20 text-foreground'
                          : 'text-foreground-muted hover:bg-white/[0.06] hover:text-foreground'
                      }`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => cmd.run()}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04]">
                        <Icon className="h-4 w-4 text-accent-active" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-foreground">{cmd.label}</span>
                        {cmd.hint ? (
                          <span className="text-xs text-foreground-muted">{cmd.hint}</span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-white/[0.06] px-3 py-2 text-[10px] text-foreground-muted">
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1 font-mono">↑</kbd>{' '}
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1 font-mono">↓</kbd> to
              navigate
            </span>
            <span>
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1 font-mono">Enter</kbd>{' '}
              to run
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}
