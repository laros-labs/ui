# @laros/ui

Framework-free Lit 3 and Zag.js web components with flat Swiss geometry, adaptive light/dark tokens, and tactile motion.

```html live
<laros-button variant="primary" label="Primary"></laros-button>
<laros-button variant="accent" label="Accent"></laros-button>
<laros-button variant="success" label="Success"></laros-button>
<laros-button variant="warning" label="Warning"></laros-button>
<laros-button variant="error" label="Error"></laros-button>
<laros-button variant="info" label="Info"></laros-button>
```

## Highlights

- **Zero framework lock-in:** Standard W3C Custom Elements built in decorator-free Light-DOM Lit 3. Works in plain HTML, Astro, React, Vue, Svelte, or Solid.
- **Accessible by construction:** Interactive state machines run on `@zag-js/*` headless ARIA primitives for keyboard navigation, roving focus, and Escape handling.
- **Flat hardware craft:** Crisp `1px` borders, strictly `0px` or `4px` control radii (round avatars and spinners), zero box shadows, and zero gradients across light and dark themes.
- **Semantic status colors:** Built-in `success`, `warning`, `error`, and `info` (grey) tokens across buttons, badges, alerts, and tinted toasts.
- **Tactile motion:** Exponential ease-out and subtle spring transitions honoring `prefers-reduced-motion: reduce`.

## Explore

- [Getting Started](./getting-started.md) — install, load styles, and render your first element.
- [Theming & Tokens](./theming.md) — CSS custom properties, light/dark parity, and semantic status tokens.
- [Motion & Accessibility](./motion-and-accessibility.md) — easing curves, durations, and reduced motion.
- [Button](./forms/button.md) — jump straight into the 71 UI primitives.
- [OS Window Chrome](./chrome.md) — desk, window frame, tabs, segmented control, stamps, icons, and tables.

## Thanks

Modelled on **shadcn/ui** and powered by **Zag.js** and **Lit**.
