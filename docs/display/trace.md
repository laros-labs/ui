# Trace

Expandable agent reasoning trace displaying step timings.

```html live
<laros-trace summary="Build pipeline" open style="width:100%;max-width:30rem"></laros-trace>
<script type="module">
el.steps = [{"id":"1","title":"Compile TypeScript","detail":"Zero diagnostics","status":"done","durationMs":142},{"id":"2","title":"Run unit tests","detail":"123 passed","status":"done","durationMs":378},{"id":"3","title":"Bundle assets","detail":"Waiting on minifier","status":"running"}]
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

Tag name: `<laros-trace>` (modelled on shadcn/ui **Reasoning Trace**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `summary` | `text` | `Reasoning trace (3 steps · 23 ms)` | — |
| `open` | `boolean` | `true` | — |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `steps` | `LarosTraceStep[]` | `{ id: string, title: string, detail?: string, status: LarosTraceStatus, durationMs?: number }` |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
