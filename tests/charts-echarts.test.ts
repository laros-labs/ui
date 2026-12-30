import { describe, expect, it } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

function flattenTemplate(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(flattenTemplate).join('')
  if (typeof node === 'object') {
    const rec = node as { strings?: readonly string[]; values?: readonly unknown[] }
    if (Array.isArray(rec.strings) && Array.isArray(rec.values)) {
      let out = ''
      for (let i = 0; i < rec.strings.length; i += 1) {
        out += rec.strings[i] ?? ''
        if (i < rec.values.length) out += flattenTemplate(rec.values[i])
      }
      return out
    }
  }
  return ''
}

describe('@laros/ui/charts optional ECharts submodule', () => {
  it('imports without window/document, registers <laros-echart> idempotently, and uses Light DOM', async () => {
    const origWindow = (globalThis as { window?: unknown }).window
    const origDocument = (globalThis as { document?: unknown }).document
    delete (globalThis as { window?: unknown }).window
    delete (globalThis as { document?: unknown }).document
    try {
      const mod = await import('@laros/ui/charts')
      const defined = new Map<string, CustomElementConstructor>()
      const registry = {
        get: (name: string) => defined.get(name),
        define: (name: string, ctor: CustomElementConstructor) => {
          if (defined.has(name)) throw new Error(`duplicate define for ${name}`)
          defined.set(name, ctor)
        },
      } as unknown as CustomElementRegistry

      mod.registerLarosCharts(registry)
      mod.registerLarosCharts(registry)

      const Ctor = defined.get('laros-echart')
      expect(Ctor).toBeDefined()
      const el = new Ctor!() as unknown as {
        createRenderRoot(): unknown
        render(): unknown
        title: string
        subtitle: string
        height: number
      }
      expect(el.createRenderRoot()).toBe(el)
      el.title = 'Latency Distribution'
      el.subtitle = 'Apache ECharts SVG renderer'
      el.height = 320
      const html = flattenTemplate(el.render())
      expect(html).toContain('data-engine="echarts"')
      expect(html).toContain('Latency Distribution')
      expect(html).toContain('Apache ECharts SVG renderer')
      expect(html).toContain('320px')
    } finally {
      if (origWindow !== undefined) (globalThis as { window?: unknown }).window = origWindow
      if (origDocument !== undefined) (globalThis as { document?: unknown }).document = origDocument
    }
  })

  it('builds a flat zero-shadow theme without gradients during SSR', async () => {
    const { buildLarosEChartsTheme } = await import('@laros/ui/charts')
    const theme = buildLarosEChartsTheme()
    expect(theme.backgroundColor).toBe('transparent')
    expect(Array.isArray(theme.color)).toBe(true)
    const tooltip = theme.tooltip as Record<string, unknown>
    expect(tooltip.borderWidth).toBe(1)
    expect(String(tooltip.extraCssText)).toContain('box-shadow: none')
  })

  it('keeps @laros/ui root, primitives, and embed decoupled from echarts', () => {
    for (const rel of ['../src/index.ts', '../src/primitives/index.ts', '../src/embed/index.ts']) {
      const full = join(import.meta.dirname, rel)
      if (!existsSync(full)) continue
      const content = readFileSync(full, 'utf8')
      expect(content, `${rel} must not import echarts or ./charts`).not.toMatch(/echarts|\/charts/i)
    }
  })
})
