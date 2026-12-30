/**
 * Optional `<laros-echart>` custom element wrapping modular `echarts/core`.
 */
import {
  BarChart,
  CandlestickChart,
  GaugeChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  TreemapChart,
} from 'echarts/charts'
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TitleComponent,
  ToolboxComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components'
import { init, use, type ECharts, type EChartsCoreOption } from 'echarts/core'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../primitives/index.ts'
import { buildLarosEChartsTheme } from './theme.ts'

export type LarosEChartRenderer = 'svg' | 'canvas'

export interface LarosEChartClickDetail {
  componentType?: string
  seriesName?: string
  name?: string
  dataIndex?: number
  value?: unknown
}

let echartsRegistered = false

function ensureEChartsRegistered(): void {
  if (echartsRegistered) return
  use([
    BarChart,
    LineChart,
    PieChart,
    ScatterChart,
    HeatmapChart,
    RadarChart,
    CandlestickChart,
    TreemapChart,
    GaugeChart,
    GridComponent,
    TooltipComponent,
    LegendComponent,
    TitleComponent,
    DataZoomComponent,
    VisualMapComponent,
    ToolboxComponent,
    MarkLineComponent,
    MarkAreaComponent,
    SVGRenderer,
    CanvasRenderer,
  ])
  echartsRegistered = true
}

/** Heavy-duty Light-DOM Apache ECharts wrapper for dashboards, heatmaps, zoom/brush, and complex series. */
export class LarosEChartElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    option: { attribute: false },
    renderer: { type: String, reflect: true },
    height: { type: Number },
    title: { type: String },
    subtitle: { type: String },
    loading: { type: Boolean, reflect: true },
    notMerge: { type: Boolean, attribute: 'not-merge' },
    autoresize: { type: Boolean },
  }

  declare option: EChartsCoreOption | null
  declare renderer: LarosEChartRenderer
  declare height: number
  declare title: string
  declare subtitle: string
  declare loading: boolean
  declare notMerge: boolean
  declare autoresize: boolean

  private instance: ECharts | null = null
  private mountedRenderer: LarosEChartRenderer | null = null
  private resizeObserver: ResizeObserver | null = null
  private themeObserver: MutationObserver | null = null

  constructor() {
    super()
    this.option = null
    this.renderer = 'svg'
    this.height = 280
    this.title = ''
    this.subtitle = ''
    this.loading = false
    this.notMerge = true
    this.autoresize = true
  }

  override disconnectedCallback(): void {
    this.disposeChart()
    super.disconnectedCallback()
  }

  protected override updated(changed: PropertyValues): void {
    if (typeof document === 'undefined' || !this.isConnected) {
      this.disposeChart()
      return
    }
    const surface = this.querySelector<HTMLElement>('.l-echart-surface')
    if (!surface) return

    const desiredRenderer: LarosEChartRenderer = this.renderer === 'canvas' ? 'canvas' : 'svg'
    if (!this.instance || this.mountedRenderer !== desiredRenderer || changed.has('product')) {
      this.mountChart(surface, desiredRenderer)
    } else if (changed.has('height')) {
      this.instance.resize()
    }
    this.syncOptionAndLoading()
    this.syncResizeObserver(surface)
  }

  private mountChart(surface: HTMLElement, renderer: LarosEChartRenderer): void {
    this.disposeChart()
    ensureEChartsRegistered()
    const chart = init(surface, buildLarosEChartsTheme(this), { renderer })
    chart.on('click', (params: Record<string, unknown>) => {
      this.emit<LarosEChartClickDetail>('laros-chart-click', {
        componentType: typeof params.componentType === 'string' ? params.componentType : undefined,
        seriesName: typeof params.seriesName === 'string' ? params.seriesName : undefined,
        name: typeof params.name === 'string' ? params.name : undefined,
        dataIndex: typeof params.dataIndex === 'number' ? params.dataIndex : undefined,
        value: params.value,
      })
    })
    this.instance = chart
    this.mountedRenderer = renderer
    this.observeTheme()
  }

  private syncOptionAndLoading(): void {
    if (!this.instance) return
    if (this.loading) {
      this.instance.showLoading('default', { text: 'Loading…', maskColor: 'transparent' })
    } else {
      this.instance.hideLoading()
    }
    if (this.option && typeof this.option === 'object') {
      this.instance.setOption(this.option, { notMerge: this.notMerge })
    }
  }

  private syncResizeObserver(surface: HTMLElement): void {
    if (!this.autoresize || typeof ResizeObserver === 'undefined') {
      this.resizeObserver?.disconnect()
      this.resizeObserver = null
      return
    }
    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver(() => {
        this.instance?.resize()
      })
      this.resizeObserver.observe(surface)
    }
  }

  private observeTheme(): void {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return
    if (this.themeObserver) return
    this.themeObserver = new MutationObserver(() => {
      const surface = this.querySelector<HTMLElement>('.l-echart-surface')
      if (!surface || !this.isConnected) return
      const desiredRenderer: LarosEChartRenderer = this.renderer === 'canvas' ? 'canvas' : 'svg'
      this.mountChart(surface, desiredRenderer)
      this.syncOptionAndLoading()
    })
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    })
  }

  private disposeChart(): void {
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
    this.themeObserver?.disconnect()
    this.themeObserver = null
    if (this.instance) {
      this.instance.dispose()
      this.instance = null
      this.mountedRenderer = null
    }
  }

  override render(): TemplateResult {
    const chartH = Number.isFinite(this.height) && this.height > 40 ? this.height : 280
    const hasHeader = this.title.length > 0 || this.subtitle.length > 0
    return html`
      <figure
        class=${cx('l-echart', this.loading && 'l-echart--loading')}
        data-slot="echart"
        data-engine="echarts"
      >
        ${
          hasHeader
            ? html`<div class="l-echart-header" data-slot="echart-header">
                ${this.title ? html`<figcaption class="l-echart-title">${this.title}</figcaption>` : nothing}
                ${this.subtitle ? html`<span class="l-echart-subtitle">${this.subtitle}</span>` : nothing}
              </div>`
            : nothing
        }
        <div
          class="l-echart-surface"
          role="img"
          aria-label=${this.title || 'echarts visualization'}
          style=${`height: ${chartH}px`}
        ></div>
      </figure>
    `
  }
}
