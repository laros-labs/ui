# Toaster

Notification region powered by larosToast.create().

```html live
<laros-button variant="info" size="sm" label="Info toast" data-laros-toast data-toast-type="info" data-toast-title="Sync complete" data-toast-description="All settings are up to date."></laros-button>
<laros-button variant="success" size="sm" label="Success toast" data-laros-toast data-toast-type="success" data-toast-title="Saved" data-toast-description="Preferences updated."></laros-button>
<laros-button variant="warning" size="sm" label="Warning toast" data-laros-toast data-toast-type="warning" data-toast-title="Quota at 85%" data-toast-description="Consider upgrading storage soon."></laros-button>
<laros-button variant="error" size="sm" label="Error toast" data-laros-toast data-toast-type="error" data-toast-title="Upload failed" data-toast-description="Check file size and retry."></laros-button>
<laros-toaster id="demo-toaster"></laros-toaster>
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

Tag name: `<laros-toaster>` (modelled on shadcn/ui **Sonner / Toast**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `placement` | `select` | `bottom-end` | `bottom-end`, `bottom-start`, `top-end`, `top-start` |
| `label` | `text` | `Notifications` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
