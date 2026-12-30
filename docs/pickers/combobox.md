# Combobox

Filterable item picker emitting laros-query-change and laros-combobox-change.

```html live
<laros-combobox product="core" label="Link item" placeholder="Search items…"></laros-combobox>

<script type="module">
el.items = [{"value":"rec_nora","label":"Nora Diaz"},{"value":"rec_clinic","label":"Acme Studio"},{"value":"rec_run","label":"Morning Run"},{"value":"rec_spec","label":"Design Spec"}]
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

Tag name: `<laros-combobox>` (modelled on shadcn/ui **Combobox**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Link item` | — |
| `placeholder` | `text` | `Search items…` | — |
| `disabled` | `boolean` | `false` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosSelectItem[]` | `{ value: string, label: string, disabled?: boolean, group?: string }` |

## Events

| Event | Description |
| --- | --- |
| `laros-combobox-change` | Dispatched when the component state changes. |
| `laros-query-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
