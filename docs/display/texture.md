# Texture

Canonical five semantic surface textures backed by deterministic inline SVG masks (`--tex-mask-*`) and token-driven fills. Zero `feTurbulence` filters, zero CSS gradients.

| Texture | Meaning | Visual association | Applications |
| --- | --- | --- | --- |
| `flat` | Identity | Solid, defined, established | Projects, repositories, products, workspaces |
| `line-art` | Structure | Precision, definition, intention | Specifications, plans, architecture, tasks |
| `wireframe` | Computation | Connected, dynamic, technical | Agents, workflows, execution, automation |
| `halftone` | Information | Many discrete points forming a whole | Knowledge, memory, evidence, research |
| `grain` | Human | Organic, individual, imperfect | People, conversations, personal notes, human input |

```html live
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;width:100%">
  <laros-texture kind="flat" tone="work" density="70" label="Flat identity texture"></laros-texture>
  <laros-texture kind="line-art" tone="ink" density="70" label="Line art structure texture"></laros-texture>
  <laros-texture kind="wireframe" tone="metior" density="70" label="Wireframe computation texture"></laros-texture>
  <laros-texture kind="halftone" tone="core" density="70" label="Halftone information texture"></laros-texture>
  <laros-texture kind="grain" tone="diary" density="70" label="Grain human texture"></laros-texture>
</div>
```

## Density ramp

```html live
<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;width:100%">
  <laros-texture kind="halftone" tone="core" density="10"></laros-texture>
  <laros-texture kind="halftone" tone="core" density="30"></laros-texture>
  <laros-texture kind="halftone" tone="core" density="50"></laros-texture>
  <laros-texture kind="halftone" tone="core" density="70"></laros-texture>
  <laros-texture kind="halftone" tone="core" density="90"></laros-texture>
</div>
```

## Usage

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosDisplay()
```

Use textures on covers, hero headers, empty states, small glyphs, and dividers. Never place them behind dense body copy, forms, or tables.

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `kind` | `select` | `flat` | `flat`, `line-art`, `wireframe`, `halftone`, `grain` |
| `density` | `select` | `50` | `10`, `30`, `50`, `70`, `90` |
| `tone` | `select` | `accent` | `ink`, `muted`, `accent`, `core`, `metior`, `canon`, `work`, `diary`, `celo` |
| `label` | `text` | `""` | Accessible `aria-label`; when empty the texture is decorative (`aria-hidden="true"`). |

## Accessibility

Decorative textures default to `aria-hidden="true"`. Provide `label` when a texture conveys standalone meaning (`role="img"`).

## Related

- [Theming & Tokens](../theming.md)
- [Getting Started](../getting-started.md)
