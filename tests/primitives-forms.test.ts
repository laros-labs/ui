import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Forms shard contract tests for all 16 Light-DOM custom elements.

const UI_ROOT = join(import.meta.dirname, '..')
const FORMS_CSS_PATH = join(UI_ROOT, 'src/styles/primitives-forms.css')
const PRIMITIVES_SPECIFIER = '@laros/ui/primitives'

const FORM_TAGS = [
  'laros-button',
  'laros-button-group',
  'laros-toggle',
  'laros-toggle-group',
  'laros-checkbox',
  'laros-switch',
  'laros-radio-group',
  'laros-input',
  'laros-input-group',
  'laros-textarea',
  'laros-label',
  'laros-field',
  'laros-native-select',
  'laros-number-input',
  'laros-slider',
  'laros-input-otp',
] as const

type FormTag = (typeof FORM_TAGS)[number]

const EXPECTED_STATIC_PROPS: Readonly<Record<FormTag, readonly string[]>> = {
  'laros-button': [
    'variant',
    'size',
    'disabled',
    'loading',
    'type',
    'label',
    'name',
    'value',
    'ariaLabel',
    'content',
  ],
  'laros-button-group': ['orientation', 'label', 'content'],
  'laros-toggle': ['pressed', 'disabled', 'variant', 'size', 'label', 'ariaLabel', 'content'],
  'laros-toggle-group': [
    'items',
    'value',
    'multiple',
    'disabled',
    'orientation',
    'variant',
    'size',
    'label',
  ],
  'laros-checkbox': [
    'checked',
    'indeterminate',
    'disabled',
    'invalid',
    'required',
    'readOnly',
    'label',
    'name',
    'value',
  ],
  'laros-switch': [
    'checked',
    'disabled',
    'invalid',
    'required',
    'readOnly',
    'label',
    'name',
    'value',
  ],
  'laros-radio-group': [
    'items',
    'value',
    'orientation',
    'label',
    'name',
    'disabled',
    'invalid',
    'required',
    'readOnly',
  ],
  'laros-input': [
    'type',
    'value',
    'placeholder',
    'disabled',
    'invalid',
    'readOnly',
    'required',
    'name',
    'inputId',
    'autocomplete',
    'ariaLabel',
  ],
  'laros-input-group': ['prefix', 'suffix', 'disabled', 'invalid', 'content'],
  'laros-textarea': [
    'value',
    'rows',
    'autoGrow',
    'placeholder',
    'disabled',
    'invalid',
    'readOnly',
    'required',
    'name',
    'inputId',
    'ariaLabel',
  ],
  'laros-label': ['forId', 'required', 'label', 'content'],
  'laros-field': [
    'label',
    'description',
    'error',
    'empty',
    'emptyText',
    'required',
    'forId',
    'content',
  ],
  'laros-native-select': [
    'options',
    'value',
    'disabled',
    'invalid',
    'required',
    'label',
    'name',
    'placeholder',
    'inputId',
  ],
  'laros-number-input': [
    'value',
    'min',
    'max',
    'step',
    'disabled',
    'invalid',
    'readOnly',
    'required',
    'label',
    'name',
  ],
  'laros-slider': [
    'value',
    'min',
    'max',
    'step',
    'disabled',
    'invalid',
    'readOnly',
    'orientation',
    'label',
    'name',
    'showValue',
  ],
  'laros-input-otp': [
    'length',
    'value',
    'otp',
    'disabled',
    'invalid',
    'readOnly',
    'required',
    'mask',
    'placeholder',
    'type',
    'label',
    'name',
  ],
}

const DESIGN_TOKENS = [
  '--bg',
  '--item',
  '--rule',
  '--rule-strong',
  '--ink',
  '--muted',
  '--cta-bg',
  '--cta-ink',
  '--accent',
  '--font-body',
  '--font-mono',
] as const

type CtorWithProps = CustomElementConstructor & {
  properties?: Record<string, unknown>
}

interface FakeRegistryResult {
  registry: CustomElementRegistry
  defined: Map<string, CtorWithProps>
}

