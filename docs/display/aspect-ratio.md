# Aspect Ratio

Responsive frame locking width-to-height ratio.

```html live
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:100%;max-width:34rem;align-items:start">
  <laros-aspect-ratio ratio="16/9"><div style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--font-mono);font-size:12px;border:1px solid var(--rule);border-radius:4px;color:var(--muted)">16:9</div></laros-aspect-ratio>
  <laros-aspect-ratio ratio="4/3"><div style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--font-mono);font-size:12px;border:1px solid var(--rule);border-radius:4px;color:var(--muted)">4:3</div></laros-aspect-ratio>
  <laros-aspect-ratio ratio="1/1"><div style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--font-mono);font-size:12px;border:1px solid var(--rule);border-radius:4px;color:var(--muted)">1:1</div></laros-aspect-ratio>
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

Tag name: `<laros-aspect-ratio>` (modelled on shadcn/ui **Aspect Ratio**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `ratio` | `select` | `16 / 9` | `16 / 9`, `4 / 3`, `1 / 1` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
