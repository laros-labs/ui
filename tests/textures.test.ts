import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  LAROS_TEXTURES,
  LarosTextureElement,
  registerLarosDisplay,
  type LarosTextureKind,
} from '@laros/ui/primitives'

const UI_ROOT = join(import.meta.dirname, '..')
const TOKENS_CSS = readFileSync(join(UI_ROOT, 'src/styles/tokens.css'), 'utf8')
const DISPLAY_CSS = readFileSync(join(UI_ROOT, 'src/styles/primitives-display.css'), 'utf8')

function flattenTemplate(value: unknown): string {
  if (value === null || value === undefined || typeof value === 'boolean') return ''
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.map(flattenTemplate).join('')
  if (typeof value === 'object' && 'strings' in value && 'values' in value) {
    const { strings, values } = value as { strings: readonly string[]; values: readonly unknown[] }
    let out = ''
    for (let i = 0; i < strings.length; i += 1) {
      out += strings[i] ?? ''
      if (i < values.length) out += flattenTemplate(values[i])
    }
    return out
  }
  return ''
}

describe('[ui-textures 1] Five semantic textures tokens, styles, and <laros-texture>', () => {
  it('defines canonical metadata for all 5 semantic textures', () => {
    const kinds: readonly LarosTextureKind[] = [
      'flat',
      'line-art',
      'wireframe',
      'halftone',
      'grain',
    ]
    expect(LAROS_TEXTURES.map((entry) => entry.kind)).toEqual([...kinds])
    expect(LAROS_TEXTURES.map((entry) => entry.meaning)).toEqual([
      'Identity',
      'Structure',
      'Computation',
      'Information',
      'Human',
    ])
  })

  it('defines deterministic SVG mask and density tokens with zero feTurbulence or gradients', () => {
    for (const token of [
      '--tex-density-10',
      '--tex-density-30',
      '--tex-density-50',
      '--tex-density-70',
      '--tex-density-90',
      '--tex-mask-line-art',
      '--tex-mask-wireframe',
      '--tex-mask-halftone',
      '--tex-mask-grain',
    ]) {
      expect(TOKENS_CSS).toContain(`${token}:`)
    }
    expect(TOKENS_CSS).not.toMatch(/feTurbulence/i)
    expect(DISPLAY_CSS).not.toMatch(/feTurbulence/i)
    expect(DISPLAY_CSS).toContain('.l-texture--line-art')
    expect(DISPLAY_CSS).toContain('.l-texture--wireframe')
    expect(DISPLAY_CSS).toContain('.l-texture--halftone')
    expect(DISPLAY_CSS).toContain('.l-texture--grain')
  })

  it('registers <laros-texture> and renders decorative vs labeled textures', () => {
    const seen = new Map<string, CustomElementConstructor>()
    registerLarosDisplay({
      get: (name: string) => seen.get(name),
      define: (name: string, ctor: CustomElementConstructor) => {
        seen.set(name, ctor)
      },
    } as unknown as CustomElementRegistry)
    expect(seen.get('laros-texture')).toBe(LarosTextureElement)

    const el = new LarosTextureElement()
    const renderTemplate = (el as unknown as { render: () => unknown }).render.bind(el)

    el.kind = 'halftone'
    el.density = 70
    el.tone = 'core'
    const decoHtml = flattenTemplate(renderTemplate())
    expect(decoHtml).toContain('l-texture--halftone')
    expect(decoHtml).toContain('l-texture-d70')
    expect(decoHtml).toContain('l-texture-tone-core')
    expect(decoHtml).toContain('aria-hidden=true')

    el.kind = 'grain'
    el.label = 'Human authored note texture'
    const labeledHtml = flattenTemplate(renderTemplate())
    expect(labeledHtml).toContain('l-texture--grain')
    expect(labeledHtml).toContain('role=img')
    expect(labeledHtml).toContain('Human authored note texture')
    expect(labeledHtml).not.toContain('aria-hidden=true')
  })

  it('supports <laros-texture> banner variant and foreground body', () => {
    const el = new LarosTextureElement()
    const renderTemplate = (el as unknown as { render: () => unknown }).render.bind(el)

    el.kind = 'line-art'
    el.tone = 'canon'
    el.variant = 'banner'
    el.body = 'Repo banner content'
    const html = flattenTemplate(renderTemplate())
    expect(html).toContain('l-texture--banner')
    expect(html).toContain('l-texture-body')
    expect(html).toContain('Repo banner content')
    expect(html).not.toContain('aria-hidden=true')
    expect(DISPLAY_CSS).toContain('.l-texture--banner')
    expect(DISPLAY_CSS).toContain('.l-texture-body')
  })
})