function createFakeRegistry(): FakeRegistryResult {
  const defined = new Map<string, CtorWithProps>()
  const registry = {
    get: (name: string) => defined.get(name),
    define: (name: string, ctor: CustomElementConstructor) => {
      if (defined.has(name)) {
        throw new Error(`customElements.define called twice for ${name}`)
      }
      defined.set(name, ctor as CtorWithProps)
    },
  } as unknown as CustomElementRegistry
  return { registry, defined }
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

describe('forms shard SSR-safe import & registration', () => {
  it('imports @laros/ui/primitives without window or document and registers all 16 form elements idempotently', async () => {
    const origWindow = (globalThis as { window?: unknown }).window
    const origDocument = (globalThis as { document?: unknown }).document
    delete (globalThis as { window?: unknown }).window
    delete (globalThis as { document?: unknown }).document
    try {
      const mod = (await import(PRIMITIVES_SPECIFIER)) as {
        registerLarosForms: (registry?: CustomElementRegistry) => void
        LarosPrimitiveElement: abstract new (...args: never[]) => {
          createRenderRoot?: () => unknown
        }
      }

      expect(typeof mod.registerLarosForms).toBe('function')
      const { registry, defined } = createFakeRegistry()

      mod.registerLarosForms(registry)
      mod.registerLarosForms(registry)

      expect(defined.size).toBe(16)
      for (const tag of FORM_TAGS) {
        const ctor = defined.get(tag)
        expect(ctor, `missing form element <${tag}>`).toBeDefined()
        expect(
          ctor!.prototype instanceof mod.LarosPrimitiveElement,
          `<${tag}> must inherit LarosPrimitiveElement`,
        ).toBe(true)
      }
    } finally {
      if (origWindow !== undefined) (globalThis as { window?: unknown }).window = origWindow
      if (origDocument !== undefined) (globalThis as { document?: unknown }).document = origDocument
    }
  })

  it('ignores undefined registry gracefully in non-DOM environments', async () => {
    const mod = (await import(PRIMITIVES_SPECIFIER)) as {
      registerLarosForms: (registry?: CustomElementRegistry) => void
    }
    expect(() => mod.registerLarosForms(undefined)).not.toThrow()
  })
})

describe('forms shard Light-DOM & static properties contract', () => {
  it('uses Light DOM (createRenderRoot returns this) and declares contract static properties on all 16 elements', async () => {
    const mod = (await import(PRIMITIVES_SPECIFIER)) as {
      registerLarosForms: (registry?: CustomElementRegistry) => void
      LarosPrimitiveElement: {
        prototype: { createRenderRoot: () => unknown }
      }
    }
    const { registry, defined } = createFakeRegistry()
    mod.registerLarosForms(registry)

    for (const tag of FORM_TAGS) {
      const ctor = defined.get(tag)
      expect(ctor, `missing <${tag}>`).toBeDefined()
      const proto = ctor!.prototype as { createRenderRoot: () => unknown }
      const fakeThis = {}
      expect(proto.createRenderRoot.call(fakeThis), `<${tag}> must render into Light DOM`).toBe(
        fakeThis,
      )

      const props = ctor!.properties ?? {}
      for (const propName of EXPECTED_STATIC_PROPS[tag]) {
        expect(propName in props, `<${tag}> missing static property "${propName}"`).toBe(true)
      }
    }
  })

  it('keeps zero decorator metadata on exported form element classes', async () => {
    const mod = (await import(PRIMITIVES_SPECIFIER)) as Record<string, unknown>
    expect('registerLarosForms' in mod).toBe(true)
    const { registry, defined } = createFakeRegistry()
    ;(mod.registerLarosForms as (r?: CustomElementRegistry) => void)(registry)

    for (const tag of FORM_TAGS) {
      const ctor = defined.get(tag)
      expect(ctor, `missing <${tag}>`).toBeDefined()
      expect(Object.prototype.hasOwnProperty.call(ctor!, 'properties')).toBe(true)
      expect(ctor!.toString().includes('__decorate'), `<${tag}> must be decorator-free`).toBe(false)
    }
  })
})

describe('primitives-forms.css DESIGN.md audit', () => {
  const rawCss = readFileSync(FORMS_CSS_PATH, 'utf8')
  const css = stripCssComments(rawCss)

  it('defines styles for all 16 form elements', () => {
    for (const tag of FORM_TAGS) {
      expect(css, `primitives-forms.css missing styles for ${tag}`).toContain(tag)
    }
  })

  it('enforces zero CSS gradients, box-shadow: none, and border-radius <= 4px', () => {
    expect(css).not.toMatch(/linear-gradient\s*\(/i)
    expect(css).not.toMatch(/radial-gradient\s*\(/i)

    for (const match of css.matchAll(/box-shadow\s*:\s*([^;}\n]+)/gi)) {
      const value = match[1]?.trim().toLowerCase() ?? ''
      expect(value, `forbidden box-shadow "${value}"`).toBe('none')
    }

    for (const match of css.matchAll(/(?:border-radius|--radius-[a-z-]+)\s*:\s*([^;}\n]+)/gi)) {
      const value = match[1]?.trim() ?? ''
      for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/gi)) {
        expect(Number(px[1]), `radius ${px[0]} exceeds 4px`).toBeLessThanOrEqual(4)
      }
    }
  })

  it('enforces narrow touch targets >= 44px, prefers-reduced-motion: reduce, and :focus-visible with var(--accent)', () => {
    expect(css).toMatch(/@media\s*\(\s*max-width\s*:\s*640px\s*\)/i)
    expect(css).toMatch(/(?:min-width|min-height)\s*:\s*44px/i)
    expect(css).toMatch(/prefers-reduced-motion\s*:\s*reduce/i)
    expect(css).toMatch(/:focus-visible[\s\S]*?var\(--accent\)/i)
  })

  it('uses DESIGN.md CSS custom property tokens and tabular-nums', () => {
    expect(css).toContain('tabular-nums')
    for (const token of DESIGN_TOKENS) {
      expect(css, `primitives-forms.css should reference var(${token})`).toContain(`var(${token})`)
    }
  })
})

