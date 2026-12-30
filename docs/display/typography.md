# Typography

Canonical Public Sans & IBM Plex Mono text roles.

```html live
<laros-typography product="core" variant="h3" text="Public Sans body with IBM Plex Mono data."></laros-typography>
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

Tag name: `<laros-typography>` (modelled on shadcn/ui **Typography**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `variant` | `select` | `h3` | `h1`, `h2`, `h3`, `p`, `muted`, `code` |
| `text` | `text` | `Public Sans body with IBM Plex Mono data.` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
