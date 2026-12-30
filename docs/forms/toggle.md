# Toggle

Two-state pressable button emitting laros-toggle-change.

```html live
<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
  <laros-toggle variant="outline" label="Bold" pressed></laros-toggle>
  <laros-toggle variant="outline" tone="accent" label="Accent" pressed></laros-toggle>
  <laros-toggle variant="outline" label="Italic"></laros-toggle>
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

Tag name: `<laros-toggle>` (modelled on shadcn/ui **Toggle**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Pin` | — |
| `variant` | `select` | `outline` | `default`, `outline` |
| `pressed` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-toggle-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
