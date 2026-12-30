/**
 * Optional `@laros/ui/charts` subpath exporting `<laros-echart>` backed by modular `echarts/core`.
 */
import { LarosEChartElement } from './echart.ts'

export { LarosEChartElement }
export { buildLarosEChartsTheme, readLarosChartTokens } from './theme.ts'
export type { LarosEChartClickDetail, LarosEChartRenderer } from './echart.ts'
export type { LarosEChartsThemeTokens } from './theme.ts'

/** Registers `<laros-echart>` once when `customElements` is available. */
export function registerLarosCharts(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  if (!registry.get('laros-echart')) {
    registry.define('laros-echart', LarosEChartElement)
  }
}
