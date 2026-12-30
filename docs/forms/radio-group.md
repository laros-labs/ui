# Radio Group

Mutually exclusive choice set with keyboard arrow navigation.

```html live
<laros-radio-group product="core" label="Privacy tier" orientation="horizontal" value="private"></laros-radio-group>

<script type="module">
el.items = [{"value":"open","label":"Open"},{"value":"private","label":"Private"},{"value":"secret","label":"Secret"}]
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the forms primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosForms } from '@laros/ui/primitives'

registerLarosForms()
```

Tag name: `<laros-radio-group>` (modelled on shadcn/ui **Radio Group**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Privacy tier` | — |
| `value` | `select` | `private` | `open`, `private`, `secret` |
| `orientation` | `select` | `horizontal` | `horizontal`, `vertical` |
| `disabled` | `boolean` | `false` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `items` | `LarosRadioOption[]` | `{ value: string, label: string, disabled?: boolean, description?: string }` |

## Events

| Event | Description |
| --- | --- |
| `laros-radio-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
