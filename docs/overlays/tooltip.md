# Tooltip

Keyboard-accessible hint displayed on hover/focus.

```html live
<laros-tooltip product="core" trigger-label="Tooltip target" text="Keyboard accessible tooltip" placement="top"></laros-tooltip>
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

Tag name: `<laros-tooltip>` (modelled on shadcn/ui **Tooltip**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Tooltip target` | — |
| `text` | `text` | `Keyboard accessible tooltip` | — |
| `placement` | `select` | `top` | `top`, `bottom`, `left`, `right` |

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
