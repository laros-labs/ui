/**
 * Browser-only `@unovis/ts` mounting helpers for `<laros-chart>`.
 */
import { Area } from '@unovis/ts/components/area/index'
import { Axis } from '@unovis/ts/components/axis/index'
import { Crosshair } from '@unovis/ts/components/crosshair/index'
import { Donut } from '@unovis/ts/components/donut/index'
import { GroupedBar } from '@unovis/ts/components/grouped-bar/index'
import { Line } from '@unovis/ts/components/line/index'
import { StackedBar } from '@unovis/ts/components/stacked-bar/index'
import { Tooltip } from '@unovis/ts/components/tooltip/index'
import { SingleContainer } from '@unovis/ts/containers/single-container/index'
import { XYContainer } from '@unovis/ts/containers/xy-container/index'
import { CurveType } from '@unovis/ts/types/curve'
import { Orientation } from '@unovis/ts/types/position'
import { formatCompactNumber, type LarosChartCurve } from './chart-geometry.ts'

export interface LarosChartDatum {
  label: string
  value: number
  color?: string
}

export interface LarosChartSeries {
  key: string
  label: string
  data: number[]
  color?: string
  dashed?: boolean
}

export interface ResolvedSeries {
  key: string
  label: string
  color: string
  dashed: boolean
  values: number[]
}

interface UnovisChartConfig {
  kind: string
  curve: LarosChartCurve
  height: number
  unit: string
  target: number
  showGrid: boolean
  interactive: boolean
  rows: ReadonlyArray<LarosChartDatum>
  categories: ReadonlyArray<string>
  visibleSeries: ReadonlyArray<ResolvedSeries>
  multiMode: boolean
}

export interface UnovisMountHandle {
  destroy(): void
}

interface XYDatum {
  idx: number
  label: string
  values: number[]
  colors: string[]
}

export const CHART_PALETTE = [
  'var(--color-core)',
  'var(--color-work)',
  'var(--color-metior)',
  'var(--color-canon)',
  'var(--color-diary)',
  'var(--color-celo)',
]

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function toUnovisCurve(curve: LarosChartCurve): CurveType {
  if (curve === 'linear') return CurveType.Linear
  if (curve === 'step') return CurveType.StepAfter
  return CurveType.MonotoneX
}

function buildXYData(config: UnovisChartConfig): XYDatum[] {
  return config.categories.map((label, idx) => ({
    idx,
    label,
    values: config.visibleSeries.map((s) => s.values[idx] ?? 0),
    colors: config.visibleSeries.map((s, sIdx) =>
      config.multiMode
        ? s.color
        : config.rows[idx]?.color || CHART_PALETTE[(idx + sIdx) % CHART_PALETTE.length]!,
    ),
  }))
}

function formatTooltipRows(
  datum: XYDatum,
  series: ReadonlyArray<ResolvedSeries>,
  unit: string,
): string {
  const title = `<div class="l-chart-tooltip-title">${escapeHtml(datum.label)}</div>`
  const rows = series
    .map((s, i) => {
      const val = formatCompactNumber(datum.values[i] ?? 0, unit)
      const swatch = escapeHtml(datum.colors[i] ?? s.color)
      return `<div class="l-chart-tooltip-row"><span class="l-chart-swatch" style="background:${swatch}"></span><span class="l-chart-tooltip-label">${escapeHtml(s.label)}</span><span class="l-chart-tooltip-value">${escapeHtml(val)}</span></div>`
    })
    .join('')
  return `<div class="tabular-nums">${title}${rows}</div>`
}

function buildDonutMount(host: HTMLElement, config: UnovisChartConfig): UnovisMountHandle {
  const items = config.rows.map((d, idx) => ({
    label: d.label,
    value: Math.max(0, d.value),
    color: d.color || CHART_PALETTE[idx % CHART_PALETTE.length]!,
  }))
  const total = items.reduce((sum, it) => sum + it.value, 0)
  const isRadial = config.kind === 'radial'
  const lead = items[0]
  const centralLabel = isRadial
    ? formatCompactNumber(lead?.value ?? 0, config.unit)
    : formatCompactNumber(total, config.unit)
  const centralSubLabel = isRadial ? (lead?.label ?? '') : 'Total'

  const tooltip = config.interactive
    ? new Tooltip({
        triggers: {
          [Donut.selectors.segment]: (d: {
            data: { label: string; value: number; color: string }
          }) =>
            `<div class="tabular-nums"><div class="l-chart-tooltip-row"><span class="l-chart-swatch" style="background:${escapeHtml(d.data.color)}"></span><span class="l-chart-tooltip-label">${escapeHtml(d.data.label)}</span><span class="l-chart-tooltip-value">${escapeHtml(formatCompactNumber(d.data.value, config.unit))}</span></div></div>`,
        },
      })
    : undefined

  const donut = new Donut<{ label: string; value: number; color: string }>({
    value: (d: { label: string; value: number; color: string }) => d.value,
    color: (d: { label: string; value: number; color: string }) => d.color,
    arcWidth: isRadial ? 11 : 18,
    padAngle: items.length > 1 ? 0.03 : 0,
    cornerRadius: 2,
    centralLabel,
    centralSubLabel,
    showBackground: isRadial,
    duration: 0,
  })

  const container = new SingleContainer(
    host,
    {
      component: donut,
      tooltip,
      height: config.height,
      duration: 0,
    },
    items,
  )
  return { destroy: () => container.destroy() }
}

