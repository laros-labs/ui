import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'


const PRIMITIVES_SPECIFIER = '@laros/ui/primitives'
const DISPLAY_CSS_PATH = join(import.meta.dirname, '../src/styles/primitives-display.css')

const DISPLAY_TAGS = [
  'laros-card',
  'laros-alert',
  'laros-badge',
  'laros-avatar',
  'laros-avatar-group',
  'laros-aspect-ratio',
  'laros-separator',
  'laros-skeleton',
  'laros-spinner',
  'laros-progress',
  'laros-kbd',
  'laros-typography',
  'laros-code-block',
  'laros-scroll-area',
  'laros-resizable',
  'laros-carousel',
  'laros-chart',
  'laros-stat',
  'laros-stat-grid',
  'laros-heatmap',
  'laros-sidebar',
  'laros-footer',
  'laros-direction',
  'laros-item',
  'laros-marker',
  'laros-message',
  'laros-bubble',
  'laros-message-scroller',
  'laros-trace',
] as const

type DisplayTag = (typeof DISPLAY_TAGS)[number]

type ElementCtor = CustomElementConstructor & {
  properties?: Record<string, unknown>
}

interface RenderableInstance {
  createRenderRoot(): unknown
  render(): unknown
  [key: string]: unknown
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function flattenTemplate(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(flattenTemplate).join('')
  if (typeof node === 'object') {
    const rec = node as {
      strings?: readonly string[]
      values?: readonly unknown[]
      _$litDirective$?: unknown
    }
    if (Array.isArray(rec.strings) && Array.isArray(rec.values)) {
      let out = ''
      for (let i = 0; i < rec.strings.length; i++) {
        out += rec.strings[i] ?? ''
        if (i < rec.values.length) out += flattenTemplate(rec.values[i])
      }
      return out
    }
    if (rec._$litDirective$ && Array.isArray(rec.values)) {
      return rec.values
        .map((val) => {
          if (!val || typeof val !== 'object' || Array.isArray(val)) return flattenTemplate(val)
          return Object.entries(val as Record<string, unknown>)
            .filter(([, v]) => v !== undefined && v !== null && v !== false)
            .map(([k, v]) => ` ${k}="${String(v)}"`)
            .join('')
        })
        .join('')
    }
  }
  return ''
}

function createMockRegistry() {
  const defined = new Map<string, ElementCtor>()
  const registry = {
    get: (name: string) => defined.get(name),
    define: (name: string, ctor: CustomElementConstructor) => {
      if (defined.has(name)) {
        throw new Error(`customElements.define called twice for ${name}`)
      }
      defined.set(name, ctor as ElementCtor)
    },
  } as unknown as CustomElementRegistry
  return { defined, registry }
}

async function loadDisplayElements() {
  const mod = (await import(PRIMITIVES_SPECIFIER)) as Record<string, unknown>
  expect(typeof mod.registerLarosDisplay).toBe('function')
  expect(typeof mod.LarosPrimitiveElement).toBe('function')
  const { defined, registry } = createMockRegistry()
  const register = mod.registerLarosDisplay as (r?: CustomElementRegistry) => void
  register(registry)
  register(registry)
  return {
    mod,
    defined,
    LarosPrimitiveElement: mod.LarosPrimitiveElement as Function,
  }
}

function instantiate(defined: Map<string, ElementCtor>, tag: DisplayTag): RenderableInstance {
  const Ctor = defined.get(tag)
  expect(Ctor, `missing registered custom element <${tag}>`).toBeDefined()
  return new Ctor!() as unknown as RenderableInstance
}

function renderHtml(instance: RenderableInstance): string {
  return flattenTemplate(instance.render())
}

describe('SSR-safe import, registration, and Light DOM', () => {
  it('imports @laros/ui/primitives without window or document and registers all 29 elements idempotently', async () => {
    const origWindow = (globalThis as { window?: unknown }).window
    const origDocument = (globalThis as { document?: unknown }).document
    delete (globalThis as { window?: unknown }).window
    delete (globalThis as { document?: unknown }).document
    try {
      const { defined, LarosPrimitiveElement } = await loadDisplayElements()
      expect(DISPLAY_TAGS.length).toBe(29)
      for (const tag of DISPLAY_TAGS) {
        const ctor = defined.get(tag)
        expect(ctor, `element <${tag}> not registered by registerLarosDisplay`).toBeDefined()
        expect(
          ctor!.prototype instanceof LarosPrimitiveElement,
          `<${tag}> must inherit from LarosPrimitiveElement`,
        ).toBe(true)
      }
    } finally {
      if (origWindow !== undefined) (globalThis as { window?: unknown }).window = origWindow
      if (origDocument !== undefined) (globalThis as { document?: unknown }).document = origDocument
    }
  })

  it('uses Light DOM (createRenderRoot returns this) for all 28 display elements', async () => {
    const { defined } = await loadDisplayElements()
    for (const tag of DISPLAY_TAGS) {
      const el = instantiate(defined, tag)
      expect(el.createRenderRoot(), `<${tag}> must render into Light DOM`).toBe(el)
    }
  })
})

describe('Surfaces (card, alert, badge, avatar, avatar-group, aspect-ratio, separator)', () => {
  it('renders <laros-card> with heading, description, footer, and variant', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-card')
    el.heading = 'Daily Summary'
    el.description = 'Captured items and open questions'
    el.footer = 'Updated 2m ago'
    el.variant = 'ruled'
    const html = renderHtml(el)
    expect(html).toContain('Daily Summary')
    expect(html).toContain('Captured items and open questions')
    expect(html).toContain('Updated 2m ago')
    expect(html).toContain('ruled')
  })

  it('renders <laros-alert> with variant, title, description, and ARIA role', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-alert')
    el.variant = 'warning'
    el.title = 'Unsaved changes'
    el.description = 'Save before switching projects'
    el.role = 'alert'
    const html = renderHtml(el)
    expect(html).toContain('Unsaved changes')
    expect(html).toContain('Save before switching projects')
    expect(html).toMatch(/role=["']?alert["']?/)
    expect(html).toContain('warning')
  })

  it('renders <laros-badge> with label and variant', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-badge')
    el.variant = 'accent'
    el.label = 'Verified'
    const html = renderHtml(el)
    expect(html).toContain('Verified')
    expect(html).toContain('accent')
  })

  it('renders <laros-avatar> with src, alt, fallback, and size', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-avatar')
    el.src = 'https://example.org/avatar.png'
    el.alt = 'Alex Rivera'
    el.fallback = 'AR'
    el.size = 'lg'
    const html = renderHtml(el)
    expect(html).toContain('AR')
    expect(html).toContain('Alex Rivera')
  })

