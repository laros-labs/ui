# Message Scroller

Scrollable agent conversation stream with optional auto-scroll.

```html live
<laros-message-scroller style="width:100%;max-width:32rem"></laros-message-scroller>
<script type="module">
el.messages = [{"role":"user","author":"You","timestamp":"10:10","text":"Is the component build passing?"},{"role":"assistant","author":"Assistant","timestamp":"10:10","text":"Yes — all 123 unit tests passed in 378ms.","status":"done"},{"role":"user","author":"You","timestamp":"10:11","text":"Great, let's check the bundle size."},{"role":"assistant","author":"Assistant","timestamp":"10:11","text":"Total embed output is 30.3 KB, well under the 35 KB cap.","status":"done"}]
</script>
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

Tag name: `<laros-message-scroller>` (modelled on shadcn/ui **Conversation**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `emptyText` | `text` | `No messages` | — |
| `autoScroll` | `boolean` | `true` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `messages` | `LarosMessageItem[]` | `{ role: LarosMessageRole, author?: string, timestamp?: string, text: string, status?: LarosMessageStatus }` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
