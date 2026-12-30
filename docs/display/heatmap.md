# Heatmap

Flat stepped-opacity activity matrix built in pure SVG with keyboard navigation, tabular hover readout, and optional 5-step legend.

```html live
<laros-heatmap
  product="core"
  title="Commit activity"
  unit="commits"
  rows="7"
  show-legend
></laros-heatmap>

<script type="module">
el.cells = [{"date":"W01·D1","count":0},{"date":"W01·D2","count":2},{"date":"W01·D3","count":5},{"date":"W01·D4","count":1},{"date":"W01·D5","count":7},{"date":"W01·D6","count":3},{"date":"W01·D7","count":0},{"date":"W02·D1","count":4},{"date":"W02·D2","count":8},{"date":"W02·D3","count":2},{"date":"W02·D4","count":0},{"date":"W02·D5","count":6},{"date":"W02·D6","count":1},{"date":"W02·D7","count":3},{"date":"W03·D1","count":5},{"date":"W03·D2","count":0},{"date":"W03·D3","count":7},{"date":"W03·D4","count":4},{"date":"W03·D5","count":2},{"date":"W03·D6","count":6},{"date":"W03·D7","count":1},{"date":"W04·D1","count":0},{"date":"W04·D2","count":3},{"date":"W04·D3","count":8},{"date":"W04·D4","count":5},{"date":"W04·D5","count":2},{"date":"W04·D6","count":0},{"date":"W04·D7","count":4},{"date":"W05·D1","count":6},{"date":"W05·D2","count":1},{"date":"W05·D3","count":3},{"date":"W05·D4","count":7},{"date":"W05·D5","count":0},{"date":"W05·D6","count":4},{"date":"W05·D7","count":8},{"date":"W06·D1","count":2},{"date":"W06·D2","count":5},{"date":"W06·D3","count":1},{"date":"W06·D4","count":0},{"date":"W06·D5","count":6},{"date":"W06·D6","count":3},{"date":"W06·D7","count":7},{"date":"W07·D1","count":4},{"date":"W07·D2","count":0},{"date":"W07·D3","count":8},{"date":"W07·D4","count":2},{"date":"W07·D5","count":5},{"date":"W07·D6","count":1},{"date":"W07·D7","count":3},{"date":"W08·D1","count":7},{"date":"W08·D2","count":4},{"date":"W08·D3","count":0},{"date":"W08·D4","count":6},{"date":"W08·D5","count":2},{"date":"W08·D6","count":8},{"date":"W08·D7","count":5},{"date":"W09·D1","count":1},{"date":"W09·D2","count":3},{"date":"W09·D3","count":7},{"date":"W09·D4","count":0},{"date":"W09·D5","count":4},{"date":"W09·D6","count":6},{"date":"W09·D7","count":2},{"date":"W10·D1","count":5},{"date":"W10·D2","count":8},{"date":"W10·D3","count":1},{"date":"W10·D4","count":3},{"date":"W10·D5","count":0},{"date":"W10·D6","count":7},{"date":"W10·D7","count":4},{"date":"W11·D1","count":2},{"date":"W11·D2","count":6},{"date":"W11·D3","count":4},{"date":"W11·D4","count":8},{"date":"W11·D5","count":1},{"date":"W11·D6","count":0},{"date":"W11·D7","count":5},{"date":"W12·D1","count":3},{"date":"W12·D2","count":7},{"date":"W12·D3","count":2},{"date":"W12·D4","count":5},{"date":"W12·D5","count":4},{"date":"W12·D6","count":8},{"date":"W12·D7","count":6}]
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

Tag name: `<laros-heatmap>`.

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `title` | `text` | `""` | Header caption |
| `unit` | `text` | `events` | Unit label in hover readout and cell `aria-label` |
| `rows` | `number` | `7` | Row count (`1–24`) |
| `show-legend` | `boolean` | `true` | Toggle `Less … More` 5-step swatch legend |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `cells` | `LarosHeatmapCell[]` | `{ date: string, count: number, level?: 0 | 1 | 2 | 3 | 4, label?: string }` |

### Events

| Event | Detail | When |
| --- | --- | --- |
| `laros-cell-select` | `{ cell: LarosHeatmapCell, index: number }` | User clicks or presses Enter/Space on a cell |

## Accessibility

Every cell exposes `role="button"`, `tabindex="0"`, and a descriptive `aria-label` with its date and count. Keyboard focus moves the readout bar and outlines the cell with `var(--accent)`.

## Related

- [Chart](./chart.md)
- [Stat](./stat.md)
- [Stat Grid](./stat-grid.md)
