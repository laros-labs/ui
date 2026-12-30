# OS Window Chrome

Nine domain-free shell elements from `@laros/ui/chrome` for framing desktop-inspired workspaces, tabs, tables, stamps, and icons.

## Window

```html live
<laros-window filename="workspace/summary.txt" title="Project Summary">
  <div style="padding:12px;display:flex;flex-direction:column;gap:8px">
    <p style="margin:0;color:var(--body)">Crisp 1px hardware-grade window chrome with zero drop shadows.</p>
    <div style="display:flex;gap:8px">
      <laros-badge variant="success" label="Active"></laros-badge>
      <laros-badge variant="info" label="v0.1.0"></laros-badge>
    </div>
  </div>
</laros-window>
```

## Segmented Control

```html live
<laros-segmented label="View mode"></laros-segmented>
<script type="module">
el.items = [{"value":"list","label":"List"},{"value":"grid","label":"Grid"},{"value":"table","label":"Table"}]
el.value = "list"
</script>
```

## Tabs

```html live
<laros-tabs label="Sections"></laros-tabs>
<script type="module">
el.items = [{"value":"overview","label":"Overview"},{"value":"tokens","label":"Tokens"},{"value":"events","label":"Events"}]
el.value = "overview"
</script>
```

## Elements included

| Element | Purpose |
| --- | --- |
| `<laros-desk>` | Outer --item OS desk tray housing framed application windows. |
| `<laros-window>` | Framed OS window with 3 indicator dots, mono filename, and product chip. |
| `<laros-stamp>` | Square canonical brand pigment stamp for all 7 Laros products (including `@laros/ui`). |
| `<laros-icon>` | Built-in table of 1,512 Phosphor regular SVG icons with geometric fallback, `registerIcons()`, and `setIconResolver()`. |
| `<laros-tabs>` | Primary horizontal tab strip (`default` and `header` variants, optional icons and group separators) emitting `laros-tab-change`. |
| `<laros-menu>` | Compact chrome action menu with shortcuts. |
| `<laros-segmented>` | Tight pill-free segmented switcher (`default` and `subtle` variants) for mutually exclusive modes. |
| `<laros-recall-palette>` | Quick command palette listing destinations and stamps. |
| `<laros-table>` | Flat tabular data frame with hairline row rules. |
