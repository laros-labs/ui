import { describe, expect, it } from 'bun:test'
import { renderDocumentStream } from '@laros/ui/ssr'

// - `@laros/ui/chrome` elements use Light DOM (`static properties`, zero `@property` decorators)
//   and do not read `window`/`document` at module import time.
// - `@laros/ui/ssr` `renderDocumentStream` streams valid UTF-8 HTML chunks, escapes unsafe
//   text/title, emits external `<script type="module" src="...">` only, and omits/refuses
//   inline `<script>` payloads (`script-src 'self'`).

const CHROME_TAGS = [
  'laros-desk',
  'laros-window',
  'laros-stamp',
  'laros-recall-palette',
  'laros-tabs',
  'laros-menu',
  'laros-segmented',
  'laros-table',
  'laros-icon',
] as const

async function readStream(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let out = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    if (value) out += decoder.decode(value, { stream: true })
  }
  out += decoder.decode()
  return out
}

describe('@laros/ui/chrome module safety and registration', () => {
  it('imports @laros/ui/chrome without reading window or document', async () => {
    const origWindow = (globalThis as { window?: unknown }).window
    const origDocument = (globalThis as { document?: unknown }).document
    delete (globalThis as { window?: unknown }).window
    delete (globalThis as { document?: unknown }).document
    try {
      const mod = await import('@laros/ui/chrome')
      expect(typeof mod.registerLarosChrome).toBe('function')
      expect(CHROME_TAGS.length).toBe(9)
    } finally {
      if (origWindow !== undefined) (globalThis as { window?: unknown }).window = origWindow
      if (origDocument !== undefined) (globalThis as { document?: unknown }).document = origDocument
    }
  })

  it('registers all 9 chrome custom elements idempotently', async () => {
    const defined = new Map<string, CustomElementConstructor>()
    const registry = {
      get: (name: string) => defined.get(name),
      define: (name: string, ctor: CustomElementConstructor) => {
        if (defined.has(name)) {
          throw new Error(`customElements.define called twice for ${name}`)
        }
        defined.set(name, ctor)
      },
    } as unknown as CustomElementRegistry

    const { registerLarosChrome } = await import('@laros/ui/chrome')
    registerLarosChrome(registry)
    registerLarosChrome(registry)
    for (const tag of CHROME_TAGS) {
      expect(defined.has(tag)).toBe(true)
    }
  })

  it('exposes variant, fullWidth, square, and icon shim exports on @laros/ui/chrome', async () => {
    const mod = await import('@laros/ui/chrome')
    expect(typeof mod.registerIcons).toBe('function')
    expect(typeof mod.setIconResolver).toBe('function')
    expect(mod.LarosTabsElement.properties).toMatchObject({
      variant: { type: String, reflect: true },
    })
    expect(mod.LarosSegmentedElement.properties).toMatchObject({
      variant: { type: String, reflect: true },
      fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    })
    expect(mod.LarosStampElement.properties).toMatchObject({
      square: { type: Boolean, reflect: true },
    })
  })
})

describe('@laros/ui/ssr renderDocumentStream', () => {
  it('streams valid UTF-8 HTML with escaped title/text and external module scripts only', async () => {
    const stream = renderDocumentStream({
      title: 'Space <script>alert(1)</script> & Notes',
      body: '<main>Safe & "quoted" <b>check</b></main>',
      scripts: ['/assets/app.js'],
    })
    const html = await readStream(stream)
    expect(html.toLowerCase()).toContain('<!doctype html>')
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('<script type="module" src="/assets/app.js"></script>')
  })

  it('omits or refuses inline script payloads for script-src self compliance', async () => {
    let html = ''
    try {
      const stream = renderDocumentStream({
        title: 'Laros',
        body: '<main>ok</main>',
        scripts: ['javascript:alert(1)'],
      })
      html = await readStream(stream)
    } catch {
      return
    }
    expect(html).not.toContain('javascript:alert(1)')
  })

  it('strips or refuses cross-chunk inline script injection', async () => {
    let html = ''
    try {
      const stream = renderDocumentStream({
        title: 'Laros',
        body: ['<scr', 'ipt>alert(1)</scr', 'ipt>'],
      })
      html = await readStream(stream)
    } catch {
      return
    }
    expect(html).not.toMatch(/<script\b[^>]*>alert\(1\)<\/script>/i)
  })

  it('strips or refuses body script tags with javascript: src', async () => {
    let html = ''
    try {
      const stream = renderDocumentStream({
        title: 'Laros',
        body: '<main><script src="javascript:alert(1)"></script></main>',
      })
      html = await readStream(stream)
    } catch {
      return
    }
    expect(html).not.toContain('javascript:alert(1)')
  })

  it('omits or refuses backslash protocol-relative script URLs', async () => {
    let html = ''
    try {
      const stream = renderDocumentStream({
        title: 'Laros',
        body: '<main>ok</main>',
        scripts: ['/\\evil.com/x.js'],
      })
      html = await readStream(stream)
    } catch {
      return
    }
    expect(html).not.toContain('evil.com')
  })
})
