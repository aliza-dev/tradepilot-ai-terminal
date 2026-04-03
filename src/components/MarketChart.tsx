import { Activity, ChevronDown } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  startTransition,
  type ComponentType,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
} from 'react'
/** CJS module — import as namespace + resolve so default interop is reliable under Vite. */
import * as PlotlyFactoryModule from 'react-plotly.js/factory'
/** Prebuilt browser bundle — avoids Node polyfills (`buffer`, etc.) during Vite/Rolldown builds. */
import Plotly from 'plotly.js-dist-min'
import type { Data, Layout as PlotlyLayout } from 'plotly.js'

import type { AIDecision } from '../@types/ai'
import type { TradingSymbol } from '../@types/trading'
import { TRADING_SYMBOLS } from '../constants/markets'
import type { ChartSeries } from '../hooks/useTradingDashboard'
import { resolveCreatePlotlyComponent } from '../lib/resolvePlotlyFactory'
import { SkeletonMarketChart } from './SkeletonLoader'

const createPlotlyComponent = resolveCreatePlotlyComponent(PlotlyFactoryModule)

const Plot = createPlotlyComponent(Plotly) as ComponentType<{
  readonly data: Data[]
  readonly layout: Partial<PlotlyLayout>
  readonly config?: Record<string, unknown>
  readonly useResizeHandler?: boolean
  readonly className?: string
  readonly style?: CSSProperties
}>

const TINT_DURATION_MS = 3000

const transitionSmooth = 'transition-all duration-300 ease-in-out'

/** Plotly loads before CSS; match dashboard `font-mono` (JetBrains Mono). */
const PLOT_NUMERIC_FONT =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

/** Deep canvas + plot fills (rgba) — not flat black; slight cool bias for neon contrast. */
const PAPER_DEEP = 'rgba(5, 6, 11, 1)'
const PLOT_DEEP_BASE = 'rgba(7, 8, 14, 0.99)'

/**
 * Multilayer line chart: gradient area (back) → wide soft aura → mid glow → crisp neon core (front).
 */
function buildPremiumLineStack(
  x: readonly number[],
  y: readonly number[],
  variant: 'primary' | 'compare',
): Data[] {
  const primary = variant === 'primary'
  const r = primary ? 118 : 64
  const g = primary ? 126 : 220
  const b = primary ? 255 : 180
  const coreR = primary ? 242 : 230
  const coreG = primary ? 244 : 255
  const coreB = primary ? 255 : 248

  const areaFill: Data = {
    type: 'scatter',
    mode: 'lines',
    x: [...x],
    y: [...y],
    line: { width: 0, color: 'rgba(0, 0, 0, 0)' },
    fill: 'tozeroy',
    fillcolor: 'rgba(0, 0, 0, 0)',
    fillgradient: {
      type: 'vertical',
      colorscale: primary
        ? [
            [0, 'rgba(124, 132, 255, 0.26)'],
            [0.22, 'rgba(99, 102, 241, 0.11)'],
            [0.5, 'rgba(55, 58, 88, 0.06)'],
            [0.78, 'rgba(22, 24, 38, 0.03)'],
            [1, 'rgba(8, 9, 14, 0)'],
          ]
        : [
            [0, 'rgba(52, 211, 153, 0.22)'],
            [0.25, 'rgba(45, 180, 130, 0.09)'],
            [0.52, 'rgba(28, 48, 42, 0.05)'],
            [0.8, 'rgba(14, 22, 20, 0.02)'],
            [1, 'rgba(6, 10, 9, 0)'],
          ],
    },
    hoverinfo: 'skip',
    showlegend: false,
  } as Data

  const glowOuter: Data = {
    type: 'scatter',
    mode: 'lines',
    x: [...x],
    y: [...y],
    line: {
      color: `rgba(${r}, ${g}, ${b}, 0.1)`,
      width: 16,
      shape: 'spline',
    },
    hoverinfo: 'skip',
    showlegend: false,
  }

  const glowMid: Data = {
    type: 'scatter',
    mode: 'lines',
    x: [...x],
    y: [...y],
    line: {
      color: `rgba(${Math.min(255, r + 24)}, ${Math.min(255, g + 18)}, ${Math.min(255, b)}, 0.2)`,
      width: 7,
      shape: 'spline',
    },
    hoverinfo: 'skip',
    showlegend: false,
  }

  const neonCore: Data = {
    type: 'scatter',
    mode: 'lines',
    x: [...x],
    y: [...y],
    line: {
      color: `rgba(${coreR}, ${coreG}, ${coreB}, 0.97)`,
      width: 2.5,
      shape: 'spline',
    },
    hoverinfo: 'skip',
    showlegend: false,
  }

  return [areaFill, glowOuter, glowMid, neonCore]
}

