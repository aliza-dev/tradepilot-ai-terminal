import type { ReactElement } from 'react'

import type { TradingSymbol } from '../@types/trading'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

interface TickerItem {
  readonly pair: string
  readonly price: string
  readonly pct: string
  readonly up: boolean
  readonly symbol: TradingSymbol
}

/** Mock live quotes — all rows are selectable trading symbols (demo feed). */
const MOCK_TICKER_ITEMS: readonly TickerItem[] = [
  { pair: 'BTC/USD', price: '$68,420', pct: '▲ 1.2%', up: true, symbol: 'BTC' },
  { pair: 'ETH/USD', price: '$3,450', pct: '▼ 0.5%', up: false, symbol: 'ETH' },
  { pair: 'SOL/USD', price: '$142', pct: '▲ 4.1%', up: true, symbol: 'SOL' },
  { pair: 'BNB/USD', price: '$612', pct: '▲ 0.7%', up: true, symbol: 'BNB' },
  { pair: 'ADA/USD', price: '$0.47', pct: '▼ 1.0%', up: false, symbol: 'ADA' },
  { pair: 'XRP/USD', price: '$0.62', pct: '▼ 0.8%', up: false, symbol: 'XRP' },
] as const

export interface TickerTapeProps {
  readonly selectedCoin: TradingSymbol
  readonly onSelectCoin: (coin: TradingSymbol) => void
}

function TickerItemCell({
  item,
  selectedCoin,
  onSelectCoin,
}: {
  readonly item: TickerItem
  readonly selectedCoin: TradingSymbol
  readonly onSelectCoin: (coin: TradingSymbol) => void
}): ReactElement {
  const changeClass = item.up ? 'text-accent-buy' : 'text-accent-sell'
  const sym = item.symbol
  const isActive = sym === selectedCoin
  const rowClass =
    'flex shrink-0 items-baseline gap-3 whitespace-nowrap font-mono text-[11px] tracking-wide sm:text-xs'

  return (
    <div className={rowClass}>
      <button
        type="button"
        onClick={() => {
          onSelectCoin(sym)
        }}
        aria-pressed={isActive}
        title={`View ${sym}/USD on dashboard`}
        className={`flex shrink-0 items-baseline gap-3 rounded-md px-2 py-0.5 transition-colors duration-200 ${
          isActive
            ? 'bg-accent-active/20 text-foreground ring-1 ring-accent-active/40'
            : 'cursor-pointer hover:bg-white/10'
        }`}
      >
        <span className="font-semibold text-foreground-muted">{item.pair}</span>
        <span className="tabular-nums text-foreground">{item.price}</span>
        <span className={`tabular-nums ${changeClass} ${transitionSmooth}`}>{item.pct}</span>
      </button>
    </div>
  )
}

/**
 * Horizontally scrollable ticker with visible styled scrollbar (user-controlled).
 */
export function TickerTape({ selectedCoin, onSelectCoin }: TickerTapeProps): ReactElement {
  const scrollRowClasses = [
    'flex w-full flex-nowrap gap-8 overflow-x-auto whitespace-nowrap pb-2 sm:gap-10',
    '[scrollbar-width:thin]',
    '[scrollbar-color:rgb(75_85_99)_transparent]',
    '[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-500',
  ].join(' ')

  return (
    <div
      className={`relative z-[60] w-full border-b border-white/[0.06] bg-gradient-to-b from-white/[0.03] to-black/25 py-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] ${transitionSmooth}`}
      role="region"
      aria-label="Live market ticker (demo data), scroll horizontally"
    >
      <div className="pointer-events-auto px-3 sm:px-4">
        <div className={scrollRowClasses}>
          {MOCK_TICKER_ITEMS.map((item, index) => (
            <TickerItemCell
              key={`${item.pair}-${index}`}
              item={item}
              selectedCoin={selectedCoin}
              onSelectCoin={onSelectCoin}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
