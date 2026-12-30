# Badge

Compact monospace status chip.

```html live
<laros-badge variant="default" label="Default"></laros-badge>
<laros-badge variant="accent" label="Accent"></laros-badge>
<laros-badge variant="secondary" label="Secondary"></laros-badge>
<laros-badge variant="outline" label="Outline"></laros-badge>
<laros-badge variant="success" label="Success"></laros-badge>
<laros-badge variant="warning" label="Warning"></laros-badge>
<laros-badge variant="error" label="Error"></laros-badge>
<laros-badge variant="info" label="Info"></laros-badge>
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

Tag name: `<laros-badge>` (modelled on shadcn/ui **Badge**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `attested` | — |
| `variant` | `select` | `default` | `default`, `secondary`, `outline`, `destructive` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
