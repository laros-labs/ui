# Separator

1px structural hairline rule between sections.

```html live
<div style="width:100%;max-width:22rem;display:flex;flex-direction:column;gap:10px">
  <div style="font-weight:600;color:var(--ink)">Component Library</div>
  <laros-separator orientation="horizontal"></laros-separator>
  <div style="display:flex;align-items:center;gap:12px;height:20px;color:var(--body);font-size:13px">
    <span>Docs</span>
    <laros-separator orientation="vertical"></laros-separator>
    <span>Themes</span>
    <laros-separator orientation="vertical"></laros-separator>
    <span>GitHub</span>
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

Tag name: `<laros-separator>` (modelled on shadcn/ui **Separator**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `orientation` | `select` | `horizontal` | `horizontal`, `vertical` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
