# Dialog

Modal dialog with focus trapping, backdrop, and ESC dismissal.

```html live
<laros-button variant="outline" label="Open dialog" data-laros-open="demo-dialog"></laros-button>
<laros-dialog id="demo-dialog" title="Edit profile" description="Changes apply immediately to your workspace.">
  <div style="display:flex;flex-direction:column;gap:12px;padding:8px 0">
    <laros-field label="Display name">
      <laros-input value="Alex Rivera"></laros-input>
    </laros-field>
    <div style="display:flex;justify-content:flex-end;gap:8px">
      <laros-button variant="outline" size="sm" label="Cancel" data-laros-close="demo-dialog"></laros-button>
      <laros-button variant="primary" size="sm" label="Save" data-laros-close="demo-dialog"></laros-button>
    </div>
  </div>
</laros-dialog>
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

Tag name: `<laros-dialog>` (modelled on shadcn/ui **Dialog**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `triggerLabel` | `text` | `Open dialog` | — |
| `title` | `text` | `Edit metadata` | — |
| `description` | `text` | `Changes apply immediately.` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
