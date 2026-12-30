# Avatar Group

Overlapping stack of avatars with overflow counter.

```html live
<laros-avatar-group max="3"></laros-avatar-group>
<script type="module">
el.items = [{"fallback":"AR","alt":"Alex Rivera"},{"fallback":"PN","alt":"Priya Nair"},{"fallback":"SC","alt":"Sam Chen"},{"fallback":"ML","alt":"Maya Lin"},{"fallback":"JB","alt":"Jon Bell"}]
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

Tag name: `<laros-avatar-group>` (modelled on shadcn/ui **Avatar Group**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `max` | `number` | `3` | 1–4 |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosAvatarItem[]` | `{ src?: string, alt?: string, fallback: string }` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
