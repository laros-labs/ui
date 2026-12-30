# Scroll Area

Themed scrollable viewport with flat hairline scrollbar.

```html live
<laros-scroll-area max-height="160px" style="width:100%;max-width:20rem">
  <div style="display:flex;flex-direction:column;gap:6px;padding:10px;font-family:var(--font-mono);font-size:12px">
    <div>v1.9.0 — Keyboard navigation polish</div>
    <div>v1.8.2 — Dark surface contrast update</div>
    <div>v1.8.0 — Added aspect-ratio helper</div>
    <div>v1.7.4 — Fixed popover focus return</div>
    <div>v1.7.0 — Released toast store</div>
    <div>v1.6.1 — Tabular numeral alignment</div>
    <div>v1.6.0 — Added tree-view primitive</div>
    <div>v1.5.3 — Reduced-motion audit</div>
    <div>v1.5.0 — Carousel touch swipe</div>
    <div>v1.4.2 — Select typeahead fix</div>
    <div>v1.4.0 — Initial form shard</div>
  </div>
</laros-scroll-area>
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

Tag name: `<laros-scroll-area>` (modelled on shadcn/ui **Scroll Area**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `orientation` | `select` | `vertical` | `vertical`, `horizontal` |
| `maxHeight` | `text` | `120px` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
