# Calendar & Schedule 01

Split month calendar and upcoming agenda block using `<laros-calendar>`, `<laros-date-picker>`, `<laros-item>`, and status badges.

```html live block
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:1rem;align-items:start;">
  <div style="border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1rem;display:flex;flex-direction:column;gap:0.875rem;">
    <laros-calendar product="diary" value="2026-12-27" locale="en-US"></laros-calendar>
    <laros-separator product="diary"></laros-separator>
    <laros-date-picker product="diary" label="Jump to date" value="2026-12-27"></laros-date-picker>
  </div>

  <div style="border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:1rem;display:flex;flex-direction:column;gap:0.75rem;">
    <header style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
      <div>
        <div style="font-family:var(--font-display);font-size:0.9375rem;font-weight:600;color:var(--ink);">Agenda · Dec 27</div>
        <div style="font-size:0.75rem;color:var(--muted);">4 scheduled events</div>
      </div>
      <laros-button product="diary" variant="primary" size="sm" label="New event"></laros-button>
    </header>

    <div style="display:flex;flex-direction:column;gap:0.5rem;">
      <laros-item product="diary" title="Design Review" description="Chart & block visual parity" meta="09:30"></laros-item>
      <laros-item product="diary" title="Standup" description="Core platform sync" meta="11:00"></laros-item>
      <laros-item product="diary" title="Release Check" description="Verify docs & package pack" meta="14:30"></laros-item>
      <laros-item product="diary" title="Office Hours" description="Open Q&A session" meta="16:00"></laros-item>
    </div>

    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;padding-top:0.5rem;border-top:1px solid var(--rule);">
      <laros-badge product="diary" variant="info" label="4 Total"></laros-badge>
      <laros-badge product="diary" variant="success" label="2 Confirmed"></laros-badge>
      <laros-badge product="diary" variant="warning" label="1 Tentative"></laros-badge>
    </div>
  </div>
</div>
```

## Components Used

- [`laros-calendar`](../pickers/calendar.md), [`laros-date-picker`](../pickers/date-picker.md)
- [`laros-item`](../display/item.md), [`laros-badge`](../display/badge.md), [`laros-button`](../forms/button.md)
- [`laros-separator`](../display/separator.md)
