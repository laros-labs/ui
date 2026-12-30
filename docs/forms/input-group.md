# Input Group

Decorates an input with monospace prefix and suffix affixes.

```html live
<laros-input-group prefix="https://" suffix=".com" style="max-width:24rem">
  <laros-input placeholder="example" value="acme"></laros-input>
</laros-input-group>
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

Tag name: `<laros-input-group>` (modelled on shadcn/ui **Input Group**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `prefix` | `text` | `@` | — |
| `suffix` | `text` | `.local` | — |
| `invalid` | `boolean` | `false` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
