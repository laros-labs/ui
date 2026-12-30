# EChart (Apache ECharts)

Optional heavy-duty visualization wrapper exported from `@laros/ui/charts` — **not** imported by `@laros/ui`, `@laros/ui/primitives`, or `@laros/ui/embed`, so apps that only need standard UI components ship zero bytes of ECharts.

Uses modular `echarts/core` (`BarChart`, `LineChart`, `PieChart`, `ScatterChart`, `HeatmapChart`, `RadarChart`, `CandlestickChart`, `TreemapChart`, `GaugeChart`, `DataZoomComponent`, `VisualMapComponent`, `ToolboxComponent`, `MarkLineComponent`, `MarkAreaComponent`) with both SVG (default) and Canvas renderers, automatically themed from DESIGN.md CSS tokens across light/dark mode and product accents.

## Request Volume & Latency (Dual-Axis + Data Zoom)

```html live
<laros-echart
  product="core"
  title="Request volume & P95 latency"
  subtitle="Dual Y-axis with flat DESIGN.md theme and machined zoom slider"
  height="320"
></laros-echart>

<script type="module">
el.option = {"tooltip":{"trigger":"axis","axisPointer":{"type":"shadow"}},"legend":{"top":0,"right":0,"data":["Requests","P95 (ms)"]},"grid":{"top":40,"right":16,"bottom":58,"left":16,"containLabel":true},"dataZoom":[{"type":"inside"},{"type":"slider","bottom":6,"height":20,"brushSelect":false,"showDetail":false}],"xAxis":{"type":"category","data":["Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon 2","Tue 2","Wed 2","Thu 2","Fri 2"]},"yAxis":[{"type":"value","name":"Req","splitNumber":4},{"type":"value","name":"ms","splitNumber":4,"splitLine":{"show":false}}],"series":[{"name":"Requests","type":"bar","data":[120,164,148,190,210,132,145,178,205,224,196,238]},{"name":"P95 (ms)","type":"line","yAxisIndex":1,"smooth":true,"showSymbol":false,"data":[42,58,49,71,64,38,44,55,68,74,61,59]}]}
</script>
```

## Latency Percentiles with SLA Target

```html live
<laros-echart
  product="celo"
  title="Latency percentiles"
  subtitle="Multi-series smooth lines with dashed SLA threshold"
  height="280"
></laros-echart>

<script type="module">
el.option = {"tooltip":{"trigger":"axis"},"legend":{"top":0,"right":0,"data":["P50","P95","P99"]},"grid":{"top":40,"right":20,"bottom":24,"left":16,"containLabel":true},"xAxis":{"type":"category","boundaryGap":false,"data":["00:00","04:00","08:00","12:00","16:00","20:00","24:00"]},"yAxis":{"type":"value","name":"ms","max":160,"splitNumber":4},"series":[{"name":"P50","type":"line","smooth":true,"showSymbol":false,"data":[18,16,22,29,34,25,20]},{"name":"P95","type":"line","smooth":true,"showSymbol":false,"data":[46,41,58,76,84,66,52]},{"name":"P99","type":"line","smooth":true,"showSymbol":false,"data":[92,84,110,136,148,122,98],"markLine":{"silent":true,"symbol":"none","lineStyle":{"type":"dashed","width":1},"label":{"formatter":"SLA 140 ms","position":"insideEndTop"},"data":[{"yAxis":140}]}}]}
</script>
```

## Usage

Import `@laros/ui/charts` only in apps or routes that need complex visualizations.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosCharts } from '@laros/ui/charts'

registerLarosCharts()
```

Tag name: `<laros-echart>`.

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `renderer` | `select` | `svg` | `svg`, `canvas` |
| `height` | `number` | `280` | Container height in px |
| `title` | `text` | `""` | Header caption |
| `subtitle` | `text` | `""` | Secondary caption |
| `loading` | `boolean` | `false` | Show/hide ECharts loading overlay |
| `not-merge` | `boolean` | `true` | Replace previous option state on update |
| `autoresize` | `boolean` | `true` | Resize automatically via `ResizeObserver` |

### Structured properties

| Property | Type | Description |
| --- | --- | --- |
| `option` | `EChartsCoreOption` | Standard Apache ECharts option object |

### Events

| Event | Detail | When |
| --- | --- | --- |
| `laros-chart-click` | `{ componentType?, seriesName?, name?, dataIndex?, value? }` | User clicks a chart datum |

## Related

- [Chart (Unovis)](./chart.md)
- [Stat](./stat.md)
- [Stat Grid](./stat-grid.md)
- [Heatmap](./heatmap.md)
