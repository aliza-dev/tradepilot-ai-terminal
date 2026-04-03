import { History } from 'lucide-react'
import type { ReactElement } from 'react'

import type { AIDecision } from '../@types/ai'
import type { TradeHistoryEntry } from '../@types/tradeHistory'

export interface TradeHistoryProps {
  readonly entries: readonly TradeHistoryEntry[]
}

function actionClass(action: AIDecision): string {
  switch (action) {
    case 'BUY':
      return 'text-emerald-500'
    case 'SELL':
      return 'text-rose-500'
    case 'HOLD':
      return 'text-amber-500'
  }
}

const historyScrollStyles = [
  'min-h-0 flex-1 overflow-x-hidden overflow-y-auto pt-10 [scrollbar-gutter:stable]',
  '[scrollbar-width:thin]',
  '[scrollbar-color:rgb(51_65_85)_rgba(9_9_11_0.4)]',
  '[&::-webkit-scrollbar]:w-1.5',
  '[&::-webkit-scrollbar]:h-1.5',
  '[&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent',
  '[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700/90',
  '[&::-webkit-scrollbar-thumb]:hover:bg-slate-600/95',
].join(' ')

/**
 * Scrollable audit table of prior agent outputs; pairs with the mock / future API history endpoint.
 */
export function TradeHistory({ entries }: TradeHistoryProps): ReactElement {
  return (
    <section
      id="trade-history"
      className="flex min-h-0 max-h-[350px] w-full min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent shadow-xl shadow-black/40 backdrop-blur-md"
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-white/[0.06] px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03]">
          <History className="h-4 w-4 text-accent-active" aria-hidden />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Trade History</h2>
          <p className="text-xs text-foreground-muted">Recent AI-inferred signals (mock data)</p>
        </div>
      </div>

      <div className={historyScrollStyles}>
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
              <th className="w-[18%] whitespace-nowrap px-5 py-3 font-medium">Time</th>
              <th className="w-[14%] whitespace-nowrap px-5 py-3 font-medium">Asset</th>
              <th className="w-[10%] whitespace-nowrap px-5 py-3 font-medium">Action</th>
              <th className="w-[14%] whitespace-nowrap px-5 py-3 font-medium">Price</th>
              <th className="min-w-0 px-5 py-3 font-medium">Reasoning summary</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-foreground-muted">
                  No trades yet. Run the AI agent to populate this log.
                </td>
              </tr>
            ) : (
              entries.map((row) => {
                const reason = row.reasoningSummary
                return (
                  <tr
                    key={row.id}
                    className="border-b border-white/[0.04] transition-colors last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs tabular-nums text-foreground-muted">
                      {row.timeLabel}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-foreground">{row.assetLabel}</td>
                    <td
                      className={`whitespace-nowrap px-5 py-3.5 font-mono font-semibold ${actionClass(row.action)}`}
                    >
                      {row.action}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono tabular-nums text-foreground">
                      $
                      {row.price.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td
                      className="max-w-[120px] px-5 py-3.5 text-left text-xs leading-snug text-foreground-muted md:max-w-[200px] truncate overflow-hidden whitespace-nowrap"
                      title={reason}
                    >
                      {reason}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
