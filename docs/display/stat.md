# Stat

Monospace tabular KPI card with semantic delta badge, optional inline SVG sparkline or progress bar, and comparison footer.

```html live
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem;">
  <laros-stat
    id="stat-a"
    product="core"
    label="Throughput"
    value="1,284"
    delta="+14.2%"
    trend="up"
    tone="success"
    description="Trending up this month"
    footer="vs last 30d"
  ></laros-stat>
  <laros-stat
    product="work"
    label="SLA Budget"
    value="84%"
    delta="-2.1%"
    trend="down"
    tone="warning"
    progress="84"
    footer="target 90%"
  ></laros-stat>
</div>

<script type="module">
el.sparkline = [18, 24, 21, 28, 33, 31, 39, 44]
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

Tag name: `<laros-stat>`.

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `""` | KPI title |
| `value` | `text` | `""` | Primary figure (`IBM Plex Mono`, `tabular-nums`) |
| `delta` | `text` | `""` | Optional badge text (e.g. `+14.2%`) |
| `trend` | `select` | `neutral` | `up`, `down`, `neutral` |
| `tone` | `select` | `default` | `default`, `success`, `warning`, `error`, `info` |
| `description` | `text` | `""` | Primary footer summary line |
| `footer` | `text` | `""` | Secondary monospace comparison line |
| `progress` | `number` | `-1` | `0–100` renders a flat progress bar; `< 0` hides it |

### Structured properties

| Property | Type | Description |
| --- | --- | --- |
| `sparkline` | `number[]` | Ordered numeric series rendered as a flat monotone SVG sparkline |

## Accessibility

Uses `tabular-nums` alignment so updating figures do not shift layout. Progress bars expose `role="progressbar"`, `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`.

## Related

- [Stat Grid](./stat-grid.md)
- [Chart](./chart.md)
- [Heatmap](./heatmap.md)
