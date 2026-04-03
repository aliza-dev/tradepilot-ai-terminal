import type { ComponentType } from 'react'

/**
 * `react-plotly.js/factory` is published as CJS. Vite/Rolldown may expose it as a nested
 * `{ default: fn }` chain instead of a callable default import — unwrap until we get a function.
 */
export function resolveCreatePlotlyComponent(
  imported: unknown,
): (plotly: unknown) => ComponentType<Record<string, unknown>> {
  let candidate: unknown = imported
  for (let depth = 0; depth < 8; depth += 1) {
    if (typeof candidate === 'function') {
      return candidate as (plotly: unknown) => ComponentType<Record<string, unknown>>
    }
    if (candidate !== null && typeof candidate === 'object' && 'default' in candidate) {
      candidate = (candidate as { default: unknown }).default
    } else {
      break
    }
  }
  throw new Error(
    'createPlotlyComponent could not be resolved: check react-plotly.js/factory CJS interop.',
  )
}
