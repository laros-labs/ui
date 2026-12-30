# Stat Grid

Responsive 1–6 column Light-DOM layout container for `<laros-stat>` KPI cards (collapses cleanly to 2 columns below `960px` and 1 column below `560px`).

```html live
<laros-stat-grid product="core" columns="4" gap="md">
  <laros-stat
    label="Active Projects"
    value="42"
    delta="+6.4%"
    trend="up"
    tone="success"
    description="Steady weekly growth"
    footer="vs last 30d"
  ></laros-stat>
  <laros-stat
    label="Latency P95"
    value="48 ms"
    delta="-8.2%"
    trend="down"
    tone="info"
    description="Faster after index pass"
    footer="median 21 ms"
  ></laros-stat>
  <laros-stat
    label="Error Rate"
    value="0.18%"
    delta="+0.04%"
    trend="up"
    tone="warning"
    description="Within budget"
    footer="threshold 0.50%"
  ></laros-stat>
  <laros-stat
    label="Uptime"
    value="99.98%"
    delta="0.0%"
    trend="neutral"
    tone="default"
    progress="99"
    footer="rolling 90d"
  ></laros-stat>
</laros-stat-grid>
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

Tag name: `<laros-stat-grid>`.

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `columns` | `number` | `4` | Clamped to `1–6` |
| `gap` | `select` | `md` | `sm`, `md`, `lg` |

## Related

- [Stat](./stat.md)
- [Chart](./chart.md)
- [Heatmap](./heatmap.md)
