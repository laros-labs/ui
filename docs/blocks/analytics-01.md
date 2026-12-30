# Analytics 01

High-density telemetry layout pairing KPI sparklines, a dual-axis Apache ECharts visualization with machined `dataZoom` slider, breakdown charts, and a stepped-opacity activity heatmap.

```html live block
<div style="display:flex;flex-direction:column;gap:1rem;">
  <header style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">
    <div>
      <div style="font-family:var(--font-display);font-size:1.125rem;font-weight:600;color:var(--ink);">Platform Telemetry</div>
      <div style="font-size:0.75rem;color:var(--muted);">Updated 2 minutes ago · UTC</div>
    </div>
    <div style="display:flex;align-items:center;gap:0.5rem;">
      <laros-badge product="core" variant="success" label="All Systems Operational"></laros-badge>
      <laros-button product="core" variant="outline" size="sm" label="Download PNG"></laros-button>
    </div>
  </header>

  <laros-stat-grid product="core" columns="4" gap="sm">
    <laros-stat id="a1-kpi1" label="Throughput" value="18.4k/m" delta="+14.2%" trend="up" tone="success" footer="vs last week"></laros-stat>
    <laros-stat id="a1-kpi2" label="Error Rate" value="0.14%" delta="-0.06%" trend="down" tone="info" footer="budget 0.50%"></laros-stat>
    <laros-stat id="a1-kpi3" label="Cache Hit" value="94.8%" delta="+1.9%" trend="up" tone="success" progress="95" footer="edge CDN"></laros-stat>
    <laros-stat id="a1-kpi4" label="Queue Depth" value="128" delta="+18%" trend="up" tone="warning" footer="worker pool 16"></laros-stat>
  </laros-stat-grid>

  <laros-echart
    id="a1-echart"
    product="core"
    title="Request volume & P95 latency"
    subtitle="Dual Y-axis · drag slider or scroll to zoom"
    height="300"
  ></laros-echart>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;">
    <laros-chart id="a1-donut" product="core" kind="donut" title="Traffic by Region"></laros-chart>
    <laros-chart id="a1-hbar" product="metior" kind="horizontal-bar" title="Top Endpoints" unit="%"></laros-chart>
  </div>

  <laros-heatmap id="a1-heat" product="core" title="Deployment Activity" unit="deploys" rows="7" show-legend></laros-heatmap>
</div>

<script type="module">
document.getElementById('a1-kpi1').sparkline = [12,15,14,17,16,19,22,24]
document.getElementById('a1-kpi2').sparkline = [9,8,7,6,7,5,4,3]
document.getElementById('a1-echart').option = {"tooltip":{"trigger":"axis","axisPointer":{"type":"shadow"}},"legend":{"top":0,"right":0,"data":["Requests","P95 (ms)"]},"grid":{"top":40,"right":16,"bottom":58,"left":16,"containLabel":true},"dataZoom":[{"type":"inside"},{"type":"slider","bottom":6,"height":20,"brushSelect":false,"showDetail":false}],"xAxis":{"type":"category","data":["Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon 2","Tue 2","Wed 2","Thu 2","Fri 2"]},"yAxis":[{"type":"value","name":"Req","splitNumber":4},{"type":"value","name":"ms","splitNumber":4,"splitLine":{"show":false}}],"series":[{"name":"Requests","type":"bar","data":[120,164,148,190,210,132,145,178,205,224,196,238]},{"name":"P95 (ms)","type":"line","yAxisIndex":1,"smooth":true,"showSymbol":false,"data":[42,58,49,71,64,38,44,55,68,74,61,59]}]}
document.getElementById('a1-donut').height = 190
document.getElementById('a1-donut').data = [{"label":"EU-West","value":48},{"label":"US-East","value":34},{"label":"AP-South","value":18}]
document.getElementById('a1-hbar').height = 190
document.getElementById('a1-hbar').data = [{"label":"/api/search","value":38},{"label":"/api/sync","value":26},{"label":"/api/auth","value":19},{"label":"/api/export","value":17}]
document.getElementById('a1-heat').cells = [{"date":"W01·D1","count":0},{"date":"W01·D2","count":2},{"date":"W01·D3","count":5},{"date":"W01·D4","count":1},{"date":"W01·D5","count":7},{"date":"W01·D6","count":3},{"date":"W01·D7","count":0},{"date":"W02·D1","count":4},{"date":"W02·D2","count":8},{"date":"W02·D3","count":2},{"date":"W02·D4","count":0},{"date":"W02·D5","count":6},{"date":"W02·D6","count":1},{"date":"W02·D7","count":3},{"date":"W03·D1","count":5},{"date":"W03·D2","count":0},{"date":"W03·D3","count":7},{"date":"W03·D4","count":4},{"date":"W03·D5","count":2},{"date":"W03·D6","count":6},{"date":"W03·D7","count":1},{"date":"W04·D1","count":0},{"date":"W04·D2","count":3},{"date":"W04·D3","count":8},{"date":"W04·D4","count":5},{"date":"W04·D5","count":2},{"date":"W04·D6","count":0},{"date":"W04·D7","count":4},{"date":"W05·D1","count":6},{"date":"W05·D2","count":1},{"date":"W05·D3","count":3},{"date":"W05·D4","count":7},{"date":"W05·D5","count":0},{"date":"W05·D6","count":4},{"date":"W05·D7","count":8},{"date":"W06·D1","count":2},{"date":"W06·D2","count":5},{"date":"W06·D3","count":1},{"date":"W06·D4","count":0},{"date":"W06·D5","count":6},{"date":"W06·D6","count":3},{"date":"W06·D7","count":7},{"date":"W07·D1","count":4},{"date":"W07·D2","count":0},{"date":"W07·D3","count":8},{"date":"W07·D4","count":2},{"date":"W07·D5","count":5},{"date":"W07·D6","count":1},{"date":"W07·D7","count":3},{"date":"W08·D1","count":7},{"date":"W08·D2","count":4},{"date":"W08·D3","count":0},{"date":"W08·D4","count":6},{"date":"W08·D5","count":2},{"date":"W08·D6","count":8},{"date":"W08·D7","count":5}]
</script>
```

## Components Used

- [`laros-stat-grid`](../display/stat-grid.md) & [`laros-stat`](../display/stat.md)
- [`laros-echart`](../display/echart.md) (`@laros/ui/charts`)
- [`laros-chart`](../display/chart.md) (`@unovis/ts`)
- [`laros-heatmap`](../display/heatmap.md)
- [`laros-badge`](../display/badge.md)
