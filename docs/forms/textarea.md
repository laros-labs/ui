# Textarea

Multi-line text field with optional auto-grow behavior.

```html live
<laros-textarea product="core" placeholder="Write a note…" rows="3" auto-grow></laros-textarea>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the forms primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosForms } from '@laros/ui/primitives'

registerLarosForms()
```

Tag name: `<laros-textarea>` (modelled on shadcn/ui **Textarea**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `placeholder` | `text` | `Write a note…` | — |
| `rows` | `number` | `3` | 2–8 |
| `autoGrow` | `boolean` | `true` | — |
| `invalid` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-change` | Dispatched when the component state changes. |
| `laros-input` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
