# Sidebar 01

Collapsible workspace navigation shell combining `<laros-sidebar>`, `<laros-breadcrumb>`, `<laros-command>` quick jump, and a scrollable activity feed.

```html live block
<div style="display:grid;grid-template-columns:220px minmax(0,1fr);gap:1rem;align-items:start;">
  <laros-sidebar id="sb-nav" product="work" heading="Northwind" open collapsible></laros-sidebar>

  <div style="display:flex;flex-direction:column;gap:0.875rem;min-width:0;">
    <header style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;padding-bottom:0.625rem;border-bottom:1px solid var(--rule);">
      <laros-breadcrumb id="sb-crumb" product="work"></laros-breadcrumb>
      <div style="display:flex;align-items:center;gap:0.5rem;">
        <laros-kbd>⌘K</laros-kbd>
        <laros-avatar product="work" fallback="AR" size="sm"></laros-avatar>
      </div>
    </header>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;align-items:start;">
      <laros-command id="sb-cmd" product="work" placeholder="Jump to page or action…"></laros-command>

      <div style="border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--window);padding:0.75rem;">
        <div style="font-family:var(--font-display);font-size:0.875rem;font-weight:600;color:var(--ink);margin-bottom:0.5rem;">Recent Activity</div>
        <laros-scroll-area product="work" orientation="vertical" max-height="220px">
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            <laros-item product="work" title="Shipped charts PR" description="Merged Unovis + ECharts subpath" meta="12m ago"></laros-item>
            <laros-item product="work" title="Updated API docs" description="Refreshed rate-limit examples" meta="1h ago"></laros-item>
            <laros-item product="work" title="Invited Sam Chen" description="Added as workspace editor" meta="3h ago"></laros-item>
            <laros-item product="work" title="Rotated deploy key" description="Completed scheduled rotation" meta="Yesterday"></laros-item>
          </div>
        </laros-scroll-area>
      </div>
    </div>
  </div>
</div>

<script type="module">
document.getElementById('sb-nav').items = [{"id":"home","label":"Inbox","href":"#","active":true},{"id":"issues","label":"Issues","href":"#"},{"id":"cycles","label":"Cycles","href":"#"},{"id":"docs","label":"Docs","href":"#"},{"id":"team","label":"Team","href":"#"}]
document.getElementById('sb-crumb').items = [{"label":"Northwind","href":"#"},{"label":"Engineering","href":"#"},{"label":"Inbox"}]
document.getElementById('sb-cmd').items = [{"id":"new","label":"Create issue","group":"Actions","shortcut":"C"},{"id":"search","label":"Search workspace","group":"Navigate","shortcut":"/"},{"id":"theme","label":"Toggle dark mode","group":"Preferences","shortcut":"T"},{"id":"shortcuts","label":"Keyboard shortcuts","group":"Help","shortcut":"?"}]
</script>
```

## Components Used

- [`laros-sidebar`](../display/sidebar.md), [`laros-breadcrumb`](../pickers/breadcrumb.md)
- [`laros-command`](../pickers/command.md), [`laros-kbd`](../display/kbd.md)
- [`laros-scroll-area`](../display/scroll-area.md), [`laros-item`](../display/item.md), [`laros-avatar`](../display/avatar.md)
