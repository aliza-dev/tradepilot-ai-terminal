import type { ReactElement, ReactNode } from 'react'

export interface LayoutProps {
  /** Main application content placed inside the root shell. */
  readonly children: ReactNode
}

/**
 * Root application layout: full-viewport shell for dashboard routes.
 * Add navigation, sidebars, and global notifications here as the product grows.
 */
export function Layout({ children }: LayoutProps): ReactElement {
  return <div className="min-h-screen bg-surface text-foreground">{children}</div>
}
