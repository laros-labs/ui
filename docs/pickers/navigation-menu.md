# Navigation Menu

Top-level horizontal menu with expandable link panels.

```html live
<laros-navigation-menu label="Primary navigation"></laros-navigation-menu>
<script type="module">
el.items = [{"id":"docs","label":"Docs","href":"#docs"},{"id":"components","label":"Components","children":[{"id":"forms","label":"Forms","href":"#forms","description":"Buttons, inputs, toggles."},{"id":"overlays","label":"Overlays","href":"#overlays","description":"Dialogs, sheets, menus."}]},{"id":"pricing","label":"Pricing","href":"#pricing"}]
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

Tag name: `<laros-navigation-menu>` (modelled on shadcn/ui **Navigation Menu**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Product navigation` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosNavMenuItem[]` | `{ id: string, label: string, href?: string, children?: LarosNavMenuChild[] }` |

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
