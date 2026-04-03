import { Bot, MessageSquare, Send, Sparkles, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from 'react'

import type { TradingSymbol } from '../@types/trading'

export interface ChatMessage {
  readonly role: 'user' | 'ai'
  readonly text: string
}

const transitionSmooth = 'transition-all duration-300 ease-in-out'

const MOCK_SNIPPETS = [
  (sym: string) =>
    `Based on the 7-day moving average, ${sym} is showing bullish divergence versus spot volume — watch for a reclaim above the prior week’s VWAP before sizing up.`,
  (sym: string) =>
    `Funding has cooled while open interest held steady on ${sym}, which often precedes a volatility expansion; keep stops tight into the next macro print.`,
  (sym: string) =>
    `Order-book depth skews bid-side on ${sym} in the top 2% of levels, but perp basis is still compressed — I’d treat this as accumulation, not a breakout yet.`,
  (sym: string) =>
    `Cross-asset: ${sym} is lagging ETH beta this session. If ETH holds its range, ${sym} could play catch-up, but confirm with a 4h close above the mid-band first.`,
  (sym: string) =>
    `Liquidation clusters sit just below the last swing low on ${sym}. Until those clear, mean-reversion shorts remain crowded — fade extremes only with reduced size.`,
] as const

function pickMockReply(userText: string, symbol: TradingSymbol): string {
  const sym = `${symbol}/USD`
  const lower = userText.toLowerCase()
  const idx =
    (lower.length + (lower.includes('?') ? 7 : 0) + symbol.charCodeAt(0)) % MOCK_SNIPPETS.length
  let base = MOCK_SNIPPETS[idx]!(sym)

  if (/sell|short|bear|dump|crash/i.test(userText)) {
    base = `Near-term structure on ${sym} looks fragile: momentum oscillators are rolling over while spot CVD trends down — consider de-risking into strength unless breadth improves.`
  } else if (/buy|long|bull|pump|rally/i.test(userText)) {
    base = `For ${sym}, buyers are defending the value area from the last session; a sustained hold above the session POC would validate a tactical long with clear invalidation below the swing low.`
  } else if (/vol|volatility|atr/i.test(lower)) {
    base = `Realized vol on ${sym} is compressing vs. the 30-day median — expect a directional impulse soon; position for expansion, not range.`
  }

  return base
}

export interface CryptoCoPilotProps {
  /** Active pair from the dashboard for contextual mock replies. */
  readonly activeSymbol: TradingSymbol
}

/**
 * Slide-over “Crypto Co-Pilot” chat: mock AI replies with a typing delay for demo polish.
 */
export function CryptoCoPilot({ activeSymbol }: CryptoCoPilotProps): ReactElement {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'ai',
      text: `Hi — I’m your Crypto Co-Pilot. Ask about ${activeSymbol}, structure, or risk. (Demo: mock responses only.)`,
    },
  ])
  const [draft, setDraft] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = useCallback(() => {
    const el = listRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping, scrollToBottom])

  useEffect(() => {
    if (!open) {
      return
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 320)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim()
      if (!text || isTyping) {
        return
      }
      setMessages((prev) => [...prev, { role: 'user', text }])
      setDraft('')
      setIsTyping(true)
      window.setTimeout(() => {
        const reply = pickMockReply(text, activeSymbol)
        setMessages((prev) => [...prev, { role: 'ai', text: reply }])
        setIsTyping(false)
      }, 1500)
    },
    [activeSymbol, isTyping],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(draft)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[80] bg-black/50 backdrop-blur-[2px] ${transitionSmooth} ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
        onClick={() => setOpen(false)}
      />

      {/* Slide-over panel */}
      <aside
        className={`fixed inset-y-0 right-0 z-[85] flex w-full max-w-md flex-col border-l border-white/[0.08] bg-surface-elevated/92 shadow-2xl shadow-black/60 backdrop-blur-2xl backdrop-saturate-150 ${transitionSmooth} ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!open}
        aria-label="Crypto Co-Pilot chat"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-active/30 bg-accent-active/15 shadow-[0_0_24px_-10px_rgba(129,140,248,0.55)]">
              <Sparkles className="h-5 w-5 text-accent-active" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold tracking-tight text-foreground">
                Crypto Co-Pilot
              </h2>
              <p className="truncate font-mono text-[11px] tabular-nums text-foreground-muted">
                Agentic assistant · {activeSymbol}/USD context
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className={`rounded-xl border border-white/[0.08] bg-white/[0.04] p-2 text-foreground-muted hover:bg-white/[0.08] hover:text-foreground ${transitionSmooth}`}
            aria-label="Close Co-Pilot"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </header>

        <div
          ref={listRef}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 [scrollbar-gutter:stable]"
        >
          {messages.map((m, i) => (
            <div
              key={`${i}-${m.role}-${m.text.slice(0, 12)}`}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 font-mono text-sm leading-relaxed shadow-lg ${transitionSmooth} ${
                  m.role === 'user'
                    ? 'rounded-br-md border border-indigo-500/35 bg-gradient-to-br from-indigo-500/25 to-violet-600/20 text-foreground'
                    : 'rounded-bl-md border border-white/[0.1] bg-white/[0.06] text-foreground/95'
                }`}
              >
                {m.role === 'ai' ? (
                  <p className="flex gap-2">
                    <Bot className="mt-0.5 h-4 w-4 shrink-0 text-accent-buy opacity-90" aria-hidden />
                    <span>{m.text}</span>
                  </p>
                ) : (
                  m.text
                )}
              </div>
            </div>
          ))}
          {isTyping ? (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/[0.1] bg-white/[0.05] px-4 py-3 text-foreground-muted">
                <span className="sr-only">Co-Pilot is typing</span>
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-active [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-active [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-active" />
                </span>
              </div>
            </div>
          ) : null}
        </div>

        <form
          onSubmit={onSubmit}
          className="shrink-0 border-t border-white/[0.08] bg-surface/80 p-3 backdrop-blur-md"
        >
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about price action, risk, or structure…"
              disabled={isTyping}
              className="min-w-0 flex-1 rounded-xl border border-white/[0.1] bg-black/30 px-3 py-2.5 font-mono text-sm text-foreground placeholder:text-foreground-muted/70 focus:border-accent-active/45 focus:outline-none focus:ring-2 focus:ring-accent-active/30 disabled:opacity-60"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isTyping || !draft.trim()}
              className={`inline-flex shrink-0 items-center justify-center rounded-xl border border-accent-active/40 bg-accent-active/20 px-3 py-2.5 text-accent-active hover:bg-accent-active/30 disabled:cursor-not-allowed disabled:opacity-40 ${transitionSmooth}`}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </form>
      </aside>

      {/* FAB */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-6 right-6 z-[75] flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-active/40 bg-gradient-to-br from-accent-active/35 to-indigo-700/40 text-white shadow-[0_8px_40px_-12px_rgba(129,140,248,0.75)] hover:scale-105 hover:shadow-[0_12px_48px_-12px_rgba(129,140,248,0.85)] active:scale-95 ${transitionSmooth} focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-active/60`}
        aria-expanded={open}
        aria-label={open ? 'Close Crypto Co-Pilot' : 'Open Crypto Co-Pilot'}
      >
        <MessageSquare className="h-6 w-6" aria-hidden />
      </button>
    </>
  )
}
