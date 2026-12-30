# Questionnaire

Multi-step guided prompt emitting laros-questionnaire-submit.

```html live
<laros-questionnaire product="core"></laros-questionnaire>

<script type="module">
el.steps = [{"id":"tier","prompt":"Default privacy tier for new spaces?","kind":"choice","options":[{"value":"open","label":"Open"},{"value":"private","label":"Private"}],"required":true},{"id":"label","prompt":"Name this space","kind":"text","placeholder":"Field Notes","required":true}]
el.stepIndex = 0
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the pickers & nav primitives.

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosPickers } from '@laros/ui/primitives'

registerLarosPickers()
```

Tag name: `<laros-questionnaire>` (modelled on shadcn/ui **Stepper Form**).

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `stepIndex` | `number` | `0` | 0–1 |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `steps` | `LarosQuestionnaireStep[]` | `{ id: string, prompt: string, kind?: 'choice' | 'text', type?: 'choice' | 'text', options?: LarosQuestionnaireOption[], placeholder?: string, required?: boolean }` |

## Events

| Event | Description |
| --- | --- |
| `laros-questionnaire-submit` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
