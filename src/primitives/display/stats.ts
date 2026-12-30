/**
 * KPI stat card, responsive stat grid, and flat stepped-opacity activity heatmap primitives.
 */
import { html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { buildLinePath, formatCompactNumber } from './chart-geometry.ts'

export type LarosStatTrend = 'up' | 'down' | 'neutral'
export type LarosStatTone = 'default' | 'success' | 'warning' | 'error' | 'info'
export type LarosStatGridGap = 'sm' | 'md' | 'lg'

export interface LarosHeatmapCell {
  date: string
  count: number
  level?: 0 | 1 | 2 | 3 | 4
  label?: string
}

export interface LarosHeatmapSelectDetail {
  cell: LarosHeatmapCell
  index: number
}

const LEVEL_OPACITY: Readonly<Record<0 | 1 | 2 | 3 | 4, number>> = {
  0: 1,
  1: 0.22,
  2: 0.45,
  3: 0.72,
  4: 1,
}

function renderTrendIcon(trend: LarosStatTrend): TemplateResult {
  if (trend === 'up') {
    return svg`<svg class="l-stat-trend-icon" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
      <path d="M2 8.5 L6 4.5 L8.5 7 L10.5 3.5 M7.5 3.5 H10.5 V6.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`
  }
  if (trend === 'down') {
    return svg`<svg class="l-stat-trend-icon" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
      <path d="M2 3.5 L6 7.5 L8.5 5 L10.5 8.5 M7.5 8.5 H10.5 V5.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`
  }
  return svg`<svg class="l-stat-trend-icon" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
    <path d="M2.5 6 H9.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
  </svg>`
}

function renderSparklineSvg(values: ReadonlyArray<number>, tone: LarosStatTone): TemplateResult {
  const w = 120
  const h = 28
  const pad = 2
  const minVal = Math.min(...values)
  const maxVal = Math.max(...values)
  const span = maxVal - minVal || 1
  const pts = values.map((v, i) => ({
    x: values.length === 1 ? w / 2 : pad + (i / (values.length - 1)) * (w - pad * 2),
    y: pad + (1 - (v - minVal) / span) * (h - pad * 2),
  }))
  const path = buildLinePath(pts, 'monotone')
  const stroke =
    tone === 'success'
      ? 'var(--color-success)'
      : tone === 'warning'
        ? 'var(--color-warning)'
        : tone === 'error'
          ? 'var(--color-error)'
          : tone === 'info'
            ? 'var(--color-info)'
            : 'var(--accent)'
  return svg`
    <svg class="l-stat-sparkline" viewBox=${`0 0 ${w} ${h}`} aria-hidden="true" preserveAspectRatio="none">
      <path d=${path} fill="none" stroke=${stroke} stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `
}

/** Monospace tabular KPI card with optional semantic delta badge, sparkline, or progress bar. */
export class LarosStatElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    label: { type: String },
    value: { type: String },
    delta: { type: String },
    trend: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    description: { type: String },
    footer: { type: String },
    sparkline: { attribute: false },
    progress: { type: Number },
  }

  declare label: string
  declare value: string
  declare delta: string
  declare trend: LarosStatTrend
  declare tone: LarosStatTone
  declare description: string
  declare footer: string
  declare sparkline: number[]
  declare progress: number

  constructor() {
    super()
    this.label = ''
    this.value = ''
    this.delta = ''
    this.trend = 'neutral'
    this.tone = 'default'
    this.description = ''
    this.footer = ''
    this.sparkline = []
    this.progress = -1
  }

  override render(): TemplateResult {
    const safeSpark = Array.isArray(this.sparkline)
      ? this.sparkline.filter((n) => Number.isFinite(n))
      : []
    const hasProgress = Number.isFinite(this.progress) && this.progress >= 0
    const clampedProgress = hasProgress ? Math.max(0, Math.min(100, this.progress)) : 0
    const resolvedTone: LarosStatTone =
      this.tone === 'success' ||
      this.tone === 'warning' ||
      this.tone === 'error' ||
      this.tone === 'info'
        ? this.tone
        : 'default'
    const resolvedTrend: LarosStatTrend =
      this.trend === 'up' || this.trend === 'down' ? this.trend : 'neutral'

    return html`
      <article class=${cx('l-stat', `l-stat--${resolvedTone}`)} data-slot="stat">
        <header class="l-stat-header">
          <span class="l-stat-label">${this.label}</span>
          ${
            this.delta
              ? html`<span
                  class=${cx('l-stat-delta', `l-stat-delta--${resolvedTone}`)}
                  data-trend=${resolvedTrend}
                >
                  ${renderTrendIcon(resolvedTrend)}
                  <span class="tabular-nums">${this.delta}</span>
                </span>`
              : nothing
          }
        </header>
        <div class="l-stat-value tabular-nums">${this.value}</div>
        ${safeSpark.length > 0 ? renderSparklineSvg(safeSpark, resolvedTone) : nothing}
        ${
          hasProgress
            ? html`<div
                class="l-stat-progress"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow=${String(Math.round(clampedProgress))}
              >
                <span
                  class=${cx('l-stat-progress-fill', `l-stat-progress-fill--${resolvedTone}`)}
                  style=${`width: ${clampedProgress}%`}
                ></span>
              </div>`
            : nothing
        }
        ${
          this.description || this.footer
            ? html`<footer class="l-stat-footer">
                ${
                  this.description
                    ? html`<span class="l-stat-description">${this.description}</span>`
                    : nothing
                }
                ${this.footer ? html`<span class="l-stat-meta">${this.footer}</span>` : nothing}
              </footer>`
            : nothing
        }
      </article>
    `
  }
}

