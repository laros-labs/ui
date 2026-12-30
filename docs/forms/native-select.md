# Native Select

Styled browser-native <select> emitting laros-change.

```html live
<laros-native-select label="Framework" placeholder="Choose a framework" value="lit" style="width:100%;max-width:18rem"></laros-native-select>
<script type="module">
el.options = [{"value":"lit","label":"Lit 3"},{"value":"astro","label":"Astro"},{"value":"react","label":"React"},{"value":"svelte","label":"Svelte"}]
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

Tag name: `<laros-native-select>` (modelled on shadcn/ui **Native Select**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Workspace` | — |
| `value` | `select` | `core` | `core`, `workspace`, `work` |
| `disabled` | `boolean` | `false` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `options` | `LarosNativeSelectOption[]` | `{ value: string, label: string, disabled?: boolean }` |

## Events

| Event | Description |
| --- | --- |
| `laros-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
