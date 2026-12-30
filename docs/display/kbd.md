# Kbd

Monospace keyboard shortcut keycap indicator.

```html live
<div style="display:flex;gap:16px;align-items:center">
  <span class="l-kbd-group"><laros-kbd keys="⌘"></laros-kbd><laros-kbd keys="K"></laros-kbd></span>
  <span class="l-kbd-group"><laros-kbd keys="Shift"></laros-kbd><laros-kbd keys="Enter"></laros-kbd></span>
  <laros-kbd keys="Esc"></laros-kbd>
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

Tag name: `<laros-kbd>` (modelled on shadcn/ui **Kbd**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `keys` | `text` | `⌘,K` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
