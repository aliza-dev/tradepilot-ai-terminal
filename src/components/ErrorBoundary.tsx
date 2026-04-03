import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  readonly children: ReactNode
}

interface State {
  readonly hasError: boolean
  readonly message: string
}

/**
 * Catches render errors (including failed lazy chunks) so the shell never stays a blank screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unknown error' }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface px-6 py-12 text-center text-foreground">
          <p className="text-lg font-semibold">Something went wrong loading the app</p>
          <p className="max-w-md text-sm text-foreground-muted">
            Try a hard refresh. If this persists, check the browser console for details.
          </p>
          <pre className="max-h-40 max-w-full overflow-auto rounded-lg border border-white/10 bg-black/40 p-4 text-left font-mono text-xs text-rose-300">
            {this.state.message}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl border border-accent-active/40 bg-accent-active/15 px-4 py-2 text-sm font-medium text-accent-active hover:bg-accent-active/25"
          >
            Reload page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
