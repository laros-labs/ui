# Getting Started

Install `@laros/ui`, import the three CSS layers, and register the custom elements you need.

## Installation

```bash
bun add @laros/ui
```

## Load styles

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
```

## Register components

```ts
import { registerLarosPrimitives } from '@laros/ui/primitives'
import { registerLarosChrome } from '@laros/ui/chrome'

registerLarosPrimitives()
registerLarosChrome()
```

## Use in HTML

```html live
<laros-card heading="Project settings" description="Configure defaults for new deployments." footer="Updated just now">
</laros-card>
```