interface ZagHandle {
  api: Record<string, unknown>
  service: { prop: (key: string) => unknown }
}

type FormInstance = Record<string, unknown> & {
  render: () => unknown
  zag?: ZagHandle
}

describe('forms shard instantiation, render & initial Zag API defaults', () => {
  it('instantiates all 16 form elements and calls render() without throwing', async () => {
    const mod = (await import(PRIMITIVES_SPECIFIER)) as {
      registerLarosForms: (registry?: CustomElementRegistry) => void
    }
    const { registry, defined } = createFakeRegistry()
    mod.registerLarosForms(registry)

    expect(defined.size).toBe(16)
    for (const tag of FORM_TAGS) {
      const Ctor = defined.get(tag)
      expect(Ctor, `missing <${tag}>`).toBeDefined()
      const el = new Ctor!() as unknown as FormInstance
      const rendered = el.render()
      expect(rendered, `<${tag}>.render() must return a template result`).toBeDefined()
    }
  })

  it('syncs constructor defaults into initial Zag API state for slider, checkbox, input-otp, and toggle-group', async () => {
    const mod = (await import(PRIMITIVES_SPECIFIER)) as {
      registerLarosForms: (registry?: CustomElementRegistry) => void
    }
    const { registry, defined } = createFakeRegistry()
    mod.registerLarosForms(registry)

    const sliderCtor = defined.get('laros-slider')
    expect(sliderCtor).toBeDefined()
    const slider = new sliderCtor!() as unknown as FormInstance
    expect(slider.value).toBe(50)
    expect(slider.zag?.api.value).toEqual([50])

    const checkboxCtor = defined.get('laros-checkbox')
    expect(checkboxCtor).toBeDefined()
    const checkbox = new checkboxCtor!() as unknown as FormInstance
    expect(checkbox.value).toBe('on')
    const getHiddenInputProps = checkbox.zag?.api.getHiddenInputProps as
      | (() => Record<string, unknown>)
      | undefined
    expect(getHiddenInputProps?.().value).toBe('on')

    const otpCtor = defined.get('laros-input-otp')
    expect(otpCtor).toBeDefined()
    const otp = new otpCtor!() as unknown as FormInstance
    expect(otp.length).toBe(6)
    expect(otp.zag?.service.prop('count')).toBe(6)
    expect(otp.zag?.service.prop('otp')).toBe(true)
    expect(Array.isArray(otp.zag?.api.value)).toBe(true)
    expect((otp.zag?.api.value as unknown[]).length).toBe(6)

    const toggleGroupCtor = defined.get('laros-toggle-group')
    expect(toggleGroupCtor).toBeDefined()
    const toggleGroup = new toggleGroupCtor!() as unknown as FormInstance
    expect(toggleGroup.orientation).toBe('horizontal')
    const getRootProps = toggleGroup.zag?.api.getRootProps as
      | (() => Record<string, unknown>)
      | undefined
    expect(toggleGroup.zag?.service.prop('orientation')).toBe('horizontal')
    expect(getRootProps?.()['data-orientation']).toBe('horizontal')
  })
})
