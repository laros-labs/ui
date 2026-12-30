# Spinner

Reduced-motion-safe indeterminate activity indicator.

```html live
<div style="display:flex;gap:16px;align-items:center">
  <laros-spinner size="sm" label="Loading small"></laros-spinner>
  <laros-spinner size="md" label="Loading medium"></laros-spinner>
  <laros-spinner size="lg" label="Loading large"></laros-spinner>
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

Tag name: `<laros-spinner>` (modelled on shadcn/ui **Spinner**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `size` | `select` | `sm` | `sm`, `md`, `lg` |
| `label` | `text` | `Syncing` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
