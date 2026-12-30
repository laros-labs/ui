# `@laros/ui`

Framework-free Lit 3 and Zag.js web components with flat Swiss geometry, adaptive light/dark CSS tokens, and tactile motion.

## Quick start

```bash
bun add @laros/ui
```

Import the three stylesheet layers and register the custom elements you need:

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'

import { registerLarosChrome } from '@laros/ui/chrome'
import { registerLarosPrimitives } from '@laros/ui/primitives'

registerLarosChrome()
registerLarosPrimitives()
```

Or register individual shards to keep bundles small:

```ts
import {
  registerLarosForms,
  registerLarosPickers,
  registerLarosOverlays,
  registerLarosDisplay,
} from '@laros/ui/primitives'

registerLarosForms()
registerLarosDisplay()
```

```html
<laros-card heading="Project settings" description="Flat hairline surface, zero shadow.">
  <div style="display:flex;gap:8px">
    <laros-button variant="primary" label="Save changes"></laros-button>
    <laros-button variant="outline" label="Cancel"></laros-button>
  </div>
</laros-card>
```

## Subpaths

| Subpath | Contents |
| --- | --- |
| `@laros/ui/tokens.css` | Light & dark surface/ink twins, semantic status tokens (`success`, `warning`, `error`, `info`), typography, radii, and motion curves. |
| `@laros/ui/ui.css` | OS window chrome, desk, tabs, segmented control, menu, table, stamps, and icons. |
| `@laros/ui/primitives.css` | Shared compound-control `:focus-within` layer + all 4 primitive shard stylesheets (`forms`, `pickers`, `overlays`, `display`). |
| `@laros/ui/primitives` | 68 Light-DOM W3C Custom Elements backed by `@zag-js/*` headless ARIA state machines. |
| `@laros/ui/chrome` | 9 domain-free window chrome custom elements. |
| `@laros/ui/theme` | Stamp SVGs and product token helpers. |
| `@laros/ui/a11y` | Shared Zag controller and prop-spreading utilities. |
| `@laros/ui/ssr` | Streaming SSR serializer (`renderDocumentStream`). |

## Thanks

Modelled on **shadcn/ui** and powered by **Zag.js** and **Lit**.

## License

MIT — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
