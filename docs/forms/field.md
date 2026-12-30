# Field

Form field wrapper pairing label, description, validation error, and control.

```html live
<laros-field product="core" label="Project name" description="Shown in navigation and search results." required>
  <laros-input value="Quarterly roadmap"></laros-input>
</laros-field>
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

Tag name: `<laros-field>` (modelled on shadcn/ui **Field**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Project name` | — |
| `description` | `text` | `Shown in navigation and search results.` | — |
| `error` | `text` | — | — |
| `required` | `boolean` | `true` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
