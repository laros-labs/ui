# Direction

Scoped LTR/RTL text direction container.

```html live
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:34rem">
  <laros-direction dir="ltr">
    <div style="border:1px solid var(--rule);border-radius:4px;padding:10px 12px">
      <div style="font-weight:600;font-size:13px">LTR (English)</div>
      <div style="font-size:12px;color:var(--body);margin-top:4px">Text and alignment flow left to right.</div>
    </div>
  </laros-direction>
  <laros-direction dir="rtl">
    <div style="border:1px solid var(--rule);border-radius:4px;padding:10px 12px">
      <div style="font-weight:600;font-size:13px">RTL (العربية)</div>
      <div style="font-size:12px;color:var(--body);margin-top:4px">يتدفق النص والمحاذاة من اليمين إلى اليسار.</div>
    </div>
  </laros-direction>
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

Tag name: `<laros-direction>` (modelled on shadcn/ui **Direction**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `dir` | `select` | `ltr` | `ltr`, `rtl` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
