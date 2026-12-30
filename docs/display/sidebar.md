# Sidebar

Collapsible workspace navigation rail.

```html live
<laros-sidebar product="core" heading="Workspace" open collapsible></laros-sidebar>

<script type="module">
el.items = [{"id":"home","label":"Home","href":"/","active":true},{"id":"workspace","label":"workspace","href":"/workspace"},{"id":"library","label":"Library","href":"/library"},{"id":"settings","label":"Settings","href":"/settings"}]
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the display & layout primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```

Tag name: `<laros-sidebar>` (modelled on shadcn/ui **Sidebar**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `heading` | `text` | `Workspace` | — |
| `open` | `boolean` | `true` | — |
| `collapsible` | `boolean` | `true` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosSidebarItem[]` | `{ id: string, label: string, href?: string, icon?: string, active?: boolean }` |

## Events

| Event | Description |
| --- | --- |
| `laros-navigate` | Dispatched when the component state changes. |
| `laros-sidebar-toggle` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
