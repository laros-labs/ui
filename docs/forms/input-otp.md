# Input OTP

Segmented one-time verification code input emitting laros-otp-complete.

```html live
<laros-input-otp label="Verification code" length="6" value="482"></laros-input-otp>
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

Tag name: `<laros-input-otp>` (modelled on shadcn/ui **Input OTP**).

## Hide mode (mask after delay)

Set `mask` to replace digits with dots after `mask-delay` milliseconds (default `600`).

```html live
<laros-input-otp label="PIN code" length="4" value="73" mask mask-delay="500"></laros-input-otp>
```

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `label` | `text` | `Verification code` | — |
| `length` | `number` | `6` | 4–8 |
| `disabled` | `boolean` | `false` | — |

## Events

| Event | Description |
| --- | --- |
| `laros-otp-change` | Dispatched when the component state changes. |
| `laros-otp-complete` | Dispatched when the component state changes. |

## Accessibility

Built with W3C Custom Elements in Light DOM so page stylesheets, form labels, and screen readers resolve native semantics cleanly without shadow-root barriers. Supports `data-theme="light"` and `data-theme="dark"`, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
- [Motion & Accessibility](../motion-and-accessibility.md)
