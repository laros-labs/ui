# Chart

Interactive SVG charts powered by `@unovis/ts` (Apache-2.0) and styled with flat Laros DESIGN.md CSS tokens (`--vis-*`) — zero gradients, zero shadows, automatic dark mode, and tabular monospace labels. Sparklines stay ultra-light inline SVG.

For heavy analytical charts (heatmaps, candlestick, treemap, radar, scatter, zoom/brush, canvas 100k+ points), use the separate optional [`@laros/ui/charts`](./echart.md) submodule (`<laros-echart>`).

Supports single-series `data` and multi-series `series` + `categories` across 9 chart kinds (`bar`, `stacked-bar`, `horizontal-bar`, `line`, `area`, `burnup`, `donut`, `radial`, `sparkline`), 3 curve modes (`monotone`, `linear`, `step`), clickable legend toggles, hover crosshairs with flat tooltips, and optional range switchers.

## Interactive Area (Multi-Series & Ranges)

```html live
<laros-chart
  product="core"
  kind="area"
  curve="monotone"
  title="Weekly throughput"
  subtitle="Hover to inspect · click legend to toggle series"
  active-range="30d"
></laros-chart>

<script type="module">
el.height = 190
el.categories = ["W1","W2","W3","W4","W5","W6","W7","W8"]
el.ranges = [{"value":"7d","label":"7d"},{"value":"30d","label":"30d"},{"value":"90d","label":"90d"}]
el.series = [
  {"key":"opened","label":"Opened","data":[24,31,28,42,39,48,44,53]},
  {"key":"completed","label":"Completed","data":[18,26,27,36,38,43,46,51],"color":"var(--color-canon)"}
]
</script>
```

## Stacked Bar & Horizontal Bar

```html live
<laros-chart
  product="work"
  kind="stacked-bar"
  title="Issues by status"
  subtitle="Grouped across sprints"
></laros-chart>

<script type="module">
el.height = 180
el.categories = ["S1","S2","S3","S4","S5","S6"]
el.series = [
  {"key":"done","label":"Done","data":[14,18,22,19,25,29],"color":"var(--color-success)"},
  {"key":"progress","label":"In Progress","data":[8,7,9,6,8,5],"color":"var(--color-warning)"},
  {"key":"todo","label":"Queued","data":[6,4,5,7,4,3],"color":"var(--color-info)"}
]
</script>
```

```html live
<laros-chart
  product="metior"
  kind="horizontal-bar"
  title="Bundle share"
  unit="%"
></laros-chart>

<script type="module">
el.height = 180
el.data = [
  {"label":"Core","value":42},
  {"label":"Charts","value":28},
  {"label":"Forms","value":36},
  {"label":"Overlays","value":19},
  {"label":"Pickers","value":31}
]
</script>
```

## Donut & Radial Gauge

```html live
<laros-chart product="core" kind="donut" title="Distribution"></laros-chart>

<script type="module">
el.height = 180
el.data = [{"label":"Desktop","value":58},{"label":"Mobile","value":27},{"label":"Tablet","value":15}]
</script>
```

```html live
<laros-chart product="celo" kind="radial" title="Targets" unit="%"></laros-chart>

<script type="module">
el.height = 180
el.target = 100
el.data = [{"label":"Coverage","value":86},{"label":"Perf","value":94},{"label":"A11y","value":98}]
</script>
```

## Burn-up (Scope vs Completed)

```html live
<laros-chart
  product="canon"
  kind="burnup"
  curve="step"
  title="Cycle burn-up"
  subtitle="Dashed scope line against completed work"
></laros-chart>

<script type="module">
el.height = 180
el.target = 60
el.categories = ["D1","D2","D3","D4","D5","D6","D7"]
el.series = [
  {"key":"scope","label":"Scope","data":[42,42,48,48,52,52,52],"dashed":true},
  {"key":"done","label":"Completed","data":[6,14,21,29,38,44,49],"color":"var(--color-canon)"}
]
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the display & layout primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```

Tag name: `<laros-chart>` (modelled on shadcn/ui **Chart**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `kind` | `select` | `bar` | `bar`, `stacked-bar`, `horizontal-bar`, `line`, `area`, `burnup`, `donut`, `radial`, `sparkline` |
| `curve` | `select` | `monotone` | `monotone`, `linear`, `step` |
| `title` | `text` | `""` | — |
| `subtitle` | `text` | `""` | — |
| `unit` | `text` | `""` | Suffix appended to ticks and tooltips |
| `height` | `number` | `160` | SVG viewBox height in px |
| `target` | `number` | `0` | Optional dashed reference guideline (`> 0`) |
| `active-range` | `text` | `""` | Selected range button value |
| `show-grid` | `boolean` | `true` | Toggle horizontal Y-axis gridlines |
| `show-legend` | `boolean` | `true` | Toggle legend row |
| `interactive` | `boolean` | `true` | Enable hover crosshair and tooltip readout |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `data` | `LarosChartDatum[]` | `{ label: string, value: number, color?: string }` |
| `series` | `LarosChartSeries[]` | `{ key: string, label: string, data: number[], color?: string, dashed?: boolean }` |
| `categories` | `string[]` | X-axis category labels aligned to `series[n].data` |
| `ranges` | `LarosChartRangeOption[]` | `{ value: string, label: string }` |

### Events

| Event | Detail | When |
| --- | --- | --- |
| `laros-range-change` | `{ range: string }` | User clicks a range switcher button |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets and screen readers resolve native semantics cleanly. Inline SVGs carry `role="img"` and `aria-label`, interactive legend and range controls expose `aria-pressed` with `:focus-visible` accent outlines, tooltips use `role="status"`, and animations respect `prefers-reduced-motion: reduce`.

## Related

- [Stat](./stat.md)
- [Stat Grid](./stat-grid.md)
- [Heatmap](./heatmap.md)
- [Getting Started](../getting-started.md)
