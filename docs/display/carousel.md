# Carousel

Stepped slide deck with keyboard arrow support.

```html live
<laros-carousel style="width:100%;max-width:28rem"></laros-carousel>
<script type="module">
el.slides = [{"id":"s1","title":"Slide 1 — Tokens","description":"Light and dark CSS variables stay strictly paired."},{"id":"s2","title":"Slide 2 — Primitives","description":"68 Light-DOM elements built with Lit 3 and Zag.js."},{"id":"s3","title":"Slide 3 — Motion","description":"Reduced-motion safe transitions out of the box."}]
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

Tag name: `<laros-carousel>` (modelled on shadcn/ui **Carousel**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `orientation` | `select` | `horizontal` | `horizontal`, `vertical` |
| `loop` | `boolean` | `true` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `slides` | `LarosCarouselSlide[]` | `{ id?: string, title?: string, description?: string, content?: string }` |

## Events

| Event | Description |
| --- | --- |
| `laros-slide-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
