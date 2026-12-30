# Alert Dialog

Confirmation dialog for irreversible or destructive actions.

```html live
<laros-button variant="destructive" label="Delete project" data-laros-open="demo-alert-dialog"></laros-button>
<laros-alert-dialog id="demo-alert-dialog" title="Delete project?" description="This removes the project and its configuration." confirm-label="Delete" cancel-label="Cancel"></laros-alert-dialog>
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

Tag name: `<laros-alert-dialog>` (modelled on shadcn/ui **Alert Dialog**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Erase preview` | — |
| `title` | `text` | `Erase this item?` | — |
| `destructive` | `boolean` | `true` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-cancel` | Dispatched when the component state changes. |
| `laros-confirm` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
