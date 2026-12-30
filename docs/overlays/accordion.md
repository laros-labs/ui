# Accordion

Vertically stacked disclosure panels with keyboard navigation.

```html live
<laros-accordion product="core" collapsible></laros-accordion>

<script type="module">
el.items = [{"value":"tokens","trigger":"How do Light and Dark tokens stay balanced?","content":"Brand fills stay constant while dark-mode accent lines lift in OKLCH to >= 4.75:1."},{"value":"zag","trigger":"Which library drives keyboard & ARIA states?","content":"Headless @zag-js/* machines connected to Light-DOM LitElement via ZagController."},{"value":"geometry","trigger":"What geometry rules are enforced?","content":"Zero gradients, zero box-shadow, and radii strictly between 0px and 4px."}]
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

Tag name: `<laros-accordion>` (modelled on shadcn/ui **Accordion**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `collapsible` | `boolean` | `true` | — |
| `multiple` | `boolean` | `false` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosAccordionItem[]` | `{ value: string, trigger: string, content: string, disabled?: boolean }` |

## Events

| Event | Description |
| --- | --- |
| `laros-accordion-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
