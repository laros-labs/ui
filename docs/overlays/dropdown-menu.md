# Dropdown Menu

Anchored action menu with keyboard typeahead and shortcuts.

```html live
<laros-dropdown-menu trigger-label="Actions"></laros-dropdown-menu>
<script type="module">
el.items = [{"value":"open","label":"Open file","shortcut":"O"},{"value":"duplicate","label":"Duplicate","shortcut":"D"},{"value":"sep_1","label":"","separator":true},{"value":"delete","label":"Delete","shortcut":"⌫","destructive":true}]
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the overlays & feedback primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosOverlays } from '@laros/ui/primitives'

registerLarosOverlays()
```

Tag name: `<laros-dropdown-menu>` (modelled on shadcn/ui **Dropdown Menu**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Actions menu` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
