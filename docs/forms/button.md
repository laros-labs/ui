# Button

Action trigger supporting primary, accent, secondary, outline, ghost, destructive, and link variants.

```html live
<laros-button variant="primary" size="md" label="Primary"></laros-button>
<laros-button variant="accent" size="md" label="Accent"></laros-button>
<laros-button variant="secondary" size="md" label="Secondary"></laros-button>
<laros-button variant="outline" size="md" label="Outline"></laros-button>
<laros-button variant="ghost" size="md" label="Ghost"></laros-button>
<laros-button variant="destructive" size="md" label="Destructive"></laros-button>
<laros-button variant="link" size="md" label="Link"></laros-button>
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

Tag name: `<laros-button>` (modelled on shadcn/ui **Button**).

## Semantic variants & sizes

```html live
<laros-button variant="success" size="sm" label="Success"></laros-button>
<laros-button variant="warning" size="sm" label="Warning"></laros-button>
<laros-button variant="error" size="sm" label="Error"></laros-button>
<laros-button variant="info" size="sm" label="Info"></laros-button>
<laros-button variant="outline" size="sm" label="sm"></laros-button>
<laros-button variant="outline" size="md" label="md"></laros-button>
<laros-button variant="outline" size="lg" label="lg"></laros-button>
<laros-button variant="outline" size="icon" label="+"></laros-button>
```

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Save changes` | — |
| `variant` | `select` | `primary` | `primary`, `accent`, `secondary`, `outline`, `ghost`, `destructive`, `link` |
| `size` | `select` | `md` | `sm`, `md`, `lg`, `icon` |
| `loading` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
