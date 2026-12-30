/**
 * Interactive SVG chart primitive backed by `@unovis/ts` (and flat inline SVG for sparklines).
 */
import { html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { buildLinePath, formatCompactNumber, type LarosChartCurve } from './chart-geometry.ts'
import {
  CHART_PALETTE,
  mountUnovisChart,
  type LarosChartDatum,
  type LarosChartSeries,
  type ResolvedSeries,
  type UnovisMountHandle,
} from './chart-unovis.ts'

export type { LarosChartCurve, LarosChartDatum, LarosChartSeries }

export type LarosChartKind =
  | 'bar'
  | 'stacked-bar'
  | 'horizontal-bar'
  | 'line'
  | 'area'
  | 'sparkline'
  | 'donut'
  | 'radial'
  | 'burnup'

export interface LarosChartRangeOption {
  value: string
  label: string
}

export interface LarosChartRangeChangeDetail {
  range: string
}

/** Interactive SVG chart using `@unovis/ts` and Laros DESIGN.md CSS variables. */
export class LarosChartElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    kind: { type: String, reflect: true },
    curve: { type: String, reflect: true },
    data: { attribute: false },
    series: { attribute: false },
    categories: { attribute: false },
    ranges: { attribute: false },
    activeRange: { type: String, attribute: 'active-range' },
    height: { type: Number },
    title: { type: String },
    subtitle: { type: String },
    unit: { type: String },
    target: { type: Number },
    showGrid: { type: Boolean, attribute: 'show-grid' },
    showLegend: { type: Boolean, attribute: 'show-legend' },
    interactive: { type: Boolean },
    hiddenSeries: { state: true },
  }

  declare kind: LarosChartKind
  declare curve: LarosChartCurve
  declare data: LarosChartDatum[]
  declare series: LarosChartSeries[]
  declare categories: string[]
  declare ranges: LarosChartRangeOption[]
  declare activeRange: string
  declare height: number
  declare title: string
  declare subtitle: string
  declare unit: string
  declare target: number
  declare showGrid: boolean
  declare showLegend: boolean
  declare interactive: boolean
  declare hiddenSeries: string[]

  private unovisHandle: UnovisMountHandle | null = null

  constructor() {
    super()
    this.kind = 'bar'
    this.curve = 'monotone'
    this.data = []
    this.series = []
    this.categories = []
    this.ranges = []
    this.activeRange = ''
    this.height = 180
    this.title = ''
    this.subtitle = ''
    this.unit = ''
    this.target = 0
    this.showGrid = true
    this.showLegend = true
    this.interactive = true
    this.hiddenSeries = []
  }

  override disconnectedCallback(): void {
    this.destroyUnovis()
    super.disconnectedCallback()
  }

  protected override updated(_changed: PropertyValues): void {
    if (this.kind === 'sparkline' || typeof document === 'undefined' || !this.isConnected) {
      this.destroyUnovis()
      return
    }
    const host = this.querySelector<HTMLElement>('.l-chart-unovis-host')
    if (!host) return
    this.destroyUnovis()
    const model = this.resolveModel()
    const hasData = model.multiMode ? model.visibleSeries.length > 0 : model.rows.length > 0
    if (!hasData) return
    const chartH = Number.isFinite(this.height) && this.height > 20 ? this.height : 180
    this.unovisHandle = mountUnovisChart(host, {
      kind: this.kind,
      curve: this.getCurve(),
      height: chartH,
      unit: this.unit,
      target: this.target,
      showGrid: this.showGrid,
      interactive: this.interactive,
      rows: model.rows,
      categories: model.cats,
      visibleSeries: model.visibleSeries,
      multiMode: model.multiMode,
    })
  }

  private destroyUnovis(): void {
    if (this.unovisHandle) {
      this.unovisHandle.destroy()
      this.unovisHandle = null
    }
  }

  private getCurve(): LarosChartCurve {
    return this.curve === 'linear' || this.curve === 'step' ? this.curve : 'monotone'
  }

  private resolveModel(): {
    rows: LarosChartDatum[]
    cats: string[]
    allSeries: ResolvedSeries[]
    visibleSeries: ResolvedSeries[]
    multiMode: boolean
  } {
    const rows = Array.isArray(this.data) ? this.data : []
    const rawSeries = Array.isArray(this.series) ? this.series : []
    const hidden = new Set(Array.isArray(this.hiddenSeries) ? this.hiddenSeries : [])
    if (rawSeries.length > 0) {
      return this.resolveMultiSeries(rows, rawSeries, hidden)
    }
    const single: ResolvedSeries = {
      key: 'value',
      label: this.title || 'Value',
      color: rows[0]?.color || 'var(--accent)',
      dashed: false,
      values: rows.map((d) => (Number.isFinite(d.value) ? Math.max(0, d.value) : 0)),
    }
    return {
      rows,
      cats: rows.map((d) => d.label),
      allSeries: rows.length > 0 ? [single] : [],
      visibleSeries: rows.length > 0 ? [single] : [],
      multiMode: false,
    }
  }

  private resolveMultiSeries(
    rows: LarosChartDatum[],
    rawSeries: ReadonlyArray<LarosChartSeries>,
    hidden: ReadonlySet<string>,
  ) {
    const catList = Array.isArray(this.categories) ? this.categories : []
    const maxLen = Math.max(
      catList.length,
      ...rawSeries.map((s) => (Array.isArray(s.data) ? s.data.length : 0)),
    )
    const cats = Array.from({ length: maxLen }, (_, idx) => catList[idx] || String(idx + 1))
    const allSeries: ResolvedSeries[] = rawSeries.map((s, idx) => ({
      key: s.key || `series-${idx}`,
      label: s.label || s.key || `Series ${idx + 1}`,
      color: s.color || CHART_PALETTE[idx % CHART_PALETTE.length]!,
      dashed: Boolean(s.dashed || (this.kind === 'burnup' && idx === 0)),
      values: cats.map((_, i) => {
        const v = Array.isArray(s.data) ? s.data[i] : 0
        return Number.isFinite(v) ? Math.max(0, v!) : 0
      }),
    }))
    const visible = allSeries.filter((s) => !hidden.has(s.key))
    return {
      rows,
      cats,
      allSeries,
      visibleSeries: visible.length > 0 ? visible : allSeries.slice(0, 1),
      multiMode: true,
    }
  }

  private toggleSeries(key: string, allKeys: ReadonlyArray<string>): void {
    const current = Array.isArray(this.hiddenSeries) ? this.hiddenSeries : []
    if (current.includes(key)) {
      this.hiddenSeries = current.filter((k) => k !== key)
      return
    }
    if (allKeys.filter((k) => k !== key && !current.includes(k)).length === 0) return
    this.hiddenSeries = [...current, key]
  }

  private selectRange(range: string): void {
    this.activeRange = range
    this.emit<LarosChartRangeChangeDetail>('laros-range-change', { range })
  }

  private renderHeader(): TemplateResult | typeof nothing {
    const rangeList = Array.isArray(this.ranges) ? this.ranges : []
    if (!this.title && !this.subtitle && rangeList.length === 0) return nothing
    return html`
      <div class="l-chart-header" data-slot="chart-header">
        <div class="l-chart-headings">
          ${this.title ? html`<figcaption class="l-chart-title">${this.title}</figcaption>` : nothing}
          ${this.subtitle ? html`<span class="l-chart-subtitle">${this.subtitle}</span>` : nothing}
        </div>
        ${rangeList.length > 0 ? this.renderRanges(rangeList) : nothing}
      </div>
    `
  }

  private renderRanges(rangeList: ReadonlyArray<LarosChartRangeOption>): TemplateResult {
    return html`<div class="l-chart-ranges" role="group" aria-label="Chart range">
      ${rangeList.map((opt) => {
        const active = (this.activeRange || rangeList[0]?.value) === opt.value
        return html`<button
          type="button"
          class=${cx('l-chart-range-btn', active && 'l-chart-range-btn--active')}
          aria-pressed=${active ? 'true' : 'false'}
          data-range=${opt.value}
          @click=${() => this.selectRange(opt.value)}
        >
          ${opt.label}
        </button>`
      })}
    </div>`
  }

  private renderSparkline(rows: ReadonlyArray<LarosChartDatum>, chartH: number): TemplateResult {
    const viewW = 400
    const pad = 6
    const maxVal = Math.max(1, ...rows.map((d) => Math.max(0, d.value)))
    const innerW = viewW - pad * 2
    const innerH = Math.max(16, chartH - pad * 2)
    const pts = rows.map((d, idx) => ({
      x: rows.length <= 1 ? viewW / 2 : pad + (idx / (rows.length - 1)) * innerW,
      y: pad + innerH - (Math.max(0, d.value) / maxVal) * innerH,
    }))
    const accent = rows[0]?.color || 'var(--accent)'
    return svg`
      <svg class="l-chart-svg" viewBox=${`0 0 ${viewW} ${chartH}`} role="img" aria-label=${this.title || 'sparkline chart'} preserveAspectRatio="xMidYMid meet">
        ${pts.length > 0 ? svg`<path d=${buildLinePath(pts, this.getCurve())} fill="none" stroke=${accent} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />` : nothing}
      </svg>
    `
  }

  private renderLegend(
    rows: ReadonlyArray<LarosChartDatum>,
    allSeries: ReadonlyArray<ResolvedSeries>,
    multiMode: boolean,
  ): TemplateResult | typeof nothing {
    if (!this.showLegend || this.kind === 'sparkline') return nothing
    if (multiMode) {
      const hidden = new Set(Array.isArray(this.hiddenSeries) ? this.hiddenSeries : [])
      const allKeys = allSeries.map((s) => s.key)
      return html`<div class="l-chart-legend tabular-nums" data-slot="chart-legend">
        ${allSeries.map((s) => {
          const isHidden = hidden.has(s.key)
          const total = s.values.reduce((acc, v) => acc + v, 0)
          return html`<button
            type="button"
            class=${cx('l-chart-legend-btn', isHidden && 'l-chart-legend-btn--hidden')}
            aria-pressed=${isHidden ? 'false' : 'true'}
            data-series-key=${s.key}
            @click=${() => this.toggleSeries(s.key, allKeys)}
          >
            <span
              class="l-chart-swatch"
              style=${`background: ${s.color}`}
              aria-hidden="true"
            ></span>
            <span class="l-chart-legend-label">${s.label}</span>
            <span class="l-chart-legend-value">${formatCompactNumber(total, this.unit)}</span>
          </button>`
        })}
      </div>`
    }
    if (rows.length === 0) return nothing
    return html`<div class="l-chart-legend tabular-nums" data-slot="chart-legend">
      ${rows.map(
        (d, idx) =>
          html`<span class="l-chart-legend-item">
            <span
              class="l-chart-swatch"
              style=${`background: ${d.color || CHART_PALETTE[idx % CHART_PALETTE.length]!}`}
              aria-hidden="true"
            ></span>
            <span class="l-chart-legend-label">${d.label}</span>
            <span class="l-chart-legend-value">${formatCompactNumber(d.value, this.unit)}</span>
          </span>`,
      )}
    </div>`
  }

  override render(): TemplateResult {
    const { rows, allSeries, multiMode } = this.resolveModel()
    const chartH = Number.isFinite(this.height) && this.height > 20 ? this.height : 180
    return html`
      <figure
        class=${cx('l-chart', `l-chart--${this.kind}`)}
        data-slot="chart"
        data-kind=${this.kind}
      >
        ${this.renderHeader()}
        ${
          this.kind === 'sparkline'
            ? this.renderSparkline(rows, chartH)
            : html`<div
                class="l-chart-unovis-host"
                data-engine="unovis"
                role="img"
                aria-label=${this.title || `${this.kind} chart`}
                style=${`height: ${chartH}px`}
              ></div>`
        }
        ${this.renderLegend(rows, allSeries, multiMode)}
      </figure>
    `
  }
}
