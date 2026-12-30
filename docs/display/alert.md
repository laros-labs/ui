# Alert

Inline callout banner for status notices or warnings.

```html live
<div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:32rem">
  <laros-alert variant="default" title="Heads up" description="Default neutral notice for general status updates."></laros-alert>
  <laros-alert variant="info" title="Info" description="Scheduled maintenance window starts at 02:00 UTC."></laros-alert>
  <laros-alert variant="success" title="Deployed" description="Production build finished with zero warnings."></laros-alert>
  <laros-alert variant="warning" title="Rate limit" description="Requests are close to the hourly quota."></laros-alert>
  <laros-alert variant="destructive" title="Build failed" description="Two type errors remain in the workspace."></laros-alert>
</div>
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

Tag name: `<laros-alert>` (modelled on shadcn/ui **Alert**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `title` | `text` | `Strict parity` | — |
| `description` | `text` | `Every accent meets >= 4.75:1 contrast in dark mode.` | — |
| `variant` | `select` | `default` | `default`, `destructive` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
