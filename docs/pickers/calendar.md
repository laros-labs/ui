# Calendar

Inline month grid for direct date selection.

```html live
<laros-calendar product="core" value="2026-12-25" locale="en-US"></laros-calendar>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the pickers & nav primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosPickers } from '@laros/ui/primitives'

registerLarosPickers()
```

Tag name: `<laros-calendar>` (modelled on shadcn/ui **Calendar**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `value` | `text` | `2026-12-25` | — |
| `locale` | `select` | `en-US` | `en-US`, `en-GB`, `es-ES`, `fr-FR` |

## Events

| Event | Description |
| --- | --- |
| `laros-date-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
