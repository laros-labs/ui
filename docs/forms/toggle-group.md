# Toggle Group

Grouped single or multi-select toggle buttons driven by Zag.

```html live
<laros-toggle-group product="core" label="Time window"></laros-toggle-group>

<script type="module">
el.items = [{"value":"day","label":"Day"},{"value":"week","label":"Week"},{"value":"month","label":"Month"}]
el.value = ["week"]
</script>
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

Tag name: `<laros-toggle-group>` (modelled on shadcn/ui **Toggle Group**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Time window` | — |
| `multiple` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosToggleGroupItem[]` | `{ value: string, label: string, disabled?: boolean, icon?: string }` |

## Events

| Event | Description |
| --- | --- |
| `laros-toggle-group-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
