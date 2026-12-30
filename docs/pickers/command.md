# Command

Grouped keyboard-navigable command palette list.

```html live
<laros-command product="core" placeholder="Filter commands…"></laros-command>

<script type="module">
el.items = [{"id":"cmd_open","label":"Open file","group":"Navigate","shortcut":"O"},{"id":"cmd_file","label":"File note","group":"Actions","shortcut":"N"},{"id":"cmd_lock","label":"Duplicate","group":"Privacy","shortcut":"L"}]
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

Tag name: `<laros-command>` (modelled on shadcn/ui **Command**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `placeholder` | `text` | `Filter commands…` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosCommandItem[]` | `{ id: string, label: string, group?: string, shortcut?: string, icon?: string, disabled?: boolean }` |

## Events

| Event | Description |
| --- | --- |
| `laros-command-select` | Dispatched when the component state changes. |
| `laros-query-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
