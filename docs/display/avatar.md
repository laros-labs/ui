# Avatar

User or entity monogram with optional image fallback.

```html live
<div style="display:flex;gap:12px;align-items:center">
  <laros-avatar fallback="AR" size="sm"></laros-avatar>
  <laros-avatar fallback="PN" size="md"></laros-avatar>
  <laros-avatar fallback="SC" size="lg"></laros-avatar>
  <laros-avatar fallback="SQ" size="md" shape="square"></laros-avatar>
</div>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the display & layout primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```

Tag name: `<laros-avatar>` (modelled on shadcn/ui **Avatar**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `fallback` | `text` | `ND` | — |
| `alt` | `text` | `Nora Diaz` | — |
| `size` | `select` | `md` | `sm`, `md`, `lg` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
