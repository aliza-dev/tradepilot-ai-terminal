import { useEffect, useState, type ReactElement } from 'react'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

const MAX_ALERTS = 14

type WhaleTone = 'exchange-inflow' | 'cold-outflow' | 'buy' | 'sell' | 'neutral'

interface WhaleAlert {
  readonly id: string
  readonly timeLabel: string
  readonly action: 'Transfer' | 'Buy' | 'Sell'
  readonly amount: string
  readonly route: string
  readonly tone: WhaleTone
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

function randomId(): string {
  return `whale-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

function randomDelayMs(): number {
  return 5000 + Math.random() * 7000
}

const ASSETS = ['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'LINK', 'AVAX', 'MATIC'] as const

const EXCHANGES = ['Binance', 'Coinbase', 'Kraken', 'OKX', 'Bybit', 'Bitfinex'] as const

const WALLETS = [
  'Unknown Wallet',
  'Whale 0x7a…3f',
  'Cold Storage',
  'Genesis OTC',
  'Institutional Vault',
  'Multi-sig 0x9c…1a',
] as const

function formatAmount(asset: string): string {
  const n = asset === 'BTC' ? 120 + Math.floor(Math.random() * 880) : Math.floor(500 + Math.random() * 120_000)
  if (asset === 'BTC') {
    return `${n} BTC`
  }
  if (n >= 1000) {
    return `${n.toLocaleString('en-US')} ${asset}`
  }
  return `${n} ${asset}`
}

function generateAlert(): WhaleAlert {
  const asset = pick(ASSETS)
  const amount = formatAmount(asset)

  const roll = Math.random()
  if (roll < 0.38) {
    const from = pick(WALLETS)
    const to = pick(EXCHANGES)
    return {
      id: randomId(),
      timeLabel: 'Just now',
      action: 'Transfer',
      amount,
      route: `${from} → ${to}`,
      tone: 'exchange-inflow',
    }
  }
  if (roll < 0.55) {
    const from = pick(EXCHANGES)
    const to = pick(['Cold Storage', 'Unknown Wallet', 'Institutional Vault'] as const)
    return {
      id: randomId(),
      timeLabel: 'Just now',
      action: 'Transfer',
      amount,
      route: `${from} → ${to}`,
      tone: 'cold-outflow',
    }
  }
  if (roll < 0.78) {
    const venue = pick(['Uniswap', 'Curve', 'dYdX Perp', 'Kraken Spot'] as const)
    return {
      id: randomId(),
      timeLabel: 'Just now',
      action: 'Buy',
      amount,
      route: `OTC desk → ${venue}`,
      tone: 'buy',
    }
  }
  if (roll < 0.92) {
    const venue = pick(EXCHANGES)
    return {
      id: randomId(),
      timeLabel: 'Just now',
      action: 'Sell',
      amount,
      route: `Whale wallet → ${venue}`,
      tone: 'sell',
    }
  }
  return {
    id: randomId(),
    timeLabel: 'Just now',
    action: 'Transfer',
    amount,
    route: `${pick(WALLETS)} → ${pick(WALLETS)}`,
    tone: 'neutral',
  }
}

function toneStyles(tone: WhaleTone): string {
  switch (tone) {
    case 'exchange-inflow':
      return 'border-rose-500/45 bg-rose-500/[0.06] shadow-[0_0_24px_-10px_rgba(244,63,94,0.55)]'
    case 'cold-outflow':
      return 'border-emerald-500/45 bg-emerald-500/[0.06] shadow-[0_0_24px_-10px_rgba(16,185,129,0.45)]'
    case 'buy':
      return 'border-emerald-400/50 bg-emerald-500/[0.07] shadow-[0_0_22px_-10px_rgba(52,211,153,0.5)]'
    case 'sell':
      return 'border-rose-400/50 bg-rose-500/[0.07] shadow-[0_0_22px_-10px_rgba(251,113,133,0.48)]'
    case 'neutral':
      return 'border-violet-500/35 bg-violet-500/[0.05] shadow-[0_0_20px_-10px_rgba(139,92,246,0.35)]'
  }
}

function actionBadgeClass(tone: WhaleTone): string {
  switch (tone) {
    case 'exchange-inflow':
    case 'sell':
      return 'bg-rose-500/15 text-rose-300'
    case 'cold-outflow':
    case 'buy':
      return 'bg-emerald-500/15 text-emerald-300'
    case 'neutral':
      return 'bg-violet-500/15 text-violet-200'
  }
}

const whaleScrollStyles = [
  'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-10 [scrollbar-gutter:stable]',
  '[scrollbar-width:thin]',
  '[scrollbar-color:rgb(51_65_85)_rgba(9_9_11_0.4)]',
  '[&::-webkit-scrollbar]:w-1.5',
  '[&::-webkit-scrollbar]:h-1.5',
  '[&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent',
  '[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700/90',
  '[&::-webkit-scrollbar-thumb]:hover:bg-slate-600/95',
].join(' ')

/**
 * Simulated large-transaction intelligence feed for demo / hackathon storytelling.
 */
export function WhaleAlerts(): ReactElement {
  const [alerts, setAlerts] = useState<WhaleAlert[]>([])

  useEffect(() => {
    const push = () => {
      setAlerts((prev) => [generateAlert(), ...prev].slice(0, MAX_ALERTS))
    }

    push()

    let timeoutId: ReturnType<typeof setTimeout>
    const schedule = () => {
      timeoutId = setTimeout(() => {
        push()
        schedule()
      }, randomDelayMs())
    }
    schedule()

    return () => {
      clearTimeout(timeoutId)
    }
  }, [])

  return (
    <section
      className={`flex min-h-0 max-h-[350px] min-w-0 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04] shadow-xl shadow-black/40 backdrop-blur-xl backdrop-saturate-150 ${transitionSmooth}`}
      aria-label="Simulated whale transaction alerts"
    >
      <div className="shrink-0 border-b border-white/[0.06] px-4 py-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Live Whale Alerts <span aria-hidden>🚨</span>
        </h2>
        <p className="mt-0.5 text-[11px] text-foreground-muted">
          Large flows — demo stream, not live chain data.
        </p>
      </div>

      <div className={whaleScrollStyles}>
        <ul className="flex flex-col gap-2.5">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <article
                className={`rounded-xl border px-3 py-2.5 ${transitionSmooth} animate-whale-alert-in ${toneStyles(alert.tone)}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${actionBadgeClass(alert.tone)}`}
                  >
                    {alert.action}
                  </span>
                  <span className="font-mono text-[10px] font-medium tabular-nums text-foreground-muted">
                    {alert.timeLabel}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums tracking-tight text-foreground">
                  {alert.amount}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-foreground-muted">{alert.route}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
