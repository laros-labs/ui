# Code Block

Monospace code block with optional line numbers and copy button.

```html live
<laros-code-block product="core" filename="main.ts" language="ts" show-line-numbers copyable></laros-code-block>

<script type="module">
el.code = "import { registerLarosPrimitives } from '@laros/ui/primitives'\nregisterLarosPrimitives()"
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

Tag name: `<laros-code-block>` (modelled on shadcn/ui **Code Block**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `filename` | `text` | `main.ts` | — |
| `language` | `text` | `ts` | — |
| `showLineNumbers` | `boolean` | `true` | — |
| `copyable` | `boolean` | `true` | — |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
