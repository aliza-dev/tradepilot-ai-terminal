import type { ReactElement } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'

/**
 * Application entry view: wraps the dashboard in the global layout shell.
 */
function App(): ReactElement {
  return (
    <ErrorBoundary>
      <Layout>
        <Dashboard />
      </Layout>
    </ErrorBoundary>
  )
}

export default App
