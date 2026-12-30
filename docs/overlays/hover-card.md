# Hover Card

Preview card revealed on hover or focus over a reference.

```html live
<laros-hover-card trigger-label="@acme-design" heading="Acme Design System" body="Open-source components and tokens · updated 2 hours ago."></laros-hover-card>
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

Tag name: `<laros-hover-card>` (modelled on shadcn/ui **Hover Card**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Hover preview` | — |
| `heading` | `text` | `Acme Studio` | — |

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
