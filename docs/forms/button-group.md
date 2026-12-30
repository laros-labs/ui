# Button Group

Seamlessly joins adjacent buttons into a horizontal or vertical control strip.

```html live
<laros-button-group product="core" label="View mode" orientation="horizontal">
  <laros-button variant="outline" size="sm" label="List"></laros-button>
  <laros-button variant="outline" size="sm" label="Grid"></laros-button>
</laros-button-group>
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

Tag name: `<laros-button-group>` (modelled on shadcn/ui **Button Group**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `View mode` | — |
| `orientation` | `select` | `horizontal` | `horizontal`, `vertical` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
