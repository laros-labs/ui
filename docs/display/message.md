# Message

Structured user/assistant message row with status and timestamp.

```html live
<div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:30rem">
  <laros-message role="user" author="You" timestamp="10:12" text="Can you summarize the release checklist?"></laros-message>
  <laros-message role="assistant" author="Assistant" timestamp="10:12" text="Run unit tests, verify dark-mode contrast, and tag v1.0.0." status="done"></laros-message>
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

Tag name: `<laros-message>` (modelled on shadcn/ui **Message**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `role` | `select` | `assistant` | `assistant`, `user` |
| `author` | `text` | `Laros` | — |
| `text` | `text` | `All checks passed.` | — |
| `status` | `select` | `done` | `done`, `streaming`, `error` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
