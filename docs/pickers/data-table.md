# Data Table

Sortable, selectable tabular grid emitting laros-sort-change and laros-row-select.

```html live
<laros-data-table style="width:100%;max-width:44rem"></laros-data-table>
<script type="module">
el.columns = [{"key":"invoice","label":"Invoice"},{"key":"customer","label":"Customer"},{"key":"status","label":"Status"},{"key":"method","label":"Method"},{"key":"amount","label":"Amount","numeric":true}]
el.rows = [{"id":"1","invoice":"INV-001","customer":"Alex Rivera","status":"Paid","method":"Card","amount":"$250.00"},{"id":"2","invoice":"INV-002","customer":"Priya Nair","status":"Pending","method":"Transfer","amount":"$140.00"},{"id":"3","invoice":"INV-003","customer":"Sam Chen","status":"Paid","method":"Card","amount":"$490.00"}]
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

Tag name: `<laros-data-table>` (modelled on shadcn/ui **Data Table**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `sortDir` | `select` | `desc` | `asc`, `desc` |
| `selectable` | `boolean` | `true` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `columns` | `LarosDataColumn[]` | `{ key: string, label: string, sortable?: boolean, numeric?: boolean }` |
| `rows` | `LarosDataRow[]` | `{ id: string, [key: string]: unknown }` |

## Events

| Event | Description |
| --- | --- |
| `laros-row-select` | Dispatched when the component state changes. |
| `laros-sort-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
