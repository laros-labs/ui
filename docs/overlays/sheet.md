# Sheet

Edge-docked side panel supporting left or right placement.

```html live
<laros-button variant="outline" label="Open sheet" data-laros-open="demo-sheet"></laros-button>
<laros-sheet id="demo-sheet" side="right" title="Filters" description="Refine visible items by status and owner.">
  <div style="display:flex;flex-direction:column;gap:12px">
    <laros-switch label="Active only" checked></laros-switch>
    <laros-switch label="Include archived"></laros-switch>
  </div>
</laros-sheet>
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

Tag name: `<laros-sheet>` (modelled on shadcn/ui **Sheet**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `side` | `select` | `right` | `right`, `left` |
| `triggerLabel` | `text` | `Open sheet` | — |
| `title` | `text` | `Inspector` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
