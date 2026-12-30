import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// laros-design/DESIGN.md §1–§4, and #300 overlays shard contract.

const PRIMITIVES_SPECIFIER = '@laros/ui/primitives'
const OVERLAYS_CSS_PATH = join(import.meta.dirname, '../src/styles/primitives-overlays.css')

const OVERLAY_TAGS = [
  'laros-dialog',
  'laros-alert-dialog',
  'laros-sheet',
  'laros-drawer',
  'laros-popover',
  'laros-hover-card',
  'laros-tooltip',
  'laros-dropdown-menu',
  'laros-context-menu',
  'laros-menubar',
  'laros-toaster',
  'laros-accordion',
  'laros-collapsible',
  'laros-clipboard',
] as const

const EXPECTED_PROPERTIES: Readonly<Record<(typeof OVERLAY_TAGS)[number], readonly string[]>> = {
  'laros-dialog': ['open', 'title', 'description', 'triggerLabel', 'closeLabel'],
  'laros-alert-dialog': [
    'open',
    'title',
    'description',
    'triggerLabel',
    'cancelLabel',
    'confirmLabel',
    'destructive',
  ],
  'laros-sheet': ['side', 'open', 'title', 'description', 'triggerLabel', 'closeLabel'],
  'laros-drawer': ['open', 'title', 'description', 'triggerLabel', 'closeLabel'],
  'laros-popover': ['open', 'triggerLabel', 'heading', 'body', 'closeLabel', 'placement'],
  'laros-hover-card': ['open', 'triggerLabel', 'heading', 'body', 'openDelay', 'closeDelay'],
  'laros-tooltip': ['text', 'triggerLabel', 'placement', 'openDelay', 'closeDelay', 'open'],
  'laros-dropdown-menu': ['items', 'triggerLabel', 'open'],
  'laros-context-menu': ['items', 'targetLabel', 'open'],
  'laros-menubar': ['menus'],
  'laros-toaster': ['placement', 'label'],
  'laros-accordion': ['items', 'value', 'multiple', 'collapsible', 'disabled'],
  'laros-collapsible': ['open', 'triggerLabel', 'content', 'disabled'],
  'laros-clipboard': ['value', 'label', 'copiedLabel', 'timeout'],
}

const TOAST_TYPES = ['info', 'success', 'warning', 'error'] as const

interface LarosToastApi {
  create(options: {
    title?: string
    description?: string
    type?: (typeof TOAST_TYPES)[number]
    duration?: number
    id?: string
  }): string
  dismiss(id?: string): void
  remove?(id?: string): void
  store?: unknown
}

interface ElementCtorLike extends CustomElementConstructor {
  properties?: Record<string, unknown>
}

interface PrimitivesOverlaysModule {
  LarosPrimitiveElement: abstract new () => { createRenderRoot(): unknown }
  OVERLAY_ELEMENTS?: readonly unknown[] | Readonly<Record<string, unknown>>
  registerLarosOverlays(registry?: CustomElementRegistry): void
  larosToast: LarosToastApi
  [key: string]: unknown
}

function createMockRegistry() {
  const defined = new Map<string, ElementCtorLike>()
  const registry = {
    get: (name: string) => defined.get(name),
    define: (name: string, ctor: CustomElementConstructor) => {
      if (defined.has(name)) {
        throw new Error(`customElements.define called twice for ${name}`)
      }
      defined.set(name, ctor as ElementCtorLike)
    },
  } as unknown as CustomElementRegistry
  return { defined, registry }
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

async function importWithoutDom(): Promise<PrimitivesOverlaysModule> {
  const origWindow = (globalThis as { window?: unknown }).window
  const origDocument = (globalThis as { document?: unknown }).document
  delete (globalThis as { window?: unknown }).window
  delete (globalThis as { document?: unknown }).document
  try {
    return (await import(PRIMITIVES_SPECIFIER)) as unknown as PrimitivesOverlaysModule
  } finally {
    if (origWindow !== undefined) (globalThis as { window?: unknown }).window = origWindow
    if (origDocument !== undefined) (globalThis as { document?: unknown }).document = origDocument
  }
}

describe('overlays SSR-safe import and idempotent registration', () => {
  it('imports @laros/ui/primitives without window or document and exports overlays API', async () => {
    const mod = await importWithoutDom()
    expect(typeof mod.registerLarosOverlays).toBe('function')
    expect(typeof mod.LarosPrimitiveElement).toBe('function')
    expect(mod.OVERLAY_ELEMENTS).toBeDefined()
    expect(mod.larosToast).toBeDefined()
    expect(typeof mod.larosToast.create).toBe('function')
    expect(typeof mod.larosToast.dismiss).toBe('function')
    expect(typeof mod.larosToast.remove).toBe('function')
    expect(mod.larosToast.store).toBeDefined()
  })

  it('registers all 14 overlay & disclosure custom elements once without throwing on repeat calls', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()

    mod.registerLarosOverlays(registry)
    mod.registerLarosOverlays(registry)

    expect(defined.size).toBe(OVERLAY_TAGS.length)
    for (const tag of OVERLAY_TAGS) {
      expect(defined.has(tag), `missing custom element <${tag}>`).toBe(true)
    }
  })

  it('skips registration cleanly when registry is undefined', async () => {
    const mod = await importWithoutDom()
    expect(() => mod.registerLarosOverlays(undefined)).not.toThrow()
  })
})

