# Footer

Structured site footer with brand identity, grouped link sections, legal links, social icon links, and copyright bar.

```html live
<laros-footer
  product="core"
  brand="Laros Systems"
  brand-href="/"
  tagline="Structured memory, verification, and UI primitives built in the open."
  copyright="© 2026 Laros Systems"
  show-stamp
></laros-footer>

<script type="module">
el.sections = [
  {
    heading: "Products",
    links: [
      { label: "Canon", href: "/canon/" },
      { label: "Metior", href: "/metior/" },
      { label: "UI", href: "https://docs.laros.systems/ui/" }
    ]
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "https://docs.laros.systems" },
      { label: "GitHub", href: "https://github.com/laros-labs" }
    ]
  }
]
el.legal = [
  { label: "MIT License", href: "https://github.com/laros-labs/ui/blob/main/LICENSE" }
]
el.socials = [
  { label: "GitHub", href: "https://github.com/laros-labs", icon: "github-logo" },
  { label: "X", href: "https://x.com/laros_sys", icon: "x-logo" }
]
</script>
```

## Usage

Import the stylesheet tokens once in your app entry, then register the display & layout primitives (plus chrome if `show-stamp` or social `laros-icon` links are used).

```ts
import '@laros/ui/tokens.css'
import '@laros/ui/ui.css'
import '@laros/ui/primitives.css'
import { registerLarosChrome } from '@laros/ui/chrome'
import { registerLarosDisplay } from '@laros/ui/primitives'

registerLarosChrome()
registerLarosDisplay()
```

Tag name: `<laros-footer>`.

## Props & Attributes

| Attribute / Prop | Type | Default | Options |
| --- | --- | --- | --- |
| `brand` | `string` | `""` | — |
| `brand-href` | `string` | `"/"` | — |
| `tagline` | `string` | `""` | — |
| `copyright` | `string` | `""` | — |
| `show-stamp` | `boolean` | `false` | — |
| `product` | `LarosProduct` | `"core"` | `core`, `canon`, `metior`, `celo`, `ui`, `work`, `diary` |

### Structured properties

| Property | Type | Subkeys |
| --- | --- | --- |
| `sections` | `LarosFooterSection[]` | `{ heading: string, links: { label: string, href: string, external?: boolean, badge?: string }[] }` |
| `legal` | `LarosFooterLink[]` | `{ label: string, href: string, external?: boolean, badge?: string }` |
| `socials` | `LarosFooterSocial[]` | `{ label: string, href: string, icon: string, external?: boolean }` |

Links starting with `http://` or `https://` automatically receive `target="_blank"` and `rel="noopener noreferrer"` unless `external: false` is set explicitly.

## Accessibility

Built with W3C Custom Elements in Light DOM using a semantic `<footer>` landmark, labelled `<nav aria-label="...">` groups for each link section and legal cluster, accessible labels on icon-only social links, keyboard focus rings, and `prefers-reduced-motion: reduce`.

## Related

- [Sidebar](./sidebar.md)
- [Getting Started](../getting-started.md)
- [Theming & Tokens](../theming.md)
