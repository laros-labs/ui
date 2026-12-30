# Theming & Tokens

Customize surfaces, ink, borders, semantic status colors, and geometry using CSS custom properties with first-class light and dark twins.

## Semantic status tokens

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--color-success` | `#15803D` | `#4ADE80` | Positive confirmations |
| `--color-warning` | `#B45309` | `#FBBF24` | Caution states |
| `--color-error` | `#B91C1C` | `#F87171` | Failures & destructive actions |
| `--color-info` | `#57534E` | `#A8A29E` | Neutral grey info states |

```html live
<laros-badge variant="success" label="Success"></laros-badge>
<laros-badge variant="warning" label="Warning"></laros-badge>
<laros-badge variant="error" label="Error"></laros-badge>
<laros-badge variant="info" label="Info"></laros-badge>
```

## Surface & ink tokens

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--bg` | `#FFFFFF` | `#0C0C0B` | Page canvas background |
| `--window` | `#FFFFFF` | `#131311` | Card and window surface |
| `--item` | `#F5F4F0` | `#1B1B18` | Subtle control and inset surface |
| `--rule` | `#E4E2DA` | `#2B2A26` | Hairline divider |
| `--rule-strong` | `#141413` | `#403E38` | Focused or structural border |
| `--ink` | `#141413` | `#F5F4F0` | Primary heading and label ink |
| `--body` | `#54524C` | `#B8B5AC` | Body copy ink |
| `--muted` | `#62605A` | `#8C8980` | Secondary metadata ink |

## Five textures

Semantic SVG mask tokens tint through `background-color` for light and dark parity without `feTurbulence` filters or CSS gradients:

| Token | Texture | Meaning |
| --- | --- | --- |
| solid fill | `flat` | Identity (projects, products, workspaces) |
| `--tex-mask-line-art` | `line-art` | Structure (specs, plans, tasks) |
| `--tex-mask-wireframe` | `wireframe` | Computation (agents, workflows, automation) |
| `--tex-mask-halftone` | `halftone` | Information (knowledge, memory, evidence) |
| `--tex-mask-grain` | `grain` | Human (people, notes, human input) |

Density tokens: `--tex-density-10`, `--tex-density-30`, `--tex-density-50`, `--tex-density-70`, `--tex-density-90`. See [`<laros-texture>`](./display/texture.md).