describe('Light-DOM inheritance and public property contracts', () => {
  it('inherits LarosPrimitiveElement (Light DOM createRenderRoot returns this) for all 14 elements', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    for (const tag of OVERLAY_TAGS) {
      const ctor = defined.get(tag)
      expect(ctor, `missing ctor for <${tag}>`).toBeDefined()
      const proto = ctor!.prototype as { createRenderRoot?: () => unknown }
      expect(
        proto instanceof mod.LarosPrimitiveElement,
        `<${tag}> must extend LarosPrimitiveElement`,
      ).toBe(true)
      const sentinel = {}
      expect(proto.createRenderRoot?.call(sentinel), `<${tag}> must render into Light DOM`).toBe(
        sentinel,
      )
    }
  })

  it('declares static properties matching the public shape for all 14 elements', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    for (const tag of OVERLAY_TAGS) {
      const ctor = defined.get(tag)!
      const props = ctor.properties ?? {}
      for (const propName of EXPECTED_PROPERTIES[tag]) {
        expect(propName in props, `<${tag}> missing static property "${propName}"`).toBe(true)
      }
    }
  })

  it('uses decorator-free classes (no __decorate metadata on prototypes or ctors)', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    for (const tag of OVERLAY_TAGS) {
      const ctor = defined.get(tag)!
      expect(typeof ctor.prototype.render, `<${tag}> missing render() method`).toBe('function')
      expect(ctor.toString()).not.toContain('__decorate')
    }
  })
})

describe('larosToast singleton create and dismiss lifecycle', () => {
  it('creates toasts across all 4 severity types and dismisses individually or globally without throwing', async () => {
    const mod = await importWithoutDom()
    const { larosToast } = mod

    const ids: string[] = []
    for (const type of TOAST_TYPES) {
      const id = larosToast.create({
        title: `Toast ${type}`,
        description: `Details for ${type}`,
        type,
        duration: 4000,
      })
      expect(typeof id, `expected string id for type "${type}"`).toBe('string')
      expect(id.length).toBeGreaterThan(0)
      ids.push(id)
    }

    expect(new Set(ids).size).toBe(TOAST_TYPES.length)
    expect(() => larosToast.dismiss(ids[0])).not.toThrow()
    expect(() => larosToast.remove?.(ids[1])).not.toThrow()
    expect(() => larosToast.dismiss()).not.toThrow()
  })

  it('supports caller-supplied toast id and safe unknown-id dismiss/remove', async () => {
    const mod = await importWithoutDom()
    const customId = mod.larosToast.create({
      id: 'overlay-test-toast-1',
      title: 'Saved',
      type: 'success',
    })
    expect(customId).toBe('overlay-test-toast-1')
    expect(() => mod.larosToast.dismiss(customId)).not.toThrow()
    expect(() => mod.larosToast.remove?.(customId)).not.toThrow()
    expect(() => mod.larosToast.dismiss('__nonexistent_toast_id__')).not.toThrow()
    expect(() => mod.larosToast.remove?.('__nonexistent_toast_id__')).not.toThrow()
  })
})

interface ZagControllerLike {
  api?: {
    getContentProps?: () => Record<string, unknown>
    setOpen?: (open: boolean) => void
  }
  service?: { prop?: (name: string) => unknown }
}

interface RenderableElement extends HTMLElement {
  render(): unknown
  updated?(changed: Map<PropertyKey, unknown>): void
  open?: boolean
  collapsible?: boolean
  timeout?: number
  title?: string
  menus?: Array<{
    id: string
    label: string
    items: Array<{ value: string; label?: string; separator?: boolean }>
  }>
}

function findZagControllers(el: object): ZagControllerLike[] {
  const out: ZagControllerLike[] = []
  for (const key of Object.keys(el)) {
    const val = (el as Record<string, unknown>)[key]
    if (val && typeof val === 'object' && ('api' in val || 'service' in val)) {
      out.push(val as ZagControllerLike)
    }
  }
  return out
}

