# Switch

Binary toggle switch emitting laros-switch-change.

```html live
<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
  <laros-switch label="Email alerts" checked></laros-switch>
  <laros-switch label="Accent tone" tone="accent" checked></laros-switch>
  <laros-switch label="Digest mode"></laros-switch>
</div>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the forms primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosForms } from '@laros/ui/primitives'

registerLarosForms()
```

Tag name: `<laros-switch>` (modelled on shadcn/ui **Switch**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Mask names on general route` | — |
| `checked` | `boolean` | `true` | — |
| `disabled` | `boolean` | `false` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-switch-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
