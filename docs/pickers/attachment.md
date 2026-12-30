# Attachment

Drag-and-drop file attachment zone emitting laros-files-change.

```html live
<laros-attachment product="core" label="Drop Markdown or JSON files" accept=".md,.json,.txt" multiple></laros-attachment>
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

Tag name: `<laros-attachment>` (modelled on shadcn/ui **File Upload**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Drop Markdown or JSON files` | — |
| `accept` | `text` | `.md,.json,.txt` | — |
| `maxFiles` | `number` | `5` | 1–10 |
| `multiple` | `boolean` | `true` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-files-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
