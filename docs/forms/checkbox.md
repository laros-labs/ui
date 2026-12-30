# Checkbox

Accessible checkbox supporting checked, unchecked, and indeterminate states.

```html live
<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
  <laros-checkbox label="Accept terms" checked></laros-checkbox>
  <laros-checkbox label="Accent tone" tone="accent" checked></laros-checkbox>
  <laros-checkbox label="Unchecked"></laros-checkbox>
  <laros-checkbox label="Indeterminate" indeterminate></laros-checkbox>
</div>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the forms primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosForms } from '@laros/ui/primitives'

registerLarosForms()
```

Tag name: `<laros-checkbox>` (modelled on shadcn/ui **Checkbox**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Include archived items` | — |
| `checked` | `boolean` | `true` | — |
| `indeterminate` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-checkbox-change` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
