# Card

Flat container with 1px hairline border, heading, body, and optional footer.

```html live
<laros-card product="core" heading="Machined surface" description="1px hairline border, flat background, zero shadow." footer="variant=default" variant="default"></laros-card>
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

Tag name: `<laros-card>` (modelled on shadcn/ui **Card**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `heading` | `text` | `Machined surface` | — |
| `description` | `text` | `1px hairline border, flat background, zero shadow.` | — |
| `footer` | `text` | `variant=default` | — |
| `variant` | `select` | `default` | `default`, `muted` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
