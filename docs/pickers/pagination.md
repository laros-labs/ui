# Pagination

Page navigator with sibling windowing and tabular page counts.

```html live
<laros-pagination product="core"></laros-pagination>

<script type="module">
el.count = 84
el.pageSize = 10
el.page = 2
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

Tag name: `<laros-pagination>` (modelled on shadcn/ui **Pagination**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `count` | `number` | `84` | 10–200 |
| `pageSize` | `number` | `10` | 5–25 |
| `page` | `number` | `2` | 1–9 |

## Events

| Event | Description |
| --- | --- |
| `laros-page-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