  it('renders <laros-avatar-group> capping visible items by max and showing overflow', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-avatar-group')
    el.items = [
      { alt: 'One', fallback: 'O1' },
      { alt: 'Two', fallback: 'T2' },
      { alt: 'Three', fallback: 'T3' },
      { alt: 'Four', fallback: 'F4' },
    ]
    el.max = 2
    const html = renderHtml(el)
    expect(html).toContain('O1')
    expect(html).toContain('T2')
    expect(html).toContain('+2')
  })

  it('renders <laros-aspect-ratio> applying ratio style', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-aspect-ratio')
    el.ratio = '16 / 9'
    const html = renderHtml(el)
    expect(html).toContain('aspect-ratio')
    expect(html).toContain('16')
  })

  it('renders <laros-separator> with separator role/orientation or decorative aria-hidden', async () => {
    const { defined } = await loadDisplayElements()
    const semantic = instantiate(defined, 'laros-separator')
    semantic.orientation = 'vertical'
    semantic.decorative = false
    const semanticHtml = renderHtml(semantic)
    expect(semanticHtml).toMatch(/role=["']?separator["']?/)
    expect(semanticHtml).toMatch(/aria-orientation=["']?vertical["']?/)

    const deco = instantiate(defined, 'laros-separator')
    deco.decorative = true
    const decoHtml = renderHtml(deco)
    expect(decoHtml).toMatch(/aria-hidden=["']?true["']?|role=["']?(?:none|presentation)["']?/)
  })
})

describe('Feedback & text (skeleton, spinner, progress, kbd, typography, code-block)', () => {
  it('renders <laros-skeleton> with requested line count and aria-hidden/busy cue', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-skeleton')
    el.width = '100%'
    el.height = '16px'
    el.lines = 3
    const html = renderHtml(el)
    expect(html).toContain('100%')
    expect(html).toContain('16px')
    expect(html).toMatch(/aria-hidden=["']?true["']?|aria-busy=["']?true["']?/)
  })

  it('renders <laros-spinner> with accessible status role and label', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-spinner')
    el.size = 'md'
    el.label = 'Loading items'
    const html = renderHtml(el)
    expect(html).toMatch(/role=["']?status["']?/)
    expect(html).toContain('Loading items')
  })

  it('renders <laros-progress> with progressbar ARIA values and indeterminate support', async () => {
    const { defined } = await loadDisplayElements()
    const det = instantiate(defined, 'laros-progress')
    det.min = 0
    det.max = 100
    det.value = 42
    det.label = 'Sync progress'
    const detHtml = renderHtml(det)
    expect(detHtml).toContain('Sync progress')
    expect(detHtml).toContain('42')

    const ind = instantiate(defined, 'laros-progress')
    ind.label = 'Indexing'
    ind.indeterminate = true
    const indHtml = renderHtml(ind)
    expect(indHtml).toContain('Indexing')
  })

  it('renders <laros-kbd> keycaps for keyboard shortcut lists', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-kbd')
    el.keys = ['Cmd', 'K']
    const html = renderHtml(el)
    expect(html).toContain('<kbd')
    expect(html).toContain('Cmd')
    expect(html).toContain('K')
  })

  it('renders <laros-typography> across heading, prose, blockquote, and inline code variants', async () => {
    const { defined } = await loadDisplayElements()
    const variants = [
      ['h1', '<h1'],
      ['h2', '<h2'],
      ['h3', '<h3'],
      ['h4', '<h4'],
      ['p', '<p'],
      ['blockquote', '<blockquote'],
      ['code', '<code'],
    ] as const
    for (const [variant, expectedTag] of variants) {
      const el = instantiate(defined, 'laros-typography')
      el.variant = variant
      el.text = `Sample ${variant}`
      const html = renderHtml(el)
      expect(html).toContain(expectedTag)
      expect(html).toContain(`Sample ${variant}`)
    }
  })

  it('renders <laros-code-block> with language, filename, line numbers, and copy button', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-code-block')
    el.code = 'const x = 1\nconst y = 2'
    el.language = 'ts'
    el.filename = 'example.ts'
    el.showLineNumbers = true
    el.copyable = true
    const html = renderHtml(el)
    expect(html).toContain('example.ts')
    expect(html).toContain('ts')
    expect(html).toContain('const x = 1')
    expect(html).toContain('const y = 2')
    expect(html).toMatch(/<button/i)
    expect(html).toMatch(/copy/i)
  })
})

describe('Layout & chart (scroll-area, resizable, carousel, chart, sidebar, direction)', () => {
  it('renders <laros-scroll-area> with orientation and maxHeight', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-scroll-area')
    el.orientation = 'vertical'
    el.maxHeight = '240px'
    const html = renderHtml(el)
    expect(html).toContain('240px')
    expect(html).toContain('vertical')
  })

  it('renders <laros-resizable> panels and orientation with declared resize event', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-resizable')
    el.orientation = 'horizontal'
    el.panels = [
      { id: 'left', label: 'Navigation' },
      { id: 'right', label: 'Content' },
    ]
    el.defaultSize = [30, 70]
    const html = renderHtml(el)
    expect(html).toContain('horizontal')
    expect(html).toMatch(/separator|resize|splitter/i)
  })

  it('renders <laros-carousel> slides with carousel ARIA labeling', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-carousel')
    el.orientation = 'horizontal'
    el.loop = true
    el.slides = [
      { id: 's1', title: 'Slide One' },
      { id: 's2', title: 'Slide Two' },
    ]
    const html = renderHtml(el)
    expect(html).toContain('Slide One')
    expect(html).toContain('Slide Two')
  })

  it('renders <laros-chart> with sparkline SVG and @unovis/ts hosts across bar, line, area, and sparkline', async () => {
    const { defined } = await loadDisplayElements()
    const data = [
      { label: 'Mon', value: 12 },
      { label: 'Tue', value: 28, color: 'var(--color-canon)' },
      { label: 'Wed', value: 19 },
    ]
    for (const kind of ['bar', 'line', 'area', 'sparkline'] as const) {
      const el = instantiate(defined, 'laros-chart')
      el.kind = kind
      el.data = data
      el.height = 160
      el.title = `Activity (${kind})`
      const html = renderHtml(el)
      if (kind === 'sparkline') {
        expect(html, 'sparkline must render inline <svg>').toContain('<svg')
      } else {
        expect(html, `chart kind=${kind} must render Unovis host`).toContain('data-engine="unovis"')
        expect(html).toContain('Activity')
        expect(html).toContain('Mon')
      }
      expect(html, `chart kind=${kind} must have zero <linearGradient>`).not.toMatch(
        /<linearGradient/i,
      )
      expect(html, `chart kind=${kind} must have zero <radialGradient>`).not.toMatch(
        /<radialGradient/i,
      )
      expect(html, `chart kind=${kind} must have zero drop-shadow/filter`).not.toMatch(
        /drop-shadow|linear-gradient|radial-gradient/i,
      )
    }
  })

  it('renders <laros-chart> multi-series kinds, curves, ranges, and legend toggles', async () => {
    const { defined } = await loadDisplayElements()
    const series = [
      { key: 'open', label: 'Opened', data: [12, 18, 24, 30] },
      { key: 'closed', label: 'Completed', data: [8, 15, 22, 29], color: 'var(--color-canon)' },
    ]
    const categories = ['W1', 'W2', 'W3', 'W4']

    for (const kind of [
      'bar',
      'stacked-bar',
      'horizontal-bar',
      'line',
      'area',
      'burnup',
      'donut',
      'radial',
    ] as const) {
      const el = instantiate(defined, 'laros-chart')
      el.kind = kind
      el.series = series
      el.categories = categories
      el.title = `Throughput (${kind})`
      el.subtitle = 'Last 4 weeks'
      el.target = 32
      el.ranges = [
        { value: '7d', label: '7d' },
        { value: '30d', label: '30d' },
      ]
      el.activeRange = '30d'
      const html = renderHtml(el)
      expect(html).toContain('data-engine="unovis"')
      expect(html).not.toMatch(/<linearGradient|<radialGradient/i)
      expect(html).toContain('Last 4 weeks')
      expect(html).toMatch(/data-range=["']?7d["']?/)
      expect(html).toMatch(/data-range=["']?30d["']?/)
      expect(html).toContain('l-chart-legend-btn')
    }

    for (const curve of ['linear', 'step', 'monotone'] as const) {
      const el = instantiate(defined, 'laros-chart')
      el.kind = 'sparkline'
      el.curve = curve
      el.data = [
        { label: 'A', value: 10 },
        { label: 'B', value: 24 },
        { label: 'C', value: 16 },
      ]
      const html = renderHtml(el)
      expect(html).toContain('<path')
      if (curve === 'step') expect(html).toContain(' H ')
      if (curve === 'monotone') expect(html).toContain(' C ')
      if (curve === 'linear') expect(html).toContain(' L ')
    }

    const toggleEl = instantiate(defined, 'laros-chart')
    toggleEl.kind = 'line'
    toggleEl.series = series
    toggleEl.categories = categories
    const toggle = toggleEl.toggleSeries as (k: string, all: readonly string[]) => void
    toggle.call(toggleEl, 'open', ['open', 'closed'])
    expect(toggleEl.hiddenSeries).toEqual(['open'])
    toggle.call(toggleEl, 'closed', ['open', 'closed'])
    expect(toggleEl.hiddenSeries).toEqual(['open'])
    toggle.call(toggleEl, 'open', ['open', 'closed'])
    expect(toggleEl.hiddenSeries).toEqual([])
  })

  it('renders <laros-stat>, <laros-stat-grid>, and <laros-heatmap>', async () => {
    const { defined } = await loadDisplayElements()

    const stat = instantiate(defined, 'laros-stat')
    stat.label = 'Open Issues'
    stat.value = '1,284'
    stat.delta = '+14.2%'
    stat.trend = 'up'
    stat.tone = 'success'
    stat.description = 'Trending up this month'
    stat.footer = 'vs last 30d'
    stat.sparkline = [10, 14, 13, 19, 24]
    stat.progress = 72
    const statHtml = renderHtml(stat)
    expect(statHtml).toContain('Open Issues')
    expect(statHtml).toContain('1,284')
    expect(statHtml).toContain('+14.2%')
    expect(statHtml).toContain('l-stat-delta--success')
    expect(statHtml).toMatch(/data-trend=["']?up["']?/)
    expect(statHtml).toContain('l-stat-sparkline')
    expect(statHtml).toContain('role="progressbar"')
    expect(statHtml).toMatch(/aria-valuenow=["']?72["']?/)
    expect(statHtml).toContain('Trending up this month')
    expect(statHtml).toContain('vs last 30d')

    const grid = instantiate(defined, 'laros-stat-grid')
    grid.columns = 3
    grid.gap = 'lg'
    const gridHtml = renderHtml(grid)
    expect(gridHtml).toContain('l-stat-grid--gap-lg')
    expect(gridHtml).toMatch(/data-columns=["']?3["']?/)
    expect(gridHtml).toContain('--l-stat-cols: 3')

    const heatmap = instantiate(defined, 'laros-heatmap')
    heatmap.title = 'Activity'
    heatmap.unit = 'commits'
    heatmap.rows = 7
    heatmap.cells = [
      { date: '2026-12-01', count: 0 },
      { date: '2026-12-02', count: 2 },
      { date: '2026-12-03', count: 8 },
      { date: '2026-12-04', count: 5, level: 3 },
    ]
    heatmap.hoveredIndex = 2
    const heatHtml = renderHtml(heatmap)
    expect(heatHtml).toContain('<svg')
    expect(heatHtml).toContain('l-heatmap-cell')
    expect(heatHtml).toMatch(/data-date=["']?2026-12-03["']?/)
    expect(heatHtml).toContain('8 commits')
    expect(heatHtml).toContain('l-heatmap-legend')
    expect(heatHtml).toContain('Less')
    expect(heatHtml).toContain('More')
    expect(heatHtml).not.toMatch(/<linearGradient|<radialGradient/i)
  })

  it('renders <laros-sidebar> with heading, navigation items, and open/collapsible state', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-sidebar')
    el.open = true
    el.collapsible = true
    el.heading = 'Workspace'
    el.items = [
      { id: 'home', label: 'Home', href: '/' },
      { id: 'sources', label: 'Sources', href: '/sources' },
    ]
    const html = renderHtml(el)
    expect(html).toContain('Workspace')
    expect(html).toContain('Home')
    expect(html).toContain('Sources')
  })

  it('renders <laros-footer> with brand, sections, legal links, socials, and copyright', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-footer')
    el.brand = 'Laros Systems'
    el.brandHref = '/'
    el.tagline = 'Structured memory and verification.'
    el.copyright = '© 2026 Laros Systems'
    el.showStamp = true
    el.product = 'core'
    el.sections = [
      {
        heading: 'Products',
        links: [
          { label: 'Canon', href: '/canon/' },
          { label: 'UI', href: 'https://docs.laros.systems/ui/', badge: 'v0.1' },
        ],
      },
    ]
    el.legal = [{ label: 'MIT License', href: 'https://github.com/laros-labs/ui/blob/main/LICENSE' }]
    el.socials = [{ label: 'GitHub', href: 'https://github.com/laros-labs', icon: 'github-logo' }]
    const html = renderHtml(el)
    expect(html).toContain('data-slot="footer"')
    expect(html).toContain('laros-stamp')
    expect(html).toContain('Laros Systems')
    expect(html).toContain('Structured memory and verification.')
    expect(html).toContain('aria-label=Products')
    expect(html).toContain('href=/canon/')
    expect(html).toContain('target=_blank')
    expect(html).toContain('rel=noopener noreferrer')
    expect(html).toContain('v0.1')
    expect(html).toContain('aria-label="Legal"')
    expect(html).toContain('MIT License')
    expect(html).toContain('aria-label=GitHub')
    expect(html).toContain('github-logo')
    expect(html).toContain('© 2026 Laros Systems')
  })

  it('renders <laros-direction> applying dir="ltr" or dir="rtl"', async () => {
    const { defined } = await loadDisplayElements()
    const rtl = instantiate(defined, 'laros-direction')
    rtl.dir = 'rtl'
    expect(renderHtml(rtl)).toMatch(/dir=["']?rtl["']?/)

    const ltr = instantiate(defined, 'laros-direction')
    ltr.dir = 'ltr'
    expect(renderHtml(ltr)).toMatch(/dir=["']?ltr["']?/)
  })
})

describe('AI / agent primitives (item, marker, message, bubble, message-scroller, trace)', () => {
  it('renders <laros-item> with title, description, meta, and optional link/interactive', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-item')
    el.title = 'Quarterly Notes'
    el.description = 'Drafted by assistant'
    el.meta = '2m ago'
    el.href = '/notes/q4'
    el.interactive = true
    const html = renderHtml(el)
    expect(html).toContain('Quarterly Notes')
    expect(html).toContain('Drafted by assistant')
    expect(html).toContain('2m ago')
    expect(html).toContain('/notes/q4')
  })

  it('renders <laros-marker> with variant, label, and index', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-marker')
    el.variant = 'accent'
    el.label = 'Source'
    el.index = 3
    const html = renderHtml(el)
    expect(html).toContain('accent')
    expect(html).toContain('Source')
    expect(html).toContain('3')
  })

  it('renders <laros-message> with role, author, timestamp, text, and status', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-message')
    el.role = 'assistant'
    el.author = 'Laros'
    el.timestamp = '10:15'
    el.text = 'Found three matching items.'
    el.status = 'done'
    const html = renderHtml(el)
    expect(html).toContain('assistant')
    expect(html).toContain('Laros')
    expect(html).toContain('10:15')
    expect(html).toContain('Found three matching items.')
  })

  it('renders <laros-bubble> with variant, text, and meta', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-bubble')
    el.variant = 'sent'
    el.text = 'Where did we meet Alex?'
    el.meta = '10:14'
    const html = renderHtml(el)
    expect(html).toContain('sent')
    expect(html).toContain('Where did we meet Alex?')
    expect(html).toContain('10:14')
  })

  it('renders <laros-message-scroller> messages and emptyText fallback', async () => {
    const { defined } = await loadDisplayElements()
    const empty = instantiate(defined, 'laros-message-scroller')
    empty.messages = []
    empty.emptyText = 'No messages yet'
    expect(renderHtml(empty)).toContain('No messages yet')

    const filled = instantiate(defined, 'laros-message-scroller')
    filled.messages = [{ id: 'm1', role: 'user', text: 'Hello workspace' }]
    filled.autoScroll = true
    expect(renderHtml(filled)).toContain('Hello workspace')
  })

  it('renders <laros-trace> steps, statuses, durations, summary, and open state', async () => {
    const { defined } = await loadDisplayElements()
    const el = instantiate(defined, 'laros-trace')
    el.summary = 'Reasoning trace'
    el.open = true
    el.steps = [
      { id: 't1', title: 'Retrieve items', status: 'done', durationMs: 42 },
      { id: 't2', title: 'Check privacy', detail: 'open tier', status: 'running', durationMs: 12 },
      { id: 't3', title: 'Format answer', status: 'pending' },
    ]
    const html = renderHtml(el)
    expect(html).toContain('Reasoning trace')
    expect(html).toContain('Retrieve items')
    expect(html).toContain('42')
    expect(html).toContain('Check privacy')
    expect(html).toContain('open tier')
    expect(html).toContain('Format answer')
  })
})

describe('primitives-display.css DESIGN.md token audit', () => {
  const css = stripCssComments(readFileSync(DISPLAY_CSS_PATH, 'utf8'))

  it('has zero CSS gradients and enforces box-shadow: none', () => {
    expect(css).not.toMatch(/linear-gradient\s*\(/i)
    expect(css).not.toMatch(/radial-gradient\s*\(/i)
    expect(css).toMatch(/box-shadow\s*:\s*none/i)
    for (const match of css.matchAll(/box-shadow\s*:\s*([^;}\n]+)/gi)) {
      expect(match[1]?.trim().toLowerCase()).toBe('none')
    }
  })

  it('keeps all non-avatar/spinner border-radius declarations <= 4px (no pill radii)', () => {
    expect(css).not.toMatch(/border-radius\s*:\s*[^;}\n]*9999?px/i)
    const withoutCircles = css
      .replace(/\.l-avatar\s*\{[^}]*\}/g, '')
      .replace(/\.l-avatar-overflow\s*\{[^}]*\}/g, '')
      .replace(/\.l-spinner-ring\s*\{[^}]*\}/g, '')
    expect(withoutCircles).not.toMatch(/border-radius\s*:\s*[^;}\n]*50%/i)
    for (const match of css.matchAll(/border-radius\s*:\s*([^;}\n]+)/gi)) {
      const value = match[1]?.trim() ?? ''
      for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/gi)) {
        expect(Number(px[1])).toBeLessThanOrEqual(4)
      }
    }
  })

  it('includes >= 44px narrow touch targets, prefers-reduced-motion: reduce, and focus-visible accent outline', () => {
    expect(css).toMatch(/(?:min-width|min-height)\s*:\s*(?:4[4-9]|[5-9]\d)px/i)
    expect(css).toMatch(/prefers-reduced-motion\s*:\s*reduce/i)
    expect(css).toMatch(/:focus-visible[\s\S]*?var\(--accent\)/i)
  })
})

describe('new_shell_nav_frame display primitive enhancements', () => {
  it('renders <laros-item> nav variant, active button semantics, density, iconTone, kicker, and metaContent', async () => {
    const { defined } = await loadDisplayElements()

    const navBtn = instantiate(defined, 'laros-item')
    navBtn.title = 'Pull Requests'
    navBtn.variant = 'nav'
    navBtn.interactive = true
    navBtn.active = true
    navBtn.density = 'comfortable'
    navBtn.icon = 'git-pull-request'
    navBtn.iconTone = 'success'
    navBtn.kicker = '#42 · open'
    navBtn.metaContent = '+4 −1'
    const navHtml = renderHtml(navBtn)
    expect(navHtml).toContain('<button')
    expect(navHtml).toContain('aria-current=true')
    expect(navHtml).toContain('l-item--nav')
    expect(navHtml).toContain('l-item--active')
    expect(navHtml).toContain('l-item--comfortable')
    expect(navHtml).toContain('l-item-icon--success')
    expect(navHtml).toContain('l-item-kicker-row')
    expect(navHtml).toContain('#42 · open')
    expect(navHtml).toContain('+4 −1')

    const staticItem = instantiate(defined, 'laros-item')
    staticItem.title = 'Static row'
    staticItem.interactive = false
    const staticHtml = renderHtml(staticItem)
    expect(staticHtml).toContain('<div')
    expect(staticHtml).not.toContain('<button')
  })

  it('renders <laros-avatar> solid variant and nav size, plus <laros-kbd> ghost variant', async () => {
    const { defined } = await loadDisplayElements()

    const avatar = instantiate(defined, 'laros-avatar')
    avatar.fallback = 'MB'
    avatar.size = 'nav'
    avatar.variant = 'solid'
    const avatarHtml = renderHtml(avatar)
    expect(avatarHtml).toContain('l-avatar--nav')
    expect(avatarHtml).toContain('l-avatar--solid')

    const kbd = instantiate(defined, 'laros-kbd')
    kbd.keys = ['Cmd', 'K']
    kbd.variant = 'ghost'
    const kbdHtml = renderHtml(kbd)
    expect(kbdHtml).toContain('l-kbd--ghost')
  })

  it('renders <laros-card> and <laros-scroll-area> body props, and <laros-message-scroller> bare variant', async () => {
    const { defined } = await loadDisplayElements()

    const card = instantiate(defined, 'laros-card')
    card.heading = 'Card Title'
    card.body = 'Card body content'
    const cardHtml = renderHtml(card)
    expect(cardHtml).toContain('l-card-body')
    expect(cardHtml).toContain('Card body content')

    const scroll = instantiate(defined, 'laros-scroll-area')
    scroll.body = 'Scrollable content'
    const scrollHtml = renderHtml(scroll)
    expect(scrollHtml).toContain('Scrollable content')

    const bare = instantiate(defined, 'laros-message-scroller')
    bare.variant = 'bare'
    bare.messages = []
    bare.emptyText = ''
    const bareHtml = renderHtml(bare)
    expect(bareHtml).toContain('l-message-scroller--bare')
    expect(bareHtml).not.toContain('l-message-empty')
  })
})
