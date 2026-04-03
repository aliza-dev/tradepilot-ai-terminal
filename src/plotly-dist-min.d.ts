/**
 * plotly.js-dist-min ships JS only; map the default export to Plotly's static API for the factory.
 */
declare module 'plotly.js-dist-min' {
  import type { PlotlyStatic } from 'plotly.js'
  const Plotly: PlotlyStatic
  export default Plotly
}
