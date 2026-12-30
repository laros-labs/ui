# Drawer

Bottom drawer surface with zero shadow and 1px hairline border.

```html live
<laros-button variant="outline" label="Open drawer" data-laros-open="demo-drawer"></laros-button>
<laros-drawer id="demo-drawer" title="Quick actions" description="Choose an action for the selected item.">
  <div style="display:flex;flex-direction:column;gap:8px">
    <laros-button variant="outline" size="sm" label="Duplicate" data-laros-close="demo-drawer"></laros-button>
    <laros-button variant="outline" size="sm" label="Export JSON" data-laros-close="demo-drawer"></laros-button>
  </div>
</laros-drawer>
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

Tag name: `<laros-drawer>` (modelled on shadcn/ui **Drawer**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Open drawer` | — |
| `title` | `text` | `Quick actions` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
