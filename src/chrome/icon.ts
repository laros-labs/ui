/**
 * `<laros-icon>` — Minimal SVG icon renderer keyed by Phosphor regular names,
 * with a neutral geometric fallback mark when a name is missing.
 */
import { LitElement, html, svg, type TemplateResult } from 'lit'
import { FALLBACK_ICON, ICON_REGISTRY } from './icon-paths.ts'
import { PHOSPHOR_REGULAR } from './phosphor-regular.generated.ts'
import type { LarosIconEntry } from './types.ts'

const PHOSPHOR_VIEW_BOX = '0 0 256 256'
const customIcons = new Map<string, LarosIconEntry>()
let customResolver: ((name: string) => LarosIconEntry | undefined) | null = null

/** Registers custom icon entries that take precedence over the default Phosphor set. */
export function registerIcons(map: Readonly<Record<string, LarosIconEntry>>): void {
  for (const [name, entry] of Object.entries(map)) {
    customIcons.set(name, entry)
  }
}

/** Sets or clears a fallback custom icon resolver consulted after `registerIcons`. */
export function setIconResolver(fn: ((name: string) => LarosIconEntry | undefined) | null): void {
  customResolver = fn
}

/** Looks up an icon descriptor via custom icons, custom resolver, Phosphor regular, or fallback. */
export function iconEntryOf(name: string): LarosIconEntry {
  const custom = customIcons.get(name)
  if (custom) return custom
  if (customResolver) {
    const resolved = customResolver(name)
    if (resolved) return resolved
  }
  const phosphor = PHOSPHOR_REGULAR[name]
  if (phosphor !== undefined) {
    return {
      viewBox: PHOSPHOR_VIEW_BOX,
      paths: typeof phosphor === 'string' ? [phosphor] : phosphor,
    }
  }
  return ICON_REGISTRY[name] ?? FALLBACK_ICON
}

export class LarosIconElement extends LitElement {
  static override properties = {
    name: { type: String },
    size: { type: Number },
    label: { type: String },
  }

  declare name: string
  declare size: number
  declare label: string

  constructor() {
    super()
    this.name = ''
    this.size = 16
    this.label = ''
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    const entry = iconEntryOf(this.name)
    const dim = Number.isFinite(this.size) && this.size > 0 ? this.size : 16
    const decorative = this.label.length === 0
    return html`
      <svg
        class="l-icon"
        xmlns="http://www.w3.org/2000/svg"
        width=${dim}
        height=${dim}
        viewBox=${entry.viewBox}
        fill="currentColor"
        aria-hidden=${decorative ? 'true' : 'false'}
        aria-label=${decorative ? '' : this.label}
        role=${decorative ? 'presentation' : 'img'}
      >
        ${entry.paths.map((d) => svg`<path d=${d} />`)}
      </svg>
    `
  }
}
