# Skeleton

Flat loading placeholder lines respecting reduced motion.

```html live
<div style="display:flex;align-items:center;gap:12px;width:100%;max-width:22rem">
  <laros-skeleton width="40px" height="40px" style="border-radius:50%;overflow:hidden;flex-shrink:0"></laros-skeleton>
  <div style="display:flex;flex-direction:column;gap:8px;flex:1">
    <laros-skeleton width="65%" height="14px"></laros-skeleton>
    <laros-skeleton width="100%" height="12px"></laros-skeleton>
    <laros-skeleton width="82%" height="12px"></laros-skeleton>
  </div>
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

Tag name: `<laros-skeleton>` (modelled on shadcn/ui **Skeleton**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `lines` | `number` | `2` | 1–5 |
| `height` | `text` | `12px` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
