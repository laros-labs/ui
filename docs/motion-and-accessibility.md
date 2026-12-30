# Motion & Accessibility

Tactile easing tokens, keyboard-first Zag.js state machines, and automatic `prefers-reduced-motion: reduce` support across every primitive.

## Motion tokens

| Token | Value | Usage |
| --- | --- | --- |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Panels, dialogs, drawers, popovers |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Switch thumbs, checkboxes, toggle clicks |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | Hover color and border transitions |
| `--dur-press` | `90ms` | Button press feedback |
| `--dur-fast` | `150ms` | Focus, hover, and micro state changes |
| `--dur-normal` | `220ms` | Accordion, tabs, tooltip entrance |
| `--dur-panel` | `280ms` | Sheet, drawer, and dialog transitions |

```html live
<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center">
  <laros-switch label="Accent switch" tone="accent" checked></laros-switch>
  <laros-checkbox label="Accent checkbox" tone="accent" checked></laros-checkbox>
  <laros-button variant="accent" size="sm" label="Press me"></laros-button>
</div>
```
