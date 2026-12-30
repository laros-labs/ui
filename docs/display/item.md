# Item

Compact list row pairing title, description, and trailing metadata.

```html live
<div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:28rem">
  <laros-item icon="file-text" title="Design Guidelines" description="Spacing, borders, and typography rules." meta="v2.4"></laros-item>
  <laros-item icon="check-circle" title="Accessibility Audit" description="Keyboard and screen-reader checks passing." meta="100%" interactive></laros-item>
  <laros-item icon="settings" title="Workspace Preferences" description="Open project settings." meta="→" href="#settings"></laros-item>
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

Tag name: `<laros-item>` (modelled on shadcn/ui **Item**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `title` | `text` | `Morning log` | — |
| `description` | `text` | `3 linked items` | — |
| `meta` | `text` | `09:14` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
