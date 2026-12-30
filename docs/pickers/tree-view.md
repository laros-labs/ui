# Tree View

Hierarchical expandable tree emitting laros-tree-expand and laros-tree-select.

```html live
<laros-tree-view product="core" label="Repository tree"></laros-tree-view>

<script type="module">
el.nodes = [{"id":"grp_ui","name":"packages/ui","children":[{"id":"dir_forms","name":"forms (16)"},{"id":"dir_pickers","name":"pickers (13)"},{"id":"dir_overlays","name":"overlays (14)"},{"id":"dir_display","name":"display (25)"}]},{"id":"grp_docs","name":"docs","children":[{"id":"doc_readme","name":"index.html"}]}]
el.expandedIds = ["grp_ui"]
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

Tag name: `<laros-tree-view>` (modelled on shadcn/ui **Tree View**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Repository tree` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `nodes` | `LarosTreeNode[]` | `{ id: string, name: string, children?: LarosTreeNode[], disabled?: boolean }` |

## Events

| Event | Description |
| --- | --- |
| `laros-tree-expand` | Dispatched when the component state changes. |
| `laros-tree-select` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