function collectKeydownHandlers(
  node: unknown,
  out: Array<
    (ev: { key: string; preventDefault: () => void; stopPropagation: () => void }) => void
  > = [],
): Array<(ev: { key: string; preventDefault: () => void; stopPropagation: () => void }) => void> {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const item of node) collectKeydownHandlers(item, out)
    return out
  }
  const rec = node as { strings?: readonly string[]; values?: readonly unknown[] }
  if (Array.isArray(rec.strings) && Array.isArray(rec.values)) {
    for (let i = 0; i < rec.values.length; i++) {
      const before = rec.strings[i] ?? ''
      const value = rec.values[i]
      if (/@keydown\s*=\s*["']?$/.test(before) && typeof value === 'function') {
        out.push(
          value as (ev: {
            key: string
            preventDefault: () => void
            stopPropagation: () => void
          }) => void,
        )
      } else {
        collectKeydownHandlers(value, out)
      }
    }
  }
  return out
}

function makeKeyEvent(key: string) {
  return {
    key,
    preventDefault: () => {},
    stopPropagation: () => {},
  }
}

describe('element instantiation, Zag defaults, and keyboard nav', () => {
  it('instantiates and renders all 14 overlay elements without throwing', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    for (const tag of OVERLAY_TAGS) {
      const Ctor = defined.get(tag)!
      const el = new Ctor() as RenderableElement
      expect(() => el.render(), `<${tag}> render() threw`).not.toThrow()
    }
  })

  it('initializes AlertDialog as blocking alertdialog and Dialog as dialog in Zag', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    const AlertCtor = defined.get('laros-alert-dialog')!
    const alertEl = new AlertCtor() as RenderableElement
    alertEl.open = true
    alertEl.updated?.(new Map([['open', false]]))
    const alertCtrl = findZagControllers(alertEl).find((c) => c.api?.getContentProps)
    expect(alertCtrl, 'laros-alert-dialog missing Zag dialog controller').toBeDefined()
    alertCtrl!.api!.setOpen?.(true)
    expect(alertCtrl!.api!.getContentProps!().role).toBe('alertdialog')
    expect(alertCtrl!.service?.prop?.('closeOnInteractOutside')).toBe(false)
    expect(() => alertEl.render()).not.toThrow()

    const DialogCtor = defined.get('laros-dialog')!
    const dialogEl = new DialogCtor() as RenderableElement
    const dialogCtrl = findZagControllers(dialogEl).find((c) => c.api?.getContentProps)
    expect(dialogCtrl, 'laros-dialog missing Zag dialog controller').toBeDefined()
    expect(dialogCtrl!.api!.getContentProps!().role).toBe('dialog')
  })

  it('propagates Accordion collapsible=true and Clipboard timeout=2000 into Zag service props', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    const AccordionCtor = defined.get('laros-accordion')!
    const accordionEl = new AccordionCtor() as RenderableElement
    expect(accordionEl.collapsible).toBe(true)
    const accordionCtrl = findZagControllers(accordionEl).find((c) => c.service?.prop)
    expect(accordionCtrl, 'laros-accordion missing Zag controller').toBeDefined()
    expect(accordionCtrl!.service!.prop!('collapsible')).toBe(true)

    const ClipboardCtor = defined.get('laros-clipboard')!
    const clipboardEl = new ClipboardCtor() as RenderableElement
    expect(clipboardEl.timeout).toBe(2000)
    const clipboardCtrl = findZagControllers(clipboardEl).find((c) => c.service?.prop)
    expect(clipboardCtrl, 'laros-clipboard missing Zag controller').toBeDefined()
    expect(clipboardCtrl!.service!.prop!('timeout')).toBe(2000)
  })

  it('steps Menubar ArrowDown/Enter across selectable items without separator index skew', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    const MenubarCtor = defined.get('laros-menubar')!
    const el = new MenubarCtor() as RenderableElement
    el.menus = [
      {
        id: 'file',
        label: 'File',
        items: [
          { value: 'new', label: 'New' },
          { value: 'sep-1', separator: true, label: '' },
          { value: 'open', label: 'Open' },
          { value: 'save', label: 'Save' },
        ],
      },
    ]

    const selected: unknown[] = []
    el.dispatchEvent = (ev: Event) => {
      if (ev.type === 'laros-menu-select') {
        selected.push((ev as CustomEvent).detail)
      }
      return true
    }

    const triggerKeydown = () => collectKeydownHandlers(el.render())[0]
    expect(triggerKeydown(), 'laros-menubar missing trigger @keydown handler').toBeDefined()

    // Open menu on index 0 ("new"), step past separator to index 1 ("open"), then activate with Enter.
    triggerKeydown()!(makeKeyEvent('ArrowDown'))
    triggerKeydown()!(makeKeyEvent('ArrowDown'))
    triggerKeydown()!(makeKeyEvent('Enter'))

    expect(selected.length).toBe(1)
    expect(JSON.stringify(selected[0])).toContain('open')
    expect(JSON.stringify(selected[0])).not.toContain('sep-1')
  })
})

