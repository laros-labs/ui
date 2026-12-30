# Dashboard 01

A complete application dashboard matching shadcn/ui `dashboard-01` — collapsible sidebar rail, breadcrumb header, 4-column KPI strip, interactive multi-series area chart with range switcher, and searchable data table.

```html live block
<div style="display:grid;grid-template-columns:210px minmax(0,1fr);gap:1rem;align-items:start;">
  <laros-sidebar id="d1-sidebar" product="core" heading="Acme Cloud" open collapsible></laros-sidebar>

  <main style="display:flex;flex-direction:column;gap:1rem;min-width:0;">
    <header style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;padding-bottom:0.75rem;border-bottom:1px solid var(--rule);">
      <div style="display:flex;flex-direction:column;gap:0.25rem;min-width:0;">
        <laros-breadcrumb id="d1-breadcrumb" product="core"></laros-breadcrumb>
        <div style="font-family:var(--font-display);font-size:1.125rem;font-weight:600;color:var(--ink);">Overview</div>
      </div>
      <div style="display:flex;align-items:center;gap:0.5rem;">
        <laros-button product="core" variant="outline" size="sm" label="Export CSV"></laros-button>
        <laros-button product="core" variant="primary" size="sm" label="New report"></laros-button>
      </div>
    </header>

    <laros-stat-grid product="core" columns="4" gap="sm">
      <laros-stat label="Total Revenue" value="$48,290" delta="+12.5%" trend="up" tone="success" description="Strong Q4 momentum" footer="vs last 30d"></laros-stat>
      <laros-stat label="Active Seats" value="1,284" delta="+8.1%" trend="up" tone="info" description="14 new teams" footer="rolling 30d"></laros-stat>
      <laros-stat label="Avg. Latency" value="42 ms" delta="-9.4%" trend="down" tone="success" description="Faster edge cache" footer="p95 88 ms"></laros-stat>
      <laros-stat label="SLA Budget" value="99.96%" delta="-0.02%" trend="down" tone="warning" progress="96" footer="target 99.95%"></laros-stat>
    </laros-stat-grid>

    <laros-chart
      id="d1-chart"
      product="core"
      kind="area"
      curve="monotone"
      title="Traffic & Conversions"
      subtitle="Hover to inspect · click legend to toggle series"
      active-range="30d"
    ></laros-chart>

    <div style="border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:0.75rem;">
      <div style="font-family:var(--font-display);font-size:0.875rem;font-weight:600;color:var(--ink);margin-bottom:0.5rem;">Recent Invoices</div>
      <laros-data-table id="d1-table" product="core" searchable selectable page-size="5"></laros-data-table>
    </div>
  </main>
</div>

<script type="module">
document.getElementById('d1-sidebar').items = [{"id":"home","label":"Overview","href":"#","active":true},{"id":"analytics","label":"Analytics","href":"#"},{"id":"projects","label":"Projects","href":"#"},{"id":"invoices","label":"Invoices","href":"#"},{"id":"settings","label":"Settings","href":"#"}]
document.getElementById('d1-breadcrumb').items = [{"label":"Acme Cloud","href":"#"},{"label":"Overview"}]
document.getElementById('d1-chart').height = 200
document.getElementById('d1-chart').categories = ["W1","W2","W3","W4","W5","W6","W7","W8"]
document.getElementById('d1-chart').ranges = [{"value":"7d","label":"7d"},{"value":"30d","label":"30d"},{"value":"90d","label":"90d"}]
document.getElementById('d1-chart').series = [{"key":"visits","label":"Visits","data":[120,148,141,176,169,198,212,234]},{"key":"signups","label":"Conversions","data":[34,42,39,58,52,66,71,84],"color":"var(--color-canon)"}]
document.getElementById('d1-table').columns = [{"key":"invoice","label":"Invoice"},{"key":"customer","label":"Customer"},{"key":"status","label":"Status"},{"key":"method","label":"Method"},{"key":"amount","label":"Amount","numeric":true}]
document.getElementById('d1-table').rows = [{"id":"1","invoice":"INV-2041","customer":"Alex Rivera","status":"Paid","method":"Card","amount":"$1,240.00"},{"id":"2","invoice":"INV-2042","customer":"Priya Nair","status":"Pending","method":"Transfer","amount":"$840.00"},{"id":"3","invoice":"INV-2043","customer":"Sam Chen","status":"Paid","method":"Card","amount":"$2,490.00"},{"id":"4","invoice":"INV-2044","customer":"Maya Lopez","status":"Paid","method":"ACH","amount":"$620.00"},{"id":"5","invoice":"INV-2045","customer":"Jonas Lind","status":"Overdue","method":"Transfer","amount":"$1,100.00"}]
</script>
```

## Components Used

- [`laros-sidebar`](../display/sidebar.md)
- [`laros-breadcrumb`](../pickers/breadcrumb.md)
- [`laros-button`](../forms/button.md)
- [`laros-stat-grid`](../display/stat-grid.md) & [`laros-stat`](../display/stat.md)
- [`laros-chart`](../display/chart.md)
- [`laros-data-table`](../pickers/data-table.md)
