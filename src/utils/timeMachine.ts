import type { TradingSymbol } from '../@types/trading'
import type { ChartSeries } from '../hooks/useTradingDashboard'

/** Inclusive day index: 0 = 30 days ago, 29 = today (30 steps). */
export const TIME_MACHINE_DAYS = 30

/**
 * Truncates the mock series so the chart “ends” on the simulated calendar day.
 */
export function sliceChartForTimeMachine(chartData: ChartSeries, dayIndex: number): ChartSeries {
  const n = chartData.x.length
  if (n === 0) {
    return chartData
  }
  const capped = Math.min(Math.max(dayIndex, 0), TIME_MACHINE_DAYS - 1)
  const end =
    capped >= TIME_MACHINE_DAYS - 1
      ? n
      : Math.max(3, Math.ceil(((capped + 1) / TIME_MACHINE_DAYS) * n))
  return {
    x: chartData.x.slice(0, end),
    y: chartData.y.slice(0, end),
    open: chartData.open.slice(0, end),
    high: chartData.high.slice(0, end),
    low: chartData.low.slice(0, end),
    close: chartData.close.slice(0, end),
  }
}

function mockHypotheticalPnlPercent(dayIndex: number, symbol: TradingSymbol): number {
  let h = dayIndex * 31
  for (let i = 0; i < symbol.length; i += 1) {
    h = (h + symbol.charCodeAt(i) * (i + 3)) % 997
  }
  h = (h + dayIndex * 17) % 997
  return -11.5 + (h / 997) * 26.5
}

export function formatBacktestPnlLabel(
  dayIndex: number,
  symbol: TradingSymbol,
): { readonly text: string; readonly positive: boolean } {
  const p = mockHypotheticalPnlPercent(dayIndex, symbol)
  const positive = p >= 0
  const abs = Math.abs(p).toFixed(1)
  const text = positive ? `+${abs}% Profit` : `-${abs}% Loss`
  return { text, positive }
}

export function simulatedCalendarDate(dayIndex: number): Date {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - (TIME_MACHINE_DAYS - 1 - dayIndex))
  return d
}
