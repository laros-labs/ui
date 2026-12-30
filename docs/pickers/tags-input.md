# Tags Input

Tokenized tag entry control emitting laros-tags-change.

```html live
<laros-tags-input product="core" label="Tags" placeholder="Add tag…"></laros-tags-input>

<script type="module">
el.value = ["design", "tokens"]
</script>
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

Tag name: `<laros-tags-input>` (modelled on shadcn/ui **Tags Input**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Tags` | — |
| `placeholder` | `text` | `Add tag…` | — |
| `disabled` | `boolean` | `false` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-tags-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