export interface MarketChartInstrumentSelector {
  readonly value: TradingSymbol
  readonly onChange: (coin: TradingSymbol) => void
  /** Hide this symbol in the list (e.g. primary chart asset in compare mode). */
  readonly excludeSymbol?: TradingSymbol
}

export interface MarketChartProps {
  readonly coin: TradingSymbol
  readonly price: number
  readonly chartData: ChartSeries
  readonly aiDecision: AIDecision | null
  readonly isAILoading: boolean
  /** Horizontal TP/SL guides (BUY/SELL only); drawn after agent completes. */
  readonly takeProfitPrice?: number | null
  readonly stopLossPrice?: number | null
  /** Compare pane: coin dropdown + tighter layout. */
  readonly instrumentSelector?: MarketChartInstrumentSelector
  /** Smaller chrome when shown in a split grid. */
  readonly compact?: boolean
  /** Primary chart uses indigo trace; compare uses emerald for separation. */
  readonly variant?: 'primary' | 'compare'
}

/**
 * Market chart: headline price and Plotly series. Optional instrument selector for compare panes.
 * BUY/SELL decisions add a minimal “AI vision” marker on the last point plus a short plot tint fade.
 */
export function MarketChart({
  coin,
  price,
  chartData,
  aiDecision,
  isAILoading,
  takeProfitPrice = null,
  stopLossPrice = null,
  instrumentSelector,
  compact = false,
  variant = 'primary',
}: MarketChartProps): ReactElement {
  /** 0–1 strength for plot background tint; decays over {@link TINT_DURATION_MS} after BUY/SELL. */
  const [tintAlpha, setTintAlpha] = useState(0)
  const tintRafRef = useRef<number>(0)
  const listId = useId()
  const selectorRef = useRef<HTMLDivElement>(null)
  const [selectorOpen, setSelectorOpen] = useState(false)
  const [chartType, setChartType] = useState<'line' | 'candlestick'>('line')

  const closeSelector = useCallback(() => {
    setSelectorOpen(false)
  }, [])

  useEffect(() => {
    if (!selectorOpen) {
      return
    }
    const handlePointerDown = (event: MouseEvent) => {
      const el = selectorRef.current
      if (el && !el.contains(event.target as Node)) {
        closeSelector()
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [closeSelector, selectorOpen])

  const onSelectorKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'Escape') {
      closeSelector()
    }
  }

  useEffect(() => {
    if (aiDecision !== 'BUY' && aiDecision !== 'SELL') {
      startTransition(() => setTintAlpha(0))
      return
    }
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const next = Math.max(0, 1 - elapsed / TINT_DURATION_MS)
      setTintAlpha(next)
      if (elapsed < TINT_DURATION_MS) {
        tintRafRef.current = requestAnimationFrame(tick)
      }
    }
    startTransition(() => setTintAlpha(1))
    tintRafRef.current = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(tintRafRef.current)
    }
  }, [aiDecision])

  const showSignalOverlay = aiDecision === 'BUY' || aiDecision === 'SELL'
  const showRiskGuides =
    showSignalOverlay &&
    takeProfitPrice != null &&
    stopLossPrice != null &&
    Number.isFinite(takeProfitPrice) &&
    Number.isFinite(stopLossPrice)

  const { data, layout } = useMemo(() => {
    if (isAILoading) {
      return {
        data: [] as Data[],
        layout: { paper_bgcolor: 'transparent', plot_bgcolor: 'transparent' } as Partial<PlotlyLayout>,
      }
    }
    const lineStack = buildPremiumLineStack(chartData.x, chartData.y, variant ?? 'primary')

    const candleTrace = {
      type: 'candlestick' as const,
      x: chartData.x,
      open: chartData.open,
      high: chartData.high,
      low: chartData.low,
      close: chartData.close,
      increasing: {
        line: { color: '#10b981' },
        fillcolor: 'rgba(16, 185, 129, 0.22)',
      },
      decreasing: {
        line: { color: '#f43f5e' },
        fillcolor: 'rgba(244, 63, 94, 0.22)',
      },
    } as Data

    const lastIdx = chartData.x.length - 1
    const lastX = chartData.x[lastIdx] ?? 0
    const lastY = chartData.y[lastIdx] ?? 0

    const isBuy = aiDecision === 'BUY'
    const tintR = isBuy ? 16 : 244
    const tintG = isBuy ? 185 : 63
    const tintB = isBuy ? 129 : 94
    const plotTint = showSignalOverlay
      ? `rgba(${tintR}, ${tintG}, ${tintB}, ${0.09 * tintAlpha})`
      : 'transparent'

    const dx =
      chartData.x.length >= 2
        ? Math.abs((chartData.x[1] ?? 0) - (chartData.x[0] ?? 0))
        : 1
    const bandHalfWidth = Math.max(0.35, dx * 0.65)

    const haloTrace: Data | null = showSignalOverlay
      ? {
          type: 'scatter',
          mode: 'markers',
          x: [lastX],
          y: [lastY],
          marker: {
            size: 28,
            color: isBuy ? 'rgba(52, 211, 153, 0.2)' : 'rgba(251, 113, 133, 0.2)',
            line: { width: 0 },
            symbol: 'circle',
          },
          hoverinfo: 'skip',
          showlegend: false,
        }
      : null

    const markerTrace: Data | null = showSignalOverlay
      ? {
          type: 'scatter',
          mode: 'markers',
          x: [lastX],
          y: [lastY],
          marker: {
            size: 15,
            color: isBuy ? 'rgba(52, 211, 153, 1)' : 'rgba(251, 113, 133, 1)',
            line: { color: 'rgba(255, 255, 255, 0.5)', width: 2 },
            symbol: isBuy ? 'triangle-up' : 'triangle-down',
          },
          hoverinfo: 'skip',
          showlegend: false,
        }
      : null

    const visionShapes: Partial<PlotlyLayout>['shapes'] = showSignalOverlay
      ? [
          {
            type: 'rect',
            xref: 'x',
            yref: 'paper',
            x0: lastX - bandHalfWidth,
            x1: lastX + bandHalfWidth,
            y0: 0,
            y1: 1,
            fillcolor: isBuy ? 'rgba(52, 211, 153, 0.04)' : 'rgba(251, 113, 133, 0.04)',
            line: { width: 0 },
            layer: 'below',
          },
        ]
      : []

    const riskShapes: NonNullable<Partial<PlotlyLayout>['shapes']> =
      showRiskGuides && takeProfitPrice != null && stopLossPrice != null
        ? [
            {
              type: 'line',
              xref: 'paper',
              x0: 0,
              x1: 1,
              yref: 'y',
              y0: takeProfitPrice,
              y1: takeProfitPrice,
              line: {
                color: 'rgba(52, 211, 153, 0.9)',
                width: 1.5,
                dash: 'dash',
              },
              layer: 'above',
            },
            {
              type: 'line',
              xref: 'paper',
              x0: 0,
              x1: 1,
              yref: 'y',
              y0: stopLossPrice,
              y1: stopLossPrice,
              line: {
                color: 'rgba(251, 113, 133, 0.9)',
                width: 1.5,
                dash: 'dash',
              },
              layer: 'above',
            },
          ]
        : []

    const riskAnnotations: Partial<PlotlyLayout>['annotations'] =
      showRiskGuides && takeProfitPrice != null && stopLossPrice != null
        ? [
            {
              xref: 'paper',
              x: 1,
              yref: 'y',
              y: takeProfitPrice,
              text: 'Take Profit',
              showarrow: false,
              xanchor: 'right',
              xshift: -6,
              font: {
                size: 11,
                color: 'rgb(167, 243, 208)',
                family: PLOT_NUMERIC_FONT,
              },
              bgcolor: 'rgba(9, 9, 11, 0.88)',
              bordercolor: 'rgba(52, 211, 153, 0.4)',
              borderwidth: 1,
              borderpad: 4,
            },
            {
              xref: 'paper',
              x: 1,
              yref: 'y',
              y: stopLossPrice,
              text: 'Stop Loss',
              showarrow: false,
              xanchor: 'right',
              xshift: -6,
              font: {
                size: 11,
                color: 'rgb(254, 202, 202)',
                family: PLOT_NUMERIC_FONT,
              },
              bgcolor: 'rgba(9, 9, 11, 0.88)',
              bordercolor: 'rgba(251, 113, 133, 0.4)',
              borderwidth: 1,
              borderpad: 4,
            },
          ]
        : []

    const allShapes = [...(visionShapes ?? []), ...riskShapes]

    const paperBg =
      chartType === 'line'
        ? showSignalOverlay
          ? `rgba(${tintR}, ${tintG}, ${tintB}, ${0.03 * tintAlpha})`
          : PAPER_DEEP
        : showSignalOverlay
          ? `rgba(${tintR}, ${tintG}, ${tintB}, ${0.035 * tintAlpha})`
          : 'transparent'

    const plotBg =
      chartType === 'line'
        ? showSignalOverlay
          ? plotTint
          : PLOT_DEEP_BASE
        : plotTint

    const plotLayout: Partial<PlotlyLayout> = {
      paper_bgcolor: paperBg,
      plot_bgcolor: plotBg,
      margin: { l: 58, r: showRiskGuides ? 80 : 45, t: 10, b: 32 },
      showlegend: false,
      autosize: true,
      shapes: allShapes,
      annotations: riskAnnotations,
      xaxis: {
        showgrid: chartType === 'line',
        gridcolor: 'rgba(255, 255, 255, 0.042)',
        gridwidth: 1,
        griddash: 'dot',
        zeroline: false,
        tickfont: {
          family: PLOT_NUMERIC_FONT,
          size: 11,
          color: 'rgba(161, 161, 170, 0.88)',
        },
        linecolor: 'rgba(255,255,255,0.09)',
        showline: true,
        nticks: 6,
        rangeslider: { visible: false },
      },
      yaxis: {
        showgrid: chartType === 'line',
        gridcolor: 'rgba(255, 255, 255, 0.032)',
        gridwidth: 1,
        griddash: 'dot',
        zeroline: false,
        tickfont: {
          family: PLOT_NUMERIC_FONT,
          size: 11,
          color: 'rgba(161, 161, 170, 0.88)',
        },
        linecolor: 'rgba(255,255,255,0.09)',
        showline: true,
        nticks: 6,
      },
      font: {
        family: PLOT_NUMERIC_FONT,
        color: '#a1a1aa',
      },
    }

    const baseTraces: Data[] = chartType === 'candlestick' ? [candleTrace] : lineStack
    const traces: Data[] =
      showSignalOverlay && haloTrace && markerTrace
        ? [...baseTraces, haloTrace, markerTrace]
        : baseTraces

    return { data: traces as Data[], layout: plotLayout }
  }, [
    aiDecision,
    chartData,
    chartType,
    isAILoading,
    showRiskGuides,
    showSignalOverlay,
    stopLossPrice,
    takeProfitPrice,
    tintAlpha,
    variant,
  ])

  const formattedPrice = price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  if (isAILoading) {
    return <SkeletonMarketChart />
  }

  const compareOptions = instrumentSelector
    ? TRADING_SYMBOLS.filter((c) => c !== instrumentSelector.excludeSymbol)
    : []

  /** Compact/compare: floor height matches dashboard compare wrappers (stack until 2xl). */
  const shellClass = compact
    ? `flex min-h-[300px] w-full min-w-0 max-w-full flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] via-transparent to-transparent p-3 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-4 ${transitionSmooth}`
    : `flex min-h-[420px] w-full min-w-0 max-w-full flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] via-transparent to-transparent p-4 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-5 ${transitionSmooth} sm:min-h-[480px] lg:min-h-0`

  const priceSizeClass = compact
    ? 'text-xl lg:text-2xl'
    : 'text-2xl lg:text-3xl'

  return (
    <section className={shellClass}>
      <div className="mb-2 flex w-full flex-wrap items-start justify-between gap-2 border-b border-white/[0.06] pb-4">
        <div className="min-w-[min(100%,260px)] flex-1">
          <p className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
            <Activity
              className={`h-3.5 w-3.5 shrink-0 ${variant === 'compare' ? 'text-accent-buy' : 'text-accent-active'}`}
              aria-hidden
            />
            Current Price
          </p>
          <div className="flex w-full items-baseline gap-2">
            <span className={`font-mono tabular-nums font-bold text-foreground ${priceSizeClass}`}>
              ${formattedPrice}
            </span>
            {instrumentSelector ? (
              <div ref={selectorRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={selectorOpen}
                  aria-controls={listId}
                  onClick={() => setSelectorOpen((open) => !open)}
                  className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-left shadow-inner shadow-black/20 hover:border-accent-active/40 hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-active/50 ${transitionSmooth}`}
                >
                  <span className="font-mono text-xs text-gray-400 lg:text-sm">
                    {coin}
                    <span className="text-gray-500">/USD</span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 opacity-80 transition-transform duration-300 ease-in-out ${selectorOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                {selectorOpen ? (
                  <ul
                    id={listId}
                    role="listbox"
                    tabIndex={-1}
                    onKeyDown={onSelectorKeyDown}
                    className="absolute left-0 top-full z-20 mt-1.5 min-w-[140px] overflow-hidden rounded-xl border border-white/[0.1] bg-surface-elevated/95 py-1 shadow-2xl shadow-black/50 backdrop-blur-xl"
                  >
                    {compareOptions.map((sym) => {
                      const selected = sym === instrumentSelector.value
                      return (
                        <li key={sym} role="option" aria-selected={selected}>
                          <button
                            type="button"
                            className={`flex w-full px-3 py-2 text-left font-mono text-sm ${transitionSmooth} hover:bg-white/[0.06] ${
                              selected ? 'bg-accent-active/15 text-accent-active' : 'text-foreground'
                            }`}
                            onClick={() => {
                              instrumentSelector.onChange(sym)
                              closeSelector()
                            }}
                          >
                            {sym}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
              </div>
            ) : (
              <span className="font-mono text-xs text-gray-400 lg:text-sm">
                {coin}-USD
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div
            className="inline-flex rounded-lg border border-white/[0.1] bg-black/30 p-0.5 shadow-inner shadow-black/40"
            role="group"
            aria-label="Chart type"
          >
            <button
              type="button"
              onClick={() => setChartType('line')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${transitionSmooth} ${
                chartType === 'line'
                  ? 'bg-white/12 text-foreground shadow-sm'
                  : 'text-foreground-muted hover:bg-white/5 hover:text-foreground'
              }`}
            >
              Line
            </button>
            <button
              type="button"
              onClick={() => setChartType('candlestick')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${transitionSmooth} ${
                chartType === 'candlestick'
                  ? 'bg-white/12 text-foreground shadow-sm'
                  : 'text-foreground-muted hover:bg-white/5 hover:text-foreground'
              }`}
            >
              Candles
            </button>
          </div>
          <div className="text-right text-xs text-foreground-muted">
            <p className="font-medium">Session</p>
            <p className="font-mono tabular-nums text-foreground/90">24h · mock feed</p>
          </div>
        </div>
      </div>

      <div
        className={`relative mt-4 min-h-0 min-w-0 max-w-full flex-1 overflow-hidden ${compact ? 'min-h-[300px]' : 'min-h-[280px]'}`}
      >
        <Plot
          data={data}
          layout={layout}
          config={{
            displayModeBar: false,
            responsive: true,
            staticPlot: false,
          }}
          useResizeHandler={true}
          className="h-full w-full min-w-0 max-w-full min-h-[240px] sm:min-h-[280px]"
          style={{ width: '100%', height: '100%', maxWidth: '100%', minWidth: 0 }}
        />
      </div>
    </section>
  )
}
