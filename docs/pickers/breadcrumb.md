# Breadcrumb

Semantic trail emitting laros-navigate on item selection.

```html live
<laros-breadcrumb product="core" label="Location"></laros-breadcrumb>

<script type="module">
el.items = [{"label":"Home","href":"/"},{"label":"Library","href":"/library"},{"label":"Design System"}]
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

Tag name: `<laros-breadcrumb>` (modelled on shadcn/ui **Breadcrumb**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Location` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosBreadcrumbItem[]` | `{ label: string, href?: string }` |

## Events

| Event | Description |
| --- | --- |
| `laros-navigate` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
