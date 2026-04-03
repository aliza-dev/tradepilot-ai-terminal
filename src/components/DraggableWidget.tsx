import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripHorizontal } from 'lucide-react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

const transitionSmooth = 'transition-all duration-300 ease-in-out'

export interface DraggableWidgetProps {
  readonly id: string
  readonly children: ReactNode
  /** Extra classes on the sortable root (e.g. min-height for tall panels). */
  readonly className?: string
}

/**
 * Sortable shell with a top drag handle; content stays interactive outside the handle.
 */
export function DraggableWidget({ id, children, className = '' }: DraggableWidgetProps): ReactElement {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative flex min-h-0 flex-col ${transitionSmooth} ${
        isDragging ? 'z-[100] scale-[1.01] opacity-[0.97] shadow-2xl shadow-black/60 ring-1 ring-accent-active/40' : ''
      } ${className}`}
    >
      <div className="flex shrink-0 justify-center border-b border-white/[0.06] bg-white/[0.02] py-1.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          className={`flex cursor-grab touch-none items-center justify-center rounded-lg px-6 py-1 text-foreground-muted hover:bg-white/[0.06] hover:text-foreground active:cursor-grabbing ${transitionSmooth} focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-active/50`}
          aria-label={`Drag to reorder: ${id}`}
          {...listeners}
          {...attributes}
        >
          <GripHorizontal className="h-4 w-4 shrink-0 opacity-60" aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}
