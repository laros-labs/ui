# Date Picker

Input + calendar popover producing ISO date strings.

```html live
<laros-date-picker product="core" label="Effective date" value="2026-12-25"></laros-date-picker>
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

Tag name: `<laros-date-picker>` (modelled on shadcn/ui **Date Picker**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Effective date` | — |
| `value` | `text` | `2026-12-25` | — |
| `disabled` | `boolean` | `false` | — |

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
