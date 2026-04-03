import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { Columns } from 'lucide-react'
import {
  lazy,
  Suspense,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'

import { AnalysisToast } from '../components/AnalysisToast'
import { CommandPalette } from '../components/CommandPalette'
import { CryptoCoPilot } from '../components/CryptoCoPilot'
import { DraggableWidget } from '../components/DraggableWidget'
import { Navbar } from '../components/Navbar'
import { SidebarPanel } from '../components/SidebarPanel'
import { TickerTape } from '../components/TickerTape'
import { WhaleAlerts } from '../components/WhaleAlerts'
import { SkeletonMarketChart } from '../components/SkeletonLoader'
import { SentimentHeatmap } from '../components/SentimentHeatmap'
import { TechnicalIndicators } from '../components/TechnicalIndicators'
import { TimeMachineSlider } from '../components/TimeMachineSlider'
import { TradeHistory } from '../components/TradeHistory'
import { useTradingDashboard } from '../hooks/useTradingDashboard'
import { playUIAudio } from '../utils/audio'
import { sliceChartForTimeMachine } from '../utils/timeMachine'

/** Sortable dashboard tiles — default reading order: chart | AI, then history | whales. */
export type DashboardWidgetId = 'chart' | 'sidebar' | 'history' | 'whales'

const DEFAULT_WIDGET_ORDER: DashboardWidgetId[] = ['chart', 'sidebar', 'history', 'whales']

/** Plotly is heavy; load it only for the dashboard route to keep first paint lean. */
const MarketChart = lazy(async () => {
  const mod = await import('../components/MarketChart')
  return { default: mod.MarketChart }
})

const transitionSmooth = 'transition-all duration-300 ease-in-out'

const eliteStaggerClass: Record<DashboardWidgetId, string> = {
  chart: 'animate-elite-stagger-in [animation-delay:100ms] motion-reduce:animate-none',
  sidebar: 'animate-elite-stagger-in [animation-delay:240ms] motion-reduce:animate-none',
  history: 'animate-elite-stagger-in [animation-delay:380ms] motion-reduce:animate-none',
  whales: 'animate-elite-stagger-in [animation-delay:520ms] motion-reduce:animate-none',
}

/**
 * Primary trading dashboard: agent orchestration, positions, and market telemetry.
 */
export function Dashboard(): ReactElement {
  const {
    selectedCoin,
    setSelectedCoin,
    currentPrice,
    chartData,
    compareCoin,
    setCompareCoin,
    comparePrice,
    compareChartData,
    aiDecision,
    aiReasoning,
    confidenceScore,
    takeProfitPrice,
    stopLossPrice,
    isAILoading,
    runAIAgent,
    tradeHistory,
  } = useTradingDashboard()

  const [compareMode, setCompareMode] = useState(false)
  /** 0 = −30d … 29 = today; drives sliced chart + mock backtest badge. */
  const [timeMachineDay, setTimeMachineDay] = useState(29)
  const [widgetOrder, setWidgetOrder] = useState<DashboardWidgetId[]>(DEFAULT_WIDGET_ORDER)

  const primaryChartSliced = useMemo(
    () => sliceChartForTimeMachine(chartData, timeMachineDay),
    [chartData, timeMachineDay],
  )
  const compareChartSliced = useMemo(
    () => sliceChartForTimeMachine(compareChartData, timeMachineDay),
    [compareChartData, timeMachineDay],
  )

  const displayPrimaryPrice =
    primaryChartSliced.y[primaryChartSliced.y.length - 1] ?? currentPrice
  const displayComparePrice =
    compareChartSliced.y[compareChartSliced.y.length - 1] ?? comparePrice

  const isTimeMachinePresent = timeMachineDay === 29

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const prevAILoading = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) {
      return
    }
    setWidgetOrder((items) => {
      const oldIndex = items.indexOf(active.id as DashboardWidgetId)
      const newIndex = items.indexOf(over.id as DashboardWidgetId)
      if (oldIndex === -1 || newIndex === -1) {
        return items
      }
      return arrayMove(items, oldIndex, newIndex)
    })
  }, [])

  useEffect(() => {
    if (prevAILoading.current && !isAILoading && aiDecision !== null) {
      if (aiDecision === 'BUY') {
        playUIAudio('success')
      } else if (aiDecision === 'SELL') {
        playUIAudio('alert')
      }
      startTransition(() => {
        setToastMessage(`AI Analysis Complete: ${aiDecision}`)
      })
    }
    prevAILoading.current = isAILoading
  }, [isAILoading, aiDecision])

  const dismissToast = useCallback(() => {
    setToastMessage(null)
  }, [])

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  const openCommandPalette = useCallback(() => {
    setCommandPaletteOpen(true)
  }, [])

  const viewTradeHistory = useCallback(() => {
    document.getElementById('trade-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const chartBlock = (
    <div className={`flex min-h-0 flex-1 flex-col ${transitionSmooth}`}>
      <div
        className={`mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-center sm:justify-between ${transitionSmooth}`}
      >
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Market</h2>
          <p className="text-[11px] text-foreground-muted">Intraday mock series</p>
        </div>
        <button
          type="button"
          onClick={() => setCompareMode((v) => !v)}
          aria-pressed={compareMode}
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium shadow-inner shadow-black/20 sm:text-sm ${transitionSmooth} ${
            compareMode
              ? 'border-accent-active/50 bg-accent-active/15 text-accent-active shadow-[0_0_20px_-10px_rgba(129,140,248,0.5)]'
              : 'border-white/[0.08] bg-white/[0.04] text-foreground-muted hover:border-accent-active/35 hover:bg-white/[0.07] hover:text-foreground'
          }`}
        >
          <Columns className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
          <span>{compareMode ? 'Compare on' : 'Compare mode'}</span>
        </button>
      </div>

      <TimeMachineSlider
        dayIndex={timeMachineDay}
        onDayChange={setTimeMachineDay}
        symbol={selectedCoin}
      />

      <div
        className={`min-h-0 flex-1 ${transitionSmooth} ${
          compareMode
            ? 'grid w-full grid-cols-1 gap-4 lg:grid-cols-2 lg:divide-x lg:divide-gray-800'
            : 'flex flex-col'
        }`}
      >
        <Suspense fallback={<SkeletonMarketChart />}>
          <div
            className={`flex w-full min-h-[350px] flex-col ${compareMode ? 'min-w-0' : 'min-h-0 flex-1'}`}
          >
            <MarketChart
              key={`primary-${selectedCoin}`}
              coin={selectedCoin}
              price={displayPrimaryPrice}
              chartData={primaryChartSliced}
              aiDecision={isTimeMachinePresent ? aiDecision : null}
              isAILoading={isAILoading}
              takeProfitPrice={isTimeMachinePresent ? takeProfitPrice : null}
              stopLossPrice={isTimeMachinePresent ? stopLossPrice : null}
              compact={compareMode}
              variant="primary"
            />
          </div>
        </Suspense>
        {compareMode ? (
          <Suspense fallback={<SkeletonMarketChart />}>
            <div className="flex w-full min-h-[350px] min-w-0 flex-col">
              <MarketChart
                key={`compare-${compareCoin}`}
                coin={compareCoin}
                price={displayComparePrice}
                chartData={compareChartSliced}
                aiDecision={null}
                isAILoading={false}
                compact
                variant="compare"
                instrumentSelector={{
                  value: compareCoin,
                  onChange: setCompareCoin,
                  excludeSymbol: selectedCoin,
                }}
              />
            </div>
          </Suspense>
        ) : null}
      </div>

      <TechnicalIndicators chartData={primaryChartSliced} />
    </div>
  )

  const renderWidgetBody = (id: DashboardWidgetId): ReactNode => {
    switch (id) {
      case 'chart':
        return chartBlock
      case 'sidebar':
        return (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:max-w-none">
            <SidebarPanel
              selectedCoin={selectedCoin}
              onSelectedCoinChange={setSelectedCoin}
              runAIAgent={runAIAgent}
              isAILoading={isAILoading}
              aiDecision={aiDecision}
              aiReasoning={aiReasoning}
              confidenceScore={confidenceScore}
            />
          </div>
        )
      case 'whales':
        return <WhaleAlerts />
      case 'history':
        return <TradeHistory entries={tradeHistory} />
      default: {
        const _exhaustive: never = id
        return _exhaustive
      }
    }
  }

  const widgetShellClass = (id: DashboardWidgetId): string => {
    switch (id) {
      case 'chart':
        return 'min-h-[min(52vh,520px)] lg:min-h-[440px]'
      case 'sidebar':
        return 'lg:max-h-[min(92vh,900px)]'
      case 'history':
        return ''
      case 'whales':
        return 'lg:max-h-[min(88vh,480px)]'
      default:
        return ''
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <div className="sticky top-0 z-50 animate-elite-stagger-in [animation-delay:30ms] motion-reduce:animate-none">
        <Navbar onOpenCommandPalette={openCommandPalette} />
        <TickerTape selectedCoin={selectedCoin} onSelectCoin={setSelectedCoin} />
      </div>

      <main className="mx-auto flex w-full max-w-[1600px] min-w-0 flex-1 flex-col gap-4 p-2 lg:gap-6 lg:p-4">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div
            className={`grid grid-cols-1 gap-4 ${transitionSmooth} sm:gap-6 lg:grid-cols-2 lg:items-start lg:gap-6 xl:grid-cols-12 xl:gap-6`}
          >
            <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
              {widgetOrder.map((wid) => (
                <DraggableWidget
                  key={wid}
                  id={wid}
                  className={`col-span-1 min-w-0 lg:col-span-1 xl:col-span-6 ${widgetShellClass(wid)} ${eliteStaggerClass[wid]}`}
                >
                  {renderWidgetBody(wid)}
                </DraggableWidget>
              ))}
            </SortableContext>
            <div className="col-span-1 min-w-0 lg:col-span-2 xl:col-span-12">
              <div className="animate-elite-stagger-in [animation-delay:660ms] motion-reduce:animate-none">
                <SentimentHeatmap />
              </div>
            </div>
          </div>
        </DndContext>
      </main>

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        selectedCoin={selectedCoin}
        onSelectCoin={setSelectedCoin}
        onRunAIAgent={runAIAgent}
        isAILoading={isAILoading}
        onViewTradeHistory={viewTradeHistory}
      />

      <AnalysisToast message={toastMessage} onDismiss={dismissToast} />

      <CryptoCoPilot activeSymbol={selectedCoin} />
    </div>
  )
}