/** Responsive Light-DOM grid container for `<laros-stat>` KPI cards. */
export class LarosStatGridElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    columns: { type: Number, reflect: true },
    gap: { type: String, reflect: true },
  }

  declare columns: number
  declare gap: LarosStatGridGap

  private capturedNodes: ChildNode[] | null = null

  constructor() {
    super()
    this.columns = 4
    this.gap = 'md'
  }

  override connectedCallback(): void {
    if (
      this.capturedNodes === null &&
      typeof this.childNodes !== 'undefined' &&
      this.childNodes.length > 0
    ) {
      this.capturedNodes = Array.from(this.childNodes)
    }
    super.connectedCallback()
    this.syncHostVars()
  }

  protected override updated(_changed: PropertyValues): void {
    this.syncHostVars()
  }

  private syncHostVars(): void {
    const cols = this.clampedColumns()
    this.style?.setProperty?.('--l-stat-cols', String(cols))
  }

  private clampedColumns(): number {
    if (!Number.isFinite(this.columns)) return 4
    return Math.max(1, Math.min(6, Math.round(this.columns)))
  }

  override render(): TemplateResult {
    const cols = this.clampedColumns()
    const resolvedGap: LarosStatGridGap = this.gap === 'sm' || this.gap === 'lg' ? this.gap : 'md'
    return html`
      <div
        class=${cx('l-stat-grid', `l-stat-grid--gap-${resolvedGap}`)}
        data-slot="stat-grid"
        data-columns=${String(cols)}
        data-gap=${resolvedGap}
        style=${`--l-stat-cols: ${cols}`}
      >
        ${this.capturedNodes ?? nothing}
      </div>
    `
  }
}

