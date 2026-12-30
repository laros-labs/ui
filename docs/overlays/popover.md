# Popover

Anchored floating panel triggered on click.

```html live
<laros-popover trigger-label="Dimensions" heading="Layer size" body="Width 320px · Height 180px · Auto-layout enabled." placement="bottom"></laros-popover>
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

Tag name: `<laros-popover>` (modelled on shadcn/ui **Popover**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Open popover` | — |
| `heading` | `text` | `Metadata` | — |
| `placement` | `select` | `bottom-start` | `bottom-start`, `bottom`, `top`, `right` |

## Events

| Event | Description |
| --- | --- |
| `laros-open-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
