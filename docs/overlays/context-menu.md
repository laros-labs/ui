# Context Menu

Right-click action menu bound to a target zone.

```html live
<laros-context-menu target-label="Right-click here"></laros-context-menu>
<script type="module">
el.items = [{"value":"copy","label":"Copy","shortcut":"⌘C"},{"value":"paste","label":"Paste","shortcut":"⌘V"},{"value":"sep_1","label":"","separator":true},{"value":"delete","label":"Delete","shortcut":"⌫","destructive":true}]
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

Tag name: `<laros-context-menu>` (modelled on shadcn/ui **Context Menu**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `targetLabel` | `text` | `Right-click zone` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
