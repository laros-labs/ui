# Clipboard

One-click copy control with transient copied confirmation.

```html live
<laros-clipboard product="core" value="bun add @laros/ui" label="Copy install" copied-label="Copied"></laros-clipboard>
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

Tag name: `<laros-clipboard>` (modelled on shadcn/ui **Copy Button**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `value` | `text` | `bun add @laros/ui` | — |
| `label` | `text` | `Copy install` | — |
| `copiedLabel` | `text` | `Copied` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-copy` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
