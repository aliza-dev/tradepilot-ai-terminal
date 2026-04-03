import { Brain, CheckCircle2, ChevronDown, Loader2, Zap } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
} from 'react'

import type { AIDecision } from '../@types/ai'
import type { TradingSymbol } from '../@types/trading'
import { COIN_OPTION_META, TRADING_SYMBOLS } from '../constants/markets'
import { useTypewriter } from '../hooks/useTypewriter'
import { playUIAudio } from '../utils/audio'
import { ConfidenceGauge } from './ConfidenceGauge'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

const menuTransition =
  'transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'

export interface SidebarPanelProps {
  readonly selectedCoin: TradingSymbol
  readonly onSelectedCoinChange: (coin: TradingSymbol) => void
  readonly runAIAgent: () => void
  readonly isAILoading: boolean
  readonly aiDecision: AIDecision | null
  readonly aiReasoning: string
  readonly confidenceScore: number | null
}

/** Large consensus badge — high-impact glow for swarm output. */
function consensusBadgeLargeClass(decision: AIDecision): string {
  switch (decision) {
    case 'BUY':
      return 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300 shadow-[0_0_48px_-8px_rgba(52,211,153,0.85),0_0_80px_-20px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]'
    case 'SELL':
      return 'border-rose-400/60 bg-rose-500/15 text-rose-300 shadow-[0_0_48px_-8px_rgba(251,113,133,0.85),0_0_80px_-20px_rgba(244,63,94,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]'
    case 'HOLD':
      return 'border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-[0_0_48px_-8px_rgba(251,191,36,0.75),0_0_80px_-20px_rgba(245,158,11,0.4),inset_0_1px_0_rgba(255,255,255,0.12)]'
  }
}

const SWARM_AGENTS = [
  {
    key: 'analyst',
    emoji: '🧠',
    title: 'Quant Analyst Agent',
    subtitle: 'Analyzing order books and technicals…',
  },
  {
    key: 'risk',
    emoji: '🛡️',
    title: 'Risk Management Agent',
    subtitle: 'Calculating maximum drawdown and exposure…',
  },
  {
    key: 'execution',
    emoji: '⚡',
    title: 'Execution Agent',
    subtitle: 'Synthesizing final optimal entry point…',
  },
] as const

/**
 * Right-hand control rail: instrument selection, agent execution, and decision transparency.
 */