function resolveCellLevel(cell: LarosHeatmapCell, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (
    cell.level === 0 ||
    cell.level === 1 ||
    cell.level === 2 ||
    cell.level === 3 ||
    cell.level === 4
  ) {
    return cell.level
  }
  if (!Number.isFinite(cell.count) || cell.count <= 0) return 0
  const ratio = cell.count / Math.max(1, maxCount)
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

/** Flat stepped-opacity activity heatmap matrix using SVG cells and tabular hover readout. */
export class LarosHeatmapElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    cells: { attribute: false },
    rows: { type: Number },
    title: { type: String },
    unit: { type: String },
    showLegend: { type: Boolean, attribute: 'show-legend', reflect: true },
    hoveredIndex: { state: true },
  }

  declare cells: LarosHeatmapCell[]
  declare rows: number
  declare title: string
  declare unit: string
  declare showLegend: boolean
  declare hoveredIndex: number

  constructor() {
    super()
    this.cells = []
    this.rows = 7
    this.title = ''
    this.unit = 'events'
    this.showLegend = true
    this.hoveredIndex = -1
  }

  private handleSelect(cell: LarosHeatmapCell, index: number): void {
    this.emit<LarosHeatmapSelectDetail>('laros-cell-select', { cell, index })
  }

  private renderReadout(list: ReadonlyArray<LarosHeatmapCell>, total: number): TemplateResult {
    const active =
      this.hoveredIndex >= 0 && this.hoveredIndex < list.length
        ? list[this.hoveredIndex]
        : undefined
    if (active) {
      const displayLabel = active.label || active.date
      const countText = `${formatCompactNumber(active.count)} ${this.unit || 'events'}`
      return html`<span class="l-heatmap-readout tabular-nums" data-slot="heatmap-readout">
        <strong>${countText}</strong> · ${displayLabel}
      </span>`
    }
    return html`<span class="l-heatmap-readout tabular-nums" data-slot="heatmap-readout">
      ${formatCompactNumber(total)} ${this.unit || 'events'} total
    </span>`
  }

  override render(): TemplateResult {
    const list = Array.isArray(this.cells) ? this.cells : []
    const rowCount =
      Number.isFinite(this.rows) && this.rows > 0 ? Math.min(24, Math.round(this.rows)) : 7
    const colCount = Math.max(1, Math.ceil(list.length / rowCount))
    const cellSize = 12
    const cellGap = 3
    const step = cellSize + cellGap
    const pad = 2
    const viewW = pad * 2 + colCount * cellSize + Math.max(0, colCount - 1) * cellGap
    const viewH = pad * 2 + rowCount * cellSize + Math.max(0, rowCount - 1) * cellGap
    const maxCount = list.reduce(
      (max, c) => Math.max(max, Number.isFinite(c.count) ? c.count : 0),
      0,
    )
    const total = list.reduce(
      (sum, c) => sum + (Number.isFinite(c.count) ? Math.max(0, c.count) : 0),
      0,
    )

    return html`
      <figure class="l-heatmap" data-slot="heatmap">
        <div class="l-heatmap-header">
          ${this.title ? html`<figcaption class="l-heatmap-title">${this.title}</figcaption>` : nothing}
          ${this.renderReadout(list, total)}
        </div>
        <div class="l-heatmap-scroll">
          <svg
            class="l-heatmap-svg"
            viewBox=${`0 0 ${viewW} ${viewH}`}
            width=${viewW}
            height=${viewH}
            role="img"
            aria-label=${this.title || 'activity heatmap'}
            @mouseleave=${() => {
              this.hoveredIndex = -1
            }}
          >
            ${list.map((cell, index) => {
              const col = Math.floor(index / rowCount)
              const row = index % rowCount
              const x = pad + col * step
              const y = pad + row * step
              const level = resolveCellLevel(cell, maxCount)
              const isActive = this.hoveredIndex === index
              const fill = level === 0 ? 'var(--item)' : 'var(--accent)'
              const opacity = LEVEL_OPACITY[level]
              const desc = `${cell.label || cell.date}: ${cell.count} ${this.unit || 'events'}`
              return svg`
                <rect
                  x=${x}
                  y=${y}
                  width=${cellSize}
                  height=${cellSize}
                  rx="2"
                  fill=${fill}
                  fill-opacity=${opacity}
                  stroke=${isActive ? 'var(--ink)' : 'var(--rule)'}
                  stroke-width=${isActive ? '1.25' : '0.75'}
                  class="l-heatmap-cell"
                  tabindex="0"
                  role="button"
                  aria-label=${desc}
                  data-level=${String(level)}
                  data-date=${cell.date}
                  @mouseenter=${() => {
                    this.hoveredIndex = index
                  }}
                  @focus=${() => {
                    this.hoveredIndex = index
                  }}
                  @blur=${() => {
                    if (this.hoveredIndex === index) this.hoveredIndex = -1
                  }}
                  @click=${() => this.handleSelect(cell, index)}
                  @keydown=${(e: KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      this.handleSelect(cell, index)
                    }
                  }}
                >
                  <title>${desc}</title>
                </rect>
              `
            })}
          </svg>
        </div>
        ${
          this.showLegend
            ? html`<div class="l-heatmap-legend" data-slot="heatmap-legend">
                <span class="l-heatmap-legend-text">Less</span>
                ${([0, 1, 2, 3, 4] as const).map(
                  (lvl) =>
                    html`<span
                      class="l-heatmap-swatch"
                      data-level=${String(lvl)}
                      style=${
                        lvl === 0
                          ? 'background: var(--item)'
                          : `background: var(--accent); opacity: ${LEVEL_OPACITY[lvl]}`
                      }
                      aria-hidden="true"
                    ></span>`,
                )}
                <span class="l-heatmap-legend-text">More</span>
              </div>`
            : nothing
        }
      </figure>
    `
  }
}
