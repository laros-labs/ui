# Resizable

Draggable split-pane layout powered by @zag-js/splitter.

```html live
<laros-resizable orientation="horizontal" style="width:100%;max-width:34rem;height:140px"></laros-resizable>
<script type="module">
el.panels = [{"id":"editor","label":"Editor","content":"Write Markdown with live previews.","minSize":25},{"id":"preview","label":"Preview","content":"Rendered components appear side by side.","minSize":25}]
el.defaultSize = [55, 45]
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

Tag name: `<laros-resizable>` (modelled on shadcn/ui **Resizable**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `orientation` | `select` | `horizontal` | `horizontal`, `vertical` |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `panels` | `LarosResizablePanel[]` | `{ id: string, label?: string, content?: string, minSize?: number, maxSize?: number, collapsible?: boolean, collapsedSize?: number }` |

## Events

| Event | Description |
| --- | --- |
| `laros-resize` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
