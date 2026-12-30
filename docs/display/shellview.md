# Shellview

Fixed 3-column × 2-row desktop navigation shell hosting a brand corner, top header bar, collapsible sidebar rail with optional pinned footer, main workspace, and unified bar slot.

```html live
<laros-shellview brand-label="Laros" account-label="WORK" stamp-product="core" density="comfortable"></laros-shellview>
```

## Properties

| Property | Attribute | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `brandLabel` | `brand-label` | `string` | `'Laros'` | Wordmark displayed beside the brand stamp. |
| `accountLabel` | `account-label` | `string` | `'WORK'` | Monospace mode label in the top-left corner. |
| `stampProduct` | `stamp-product` | `LarosProduct` | `'core'` | Stamp product key rendered in the corner button. |
| `density` | `density` | `'compact' \| 'comfortable'` | `'comfortable'` | Controls vertical spacing for sidebar rows. |
| `barDocked` | `bar-docked` | `boolean` | `false` | Reserves the 344 px third column for a docked `<laros-bar>`. |
| `navContent` | — | `unknown` | — | Header navigation template (for example `<laros-tabs variant="header">`). |
| `toolsContent` | — | `unknown` | — | Right-aligned header action buttons. |
| `sidebarContent` | — | `unknown` | — | Scrollable sidebar body content. |
| `sidebarFooter` | — | `unknown` | — | Optional pinned footer at the bottom of the left rail. |
| `mainContent` | — | `unknown` | — | Center workspace view content. |
| `barContent` | — | `unknown` | — | Unified `<laros-bar>` slot rendered as floating, docked, or orb. |
| `overlaysContent` | — | `unknown` | — | Dialogs and popovers rendered inside the shell container. |

## Events

| Event | Detail | Description |
| --- | --- | --- |
| `laros-brand-click` | `{}` | Fired when the user clicks the top-left brand button. |

## Usage

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```