describe('primitives-overlays.css DESIGN.md token audit', () => {
  const rawCss = readFileSync(OVERLAYS_CSS_PATH, 'utf8')
  const css = stripCssComments(rawCss)

  it('enforces zero CSS gradients and box-shadow: none only', () => {
    expect(css).not.toMatch(/linear-gradient\s*\(/i)
    expect(css).not.toMatch(/radial-gradient\s*\(/i)
    expect(css).not.toMatch(/conic-gradient\s*\(/i)

    const shadows = [...css.matchAll(/box-shadow\s*:\s*([^;}\n]+)/gi)]
    for (const match of shadows) {
      expect((match[1] ?? '').trim().toLowerCase()).toBe('none')
    }
  })

  it('keeps every border-radius value <= 4px', () => {
    for (const match of css.matchAll(/(?:border-radius|--radius-[a-z-]+)\s*:\s*([^;}\n]+)/gi)) {
      const value = match[1]?.trim() ?? ''
      for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/gi)) {
        expect(Number(px[1]), `radius ${px[0]} exceeds 4px`).toBeLessThanOrEqual(4)
      }
      expect(value).not.toMatch(/\b9999px\b|\b50%\b/i)
    }
  })

  it('frames overlays with crisp 1px border rules, >= 44px narrow touch targets, reduced motion, and accent focus-visible', () => {
    expect(css).toMatch(/1px\s+solid\s+var\(--rule(?:-strong)?\)/)
    expect(css).toMatch(/prefers-reduced-motion\s*:\s*reduce/)
    expect(css).toMatch(/(?:min-width|min-height)\s*:\s*44px/)
    expect(css).toMatch(/:focus-visible/)
    expect(css).toMatch(/var\(--accent\)/)
  })

  it('does not double-rotate open accordion or collapsible caret icons', () => {
    expect(css).not.toMatch(
      /\.lp-(?:accordion|collapsible)-trigger\[data-state=['"]open['"]\]\s*\.l-icon/,
    )
    expect(css).toContain('.lp-collapsible--section')
    expect(css).toContain('.lp-dialog-content--top-end')
    expect(css).toContain('.lp-overlay-backdrop--transparent')
  })
})

describe('new_shell_nav_frame overlay primitive enhancements', () => {
  it('renders <laros-collapsible> section variant with count, body, and 13px caret', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    const CollapsibleCtor = defined.get('laros-collapsible')!
    const el = new CollapsibleCtor() as RenderableElement & {
      variant: string
      count: string
      body: unknown
      triggerLabel: string
    }
    el.variant = 'section'
    el.count = '4'
    el.triggerLabel = 'Projects'
    el.body = 'Nav list body'

    const rendered = JSON.stringify(el.render())
    expect(rendered).toContain('lp-collapsible--section')
    expect(rendered).toContain('Projects')
    expect(rendered).toContain('4')
    expect(rendered).toContain('Nav list body')
  })

  it('renders <laros-dialog> with reactive body and top-end placement', async () => {
    const mod = await importWithoutDom()
    const { defined, registry } = createMockRegistry()
    mod.registerLarosOverlays(registry)

    const DialogCtor = defined.get('laros-dialog')!
    const el = new DialogCtor() as RenderableElement & {
      placement: string
      body: unknown
    }
    el.placement = 'top-end'
    el.body = 'Account popover'
    const ctrl = findZagControllers(el).find((c) => c.api?.setOpen) as
      | (ZagControllerLike & { api: Record<string, unknown> })
      | undefined
    expect(ctrl).toBeDefined()
    Object.defineProperty(ctrl!, 'api', {
      value: { ...ctrl!.api, open: true },
      configurable: true,
    })

    const rendered = JSON.stringify(el.render())
    expect(rendered).toContain('lp-overlay-backdrop--transparent')
    expect(rendered).toContain('lp-dialog-positioner--top-end')
    expect(rendered).toContain('lp-dialog-content--top-end')
    expect(rendered).toContain('Account popover')
  })
})
