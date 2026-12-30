# Menubar

Desktop-style horizontal menu bar grouping nested commands.

```html live
<laros-menubar></laros-menubar>
<script type="module">
el.groups = [{"id":"file","label":"File","items":[{"value":"new","label":"New file","shortcut":"N"},{"value":"export","label":"Export JSON","shortcut":"E"}]},{"id":"view","label":"View","items":[{"value":"zoom-in","label":"Zoom in"},{"value":"zoom-out","label":"Zoom out"}]}]
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the overlays & feedback primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosOverlays } from '@laros/ui/primitives'

registerLarosOverlays()
```

Tag name: `<laros-menubar>` (modelled on shadcn/ui **Menubar**).

## Props & Attributes

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `menus` | `LarosMenubarGroup[]` | `{ id: string, label: string, items: LarosOverlayMenuItem[] }` |

## Events

| Event | Description |
| --- | --- |
| `laros-menu-select` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