function buildLineLikeComponents(
  config: UnovisChartConfig,
  yAccessors: ReadonlyArray<(d: XYDatum) => number>,
): Array<Area<XYDatum> | Line<XYDatum>> {
  const curveType = toUnovisCurve(config.curve)
  const isArea = config.kind === 'area'
  const isBurnup = config.kind === 'burnup'
  const components: Array<Area<XYDatum> | Line<XYDatum>> = []

  if (isArea) {
    components.push(
      new Area<XYDatum>({
        x: (d: XYDatum) => d.idx,
        y: yAccessors as Array<(d: XYDatum) => number>,
        color: (_d: XYDatum[], i: number) => config.visibleSeries[i]?.color ?? 'var(--accent)',
        curveType,
        opacity: 0.14,
        duration: 0,
      }),
    )
  }

  config.visibleSeries.forEach((s, i) => {
    if (isBurnup && !s.dashed) {
      components.push(
        new Area<XYDatum>({
          x: (d: XYDatum) => d.idx,
          y: (d: XYDatum) => d.values[i] ?? 0,
          color: () => s.color,
          curveType,
          opacity: 0.14,
          duration: 0,
        }),
      )
    }
    components.push(
      new Line<XYDatum>({
        x: (d: XYDatum) => d.idx,
        y: (d: XYDatum) => d.values[i] ?? 0,
        color: () => s.color,
        curveType,
        lineWidth: 2,
        lineDashArray: s.dashed ? [5, 4] : undefined,
        duration: 0,
      }),
    )
  })
  return components
}

function buildXYComponents(
  config: UnovisChartConfig,
  yAccessors: ReadonlyArray<(d: XYDatum) => number>,
): Array<GroupedBar<XYDatum> | StackedBar<XYDatum> | Area<XYDatum> | Line<XYDatum>> {
  if (config.kind === 'stacked-bar') {
    return [
      new StackedBar<XYDatum>({
        x: (d: XYDatum) => d.idx,
        y: yAccessors as Array<(d: XYDatum) => number>,
        color: (_d: XYDatum, i: number) =>
          config.visibleSeries[i]?.color ?? CHART_PALETTE[i % CHART_PALETTE.length]!,
        roundedCorners: 2,
        barPadding: 0.18,
        duration: 0,
      }),
    ]
  }
  if (config.kind === 'horizontal-bar') {
    return [
      new GroupedBar<XYDatum>({
        x: (d: XYDatum) => d.idx,
        y: yAccessors as Array<(d: XYDatum) => number>,
        color: (d: XYDatum, i: number) =>
          (config.multiMode ? config.visibleSeries[i]?.color : d.colors[0]) ?? 'var(--accent)',
        orientation: Orientation.Horizontal,
        roundedCorners: 2,
        groupPadding: 0.28,
        duration: 0,
      }),
    ]
  }
  if (config.kind === 'bar') {
    return [
      new GroupedBar<XYDatum>({
        x: (d: XYDatum) => d.idx,
        y: yAccessors as Array<(d: XYDatum) => number>,
        color: (d: XYDatum, i: number) =>
          (config.multiMode ? config.visibleSeries[i]?.color : d.colors[0]) ?? 'var(--accent)',
        roundedCorners: 2,
        groupPadding: 0.26,
        barPadding: config.visibleSeries.length > 1 ? 0.12 : 0,
        duration: 0,
      }),
    ]
  }
  return buildLineLikeComponents(config, yAccessors)
}

function buildXYMount(host: HTMLElement, config: UnovisChartConfig): UnovisMountHandle {
  const data = buildXYData(config)
  const yAccessors = config.visibleSeries.map((_, i) => (d: XYDatum) => d.values[i] ?? 0)
  const isHorizontal = config.kind === 'horizontal-bar'
  const components = buildXYComponents(config, yAccessors)
  const catLabel = (v: number | Date): string => config.categories[Math.round(Number(v))] ?? ''
  const valLabel = (v: number | Date): string => formatCompactNumber(Number(v), config.unit)

  const xAxis = new Axis<XYDatum>({
    tickFormat: isHorizontal ? valLabel : catLabel,
    gridLine: isHorizontal && config.showGrid,
    tickLine: false,
    numTicks: isHorizontal ? 4 : Math.min(8, Math.max(1, config.categories.length)),
  })
  const yAxis = new Axis<XYDatum>({
    tickFormat: isHorizontal ? catLabel : valLabel,
    gridLine: !isHorizontal && config.showGrid,
    domainLine: false,
    tickLine: false,
    numTicks: isHorizontal ? Math.max(1, config.categories.length) : 4,
  })

  const tooltip = config.interactive ? new Tooltip({ followCursor: true }) : undefined
  const crosshair =
    config.interactive && !isHorizontal
      ? new Crosshair<XYDatum>({
          x: (d: XYDatum) => d.idx,
          y: yAccessors as Array<(d: XYDatum) => number>,
          color: (_d: XYDatum, i: number) => config.visibleSeries[i]?.color ?? 'var(--accent)',
          tooltip,
          template: (d: XYDatum) => formatTooltipRows(d, config.visibleSeries, config.unit),
        })
      : undefined

  const container = new XYContainer<XYDatum>(
    host,
    {
      components,
      xAxis,
      yAxis,
      crosshair,
      tooltip,
      height: config.height,
      duration: 0,
      padding: { top: 12, right: 16, bottom: 8, left: 8 },
      yDomain: !isHorizontal && config.target > 0 ? [0, config.target] : undefined,
    },
    data,
  )
  return { destroy: () => container.destroy() }
}

/** Mounts a `@unovis/ts` SVG chart inside `host` and returns a cleanup handle. */
export function mountUnovisChart(host: HTMLElement, config: UnovisChartConfig): UnovisMountHandle {
  host.innerHTML = ''
  if (config.kind === 'donut' || config.kind === 'radial') return buildDonutMount(host, config)
  return buildXYMount(host, config)
}