export function SidebarPanel({
  selectedCoin,
  onSelectedCoinChange,
  runAIAgent,
  isAILoading,
  aiDecision,
  aiReasoning,
  confidenceScore,
}: SidebarPanelProps): ReactElement {
  const listId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  /** 0 = analyst active … 3 = all agents complete (still waiting on swarm timeout). */
  const [swarmStep, setSwarmStep] = useState(0)

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
  }, [])

  useEffect(() => {
    if (!menuOpen) {
      return
    }
    const handlePointerDown = (event: MouseEvent) => {
      const el = containerRef.current
      if (el && !el.contains(event.target as Node)) {
        closeMenu()
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [closeMenu, menuOpen])

  useEffect(() => {
    if (!isAILoading) {
      return
    }
    setSwarmStep(0)
    const t1 = window.setTimeout(() => {
      setSwarmStep(1)
    }, 700)
    const t2 = window.setTimeout(() => {
      setSwarmStep(2)
    }, 1400)
    const t3 = window.setTimeout(() => {
      setSwarmStep(3)
    }, 2100)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [isAILoading])

  const onListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'Escape') {
      closeMenu()
    }
  }

  const selectedMeta = COIN_OPTION_META[selectedCoin]

  const terminalReasoningFull = useMemo(() => {
    if (!aiReasoning.trim()) {
      return ''
    }
    const pair = `${selectedCoin}-USD`
    return `> SWARM SESSION — ${pair}\n> Multi-agent consensus trace\n\n${aiReasoning}`
  }, [aiReasoning, selectedCoin])

  const reasoningTypewriterActive = !isAILoading && Boolean(terminalReasoningFull)
  const reasoningTyped = useTypewriter(terminalReasoningFull, reasoningTypewriterActive, 10)

  return (
    <aside className="flex min-h-0 flex-1 flex-col gap-5">
      {/* Instrument selector */}
      <div ref={containerRef} className="relative">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
          Market
        </p>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-controls={listId}
          onClick={() => setMenuOpen((open) => !open)}
          className={`group flex w-full items-center gap-3 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3.5 py-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_32px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md hover:border-accent-active/35 hover:bg-white/[0.07] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_40px_-10px_rgba(99,102,241,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-active/50 ${transitionSmooth}`}
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base font-semibold leading-none ${selectedMeta.iconRing} ${transitionSmooth} group-hover:scale-[1.03]`}
            aria-hidden
          >
            <span className={selectedMeta.glyphClass}>{selectedMeta.glyph}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold tracking-tight text-foreground">
              {selectedMeta.name}
            </span>
            <span className="mt-0.5 flex items-baseline gap-2 text-xs">
              <span className="font-mono text-foreground-muted">{selectedMeta.symbol}</span>
              <span className="text-foreground-muted/80">·</span>
              <span className="text-foreground-muted/90">USD perpetual</span>
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-foreground-muted transition-transform duration-300 ease-in-out ${menuOpen ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
        <div
          className={`absolute left-0 right-0 top-full z-30 mt-2 origin-top ${menuTransition} ${
            menuOpen
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none -translate-y-2 scale-[0.98] opacity-0'
          }`}
          aria-hidden={!menuOpen}
        >
          <ul
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-hidden={!menuOpen}
            onKeyDown={onListKeyDown}
            className="overflow-hidden rounded-2xl border border-white/[0.14] bg-gradient-to-b from-white/[0.12] via-white/[0.06] to-white/[0.03] p-1.5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl backdrop-saturate-150"
          >
            {TRADING_SYMBOLS.map((coin) => {
              const selected = coin === selectedCoin
              const meta = COIN_OPTION_META[coin]
              return (
                <li key={coin} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${transitionSmooth} ${
                      selected
                        ? 'bg-accent-active/20 text-foreground shadow-[0_0_24px_-8px_rgba(99,102,241,0.55)] ring-1 ring-accent-active/30'
                        : 'text-foreground hover:bg-white/[0.08] hover:shadow-[0_0_28px_-10px_rgba(129,140,248,0.45)]'
                    }`}
                    onClick={() => {
                      onSelectedCoinChange(coin)
                      closeMenu()
                    }}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${meta.iconRing}`}
                      aria-hidden
                    >
                      <span className={meta.glyphClass}>{meta.glyph}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{meta.name}</span>
                      <span className="mt-0.5 font-mono text-[11px] text-foreground-muted">{meta.symbol}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Agent action — magnetic hover + press scale */}
      <div>
        <button
          type="button"
          disabled={isAILoading}
          onClick={() => {
            playUIAudio('click')
            runAIAgent()
          }}
          className={`group relative w-full overflow-hidden rounded-2xl border border-violet-500/45 bg-gradient-to-br from-violet-600/80 via-indigo-600/75 to-blue-700/80 px-4 py-4 text-left shadow-neon-purple ${transitionSmooth} hover:scale-[1.025] hover:border-cyan-400/40 hover:shadow-neon-cyan hover:from-violet-500/85 hover:via-indigo-500/80 hover:to-blue-600/85 active:scale-95 disabled:cursor-wait disabled:animate-none disabled:opacity-90 disabled:shadow-none disabled:hover:scale-100 ${!isAILoading ? 'animate-elite-pulse-glow' : ''}`}
        >
          <div
            className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-in-out group-hover:opacity-100`}
            aria-hidden
          >
            <div className="absolute -left-1/2 top-0 h-full w-1/2 skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent blur-sm transition-transform duration-700 ease-out group-hover:translate-x-[220%]" />
          </div>
          <div className="relative flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/20 ${transitionSmooth} ${isAILoading ? 'opacity-75' : ''}`}
            >
              <Zap
                className={`h-5 w-5 text-accent-active ${isAILoading ? 'animate-pulse' : ''}`}
                aria-hidden
              />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                {isAILoading ? 'Running swarm…' : 'Run AI swarm'}
              </span>
              <span className="text-xs text-foreground-muted">
                {isAILoading
                  ? 'Quant → Risk → Execution swarm in progress…'
                  : 'Run specialized agents and synthesize consensus on this pair.'}
              </span>
            </span>
          </div>
        </button>
      </div>

      {/* Decision card */}
      <div
        className={`flex min-h-0 flex-1 flex-col rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-transparent p-4 shadow-xl shadow-black/40 backdrop-blur-md ${transitionSmooth}`}
      >
        <div className="mb-4 flex flex-col gap-0.5 border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-accent-active" aria-hidden />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">Swarm consensus</h2>
          </div>
          <p className="pl-6 text-[10px] text-foreground-muted">Quant Analyst · Risk · Execution</p>
        </div>

        {isAILoading ? (
          <div className="space-y-4">
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Agent pipeline
              </p>
              <ul className="space-y-2.5" aria-busy="true" aria-label="Swarm agents processing">
                {SWARM_AGENTS.map((agent, index) => {
                  const done = swarmStep > index
                  const active = swarmStep === index
                  return (
                    <li
                      key={agent.key}
                      className={`rounded-xl border px-3 py-2.5 ${transitionSmooth} ${
                        done
                          ? 'border-emerald-500/35 bg-emerald-500/[0.07] shadow-[0_0_20px_-10px_rgba(52,211,153,0.35)]'
                          : active
                            ? 'border-violet-500/45 bg-violet-500/10 shadow-[0_0_28px_-12px_rgba(139,92,246,0.45)]'
                            : 'border-white/[0.08] bg-white/[0.02] opacity-70'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 text-lg leading-none" aria-hidden>
                          {agent.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-foreground">{agent.title}</p>
                          <p className="mt-0.5 text-[11px] text-foreground-muted">{agent.subtitle}</p>
                        </div>
                        <span className="shrink-0 pt-0.5" aria-hidden>
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                          ) : active ? (
                            <Loader2 className="h-5 w-5 animate-spin text-violet-300" />
                          ) : (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white/[0.04]" />
                          )}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
            {swarmStep >= 3 ? (
              <p className="text-center font-mono text-[11px] text-violet-300/90 [text-shadow:0_0_12px_rgba(167,139,250,0.4)]">
                All agents aligned — synthesizing consensus…
              </p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Consensus decision
              </p>
              {aiDecision === null ? (
                <p className="text-sm text-foreground-muted">— awaiting swarm run</p>
              ) : (
                <div
                  className={`flex justify-center rounded-2xl border-2 px-4 py-5 sm:px-6 sm:py-6 ${transitionSmooth} ${consensusBadgeLargeClass(aiDecision)}`}
                >
                  <span className="font-mono text-3xl font-black tracking-[0.2em] sm:text-4xl">
                    {aiDecision === 'HOLD' ? 'HOLD' : aiDecision}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-white/[0.06] pt-4">
              <ConfidenceGauge targetScore={confidenceScore} isLoading={isAILoading} />
            </div>

            <div className="min-h-0 flex-1">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Agent dialogue
              </p>
              <div className="rounded-xl border border-emerald-500/25 bg-[#030303] p-3 shadow-[inset_0_0_32px_rgba(16,185,129,0.07),0_0_24px_-12px_rgba(16,185,129,0.12)]">
                {terminalReasoningFull ? (
                  <pre
                    className={`max-h-[220px] overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-emerald-400 [text-shadow:0_0_12px_rgba(52,211,153,0.35)] sm:text-xs ${transitionSmooth}`}
                    aria-live="polite"
                  >
                    {reasoningTyped}
                    {reasoningTypewriterActive && reasoningTyped.length < terminalReasoningFull.length ? (
                      <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-emerald-500/80 align-middle" />
                    ) : null}
                  </pre>
                ) : (
                  <p className="font-mono text-[11px] leading-relaxed text-emerald-500/50 sm:text-xs">
                    Run the swarm to generate a multi-agent trace and consensus decision for this pair.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
