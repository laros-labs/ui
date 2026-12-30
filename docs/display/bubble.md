# Bubble

Flat message bubble for sent or received turns.

```html live
<div style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:26rem">
  <laros-bubble variant="received" text="Timestamp outside (default)." meta="09:41" timestamp-position="outside"></laros-bubble>
  <laros-bubble variant="sent" text="Timestamp inside bubble." meta="09:42" timestamp-position="inside"></laros-bubble>
  <laros-bubble variant="received" text="Timestamp hidden." meta="09:43" timestamp-position="hidden"></laros-bubble>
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

Tag name: `<laros-bubble>` (modelled on shadcn/ui **Chat Bubble**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `text` | `text` | `Saved 72 kg after the morning run.` | — |
| `meta` | `text` | `09:12` | — |
| `variant` | `select` | `received` | `received`, `sent` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
