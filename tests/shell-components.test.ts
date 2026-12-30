import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  LarosBarElement,
  LarosShellviewElement,
  LarosVaultElement,
  type LarosBarAdapter,
  type LarosVaultGroup,
} from '@laros/ui/primitives'

const SWITCHER_SRC_PATH = join(import.meta.dirname, '../src/primitives/display/vault.ts')
const SHELLVIEW_SRC_PATH = join(import.meta.dirname, '../src/primitives/display/shellview.ts')
const BAR_SRC_PATH = join(import.meta.dirname, '../src/primitives/display/bar.ts')
const SHELL_CSS_PATH = join(import.meta.dirname, '../src/styles/primitives-shell.css')

function flattenTemplate(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(flattenTemplate).join('')
  if (typeof node === 'object') {
    const rec = node as { strings?: readonly string[]; values?: readonly unknown[] }
    if (Array.isArray(rec.strings) && Array.isArray(rec.values)) {
      let out = ''
      for (let i = 0; i < rec.strings.length; i++) {
        out += rec.strings[i] ?? ''
        if (i < rec.values.length) out += flattenTemplate(rec.values[i])
      }
      return out
    }
  }
  return ''
}

function collectTemplateFunctions(node: unknown): Array<(...args: unknown[]) => unknown> {
  const fns: Array<(...args: unknown[]) => unknown> = []
  if (!node || typeof node !== 'object') return fns
  if (Array.isArray(node)) {
    for (const item of node) fns.push(...collectTemplateFunctions(item))
    return fns
  }
  const rec = node as { values?: readonly unknown[] }
  if (Array.isArray(rec.values)) {
    for (const val of rec.values) {
      if (typeof val === 'function') fns.push(val as (...args: unknown[]) => unknown)
      else fns.push(...collectTemplateFunctions(val))
    }
  }
  return fns
}

function captureEvents(el: EventTarget, names: readonly string[]) {
  const events: Array<{ type: string; detail: unknown }> = []
  for (const name of names) {
    el.addEventListener(name, (ev) => {
      events.push({ type: ev.type, detail: (ev as CustomEvent).detail })
    })
  }
  return events
}

const SAMPLE_GROUPS: LarosVaultGroup[] = [
  {
    id: 'relay',
    name: 'Relay',
    badge: 'R',
    color: 'var(--color-work-fill)',
    children: [
      { id: 'eng', name: 'Engineering', icons: ['code', 'git-pull-request'] },
      { id: 'prod', name: 'Product' },
    ],
  },
  {
    id: 'notes',
    name: 'Field Notes',
    children: [],
  },
]

function createMockBarAdapter(calls: {
  ask: string[]
  file: string[]
  undo: string[]
}): LarosBarAdapter {
  return {
    key: 'work:eng:code',
    context: 'relay #418',
    scope: 'Engineering',
    results: (query: string) =>
      query.toLowerCase().includes('queue')
        ? [
            {
              id: 'r1',
              title: 'Retry queue backoff caps at 30 s',
              where: 'PR #418',
              icon: 'git-pull-request',
              open: () => {},
            },
          ]
        : [],
    ask: async (question: string) => {
      calls.ask.push(question)
      return {
        question,
        text: 'Backoff caps at 30 seconds.',
        source: { label: 'Offline sync', open: () => {} },
      }
    },
    file: async (text: string) => {
      calls.file.push(text)
      return {
        id: 'chg-1',
        text,
        scope: 'Engineering',
        undo: async () => {
          calls.undo.push('chg-1')
        },
      }
    },
  }
}

describe('LarosVaultElement, LarosShellviewElement, and LarosBarElement', () => {
  it('uses decorator-free static properties and Light DOM', () => {
    for (const path of [SWITCHER_SRC_PATH, SHELLVIEW_SRC_PATH, BAR_SRC_PATH]) {
      const src = readFileSync(path, 'utf8')
      expect(src).not.toMatch(/@property\b/)
      expect(src).not.toContain('__decorate')
    }
    expect(LarosVaultElement.properties).toBeDefined()
    expect(LarosShellviewElement.properties).toBeDefined()
    expect(LarosBarElement.properties).toBeDefined()

    const vault = new LarosVaultElement()
    const shell = new LarosShellviewElement()
    const bar = new LarosBarElement()
    expect(vault.createRenderRoot()).toBe(vault)
    expect(shell.createRenderRoot()).toBe(shell)
    expect(bar.createRenderRoot()).toBe(bar)
  })

  it('renders <laros-vault> trigger state, grouped menu, disclosure, and flat mode', () => {
    const vault = new LarosVaultElement()
    vault.groups = SAMPLE_GROUPS

    const closedHtml = flattenTemplate(vault.render())
    expect(closedHtml).toContain('aria-expanded=false')
    expect(closedHtml).toContain('aria-label="Switch vault"')
    expect(closedHtml).toContain('squares-four')
    expect(closedHtml).toContain('All Vaults')
    expect(closedHtml).not.toContain('l-vault-menu')

    vault.selectedVaultId = 'relay'
    vault.selectedChildId = 'eng'
    vault.open = true
    const groupedHtml = flattenTemplate(vault.render())
    expect(groupedHtml).toContain('aria-expanded=true')
    expect(groupedHtml).toContain('l-vault-menu')
    expect(groupedHtml).toContain('aria-label=Toggle Relay')
    expect(groupedHtml).toContain('l-vault-badge')
    expect(groupedHtml).toContain('Engineering')
    expect(groupedHtml).toContain('git-pull-request')
    expect(groupedHtml).toContain('Field Notes')
    expect(groupedHtml).not.toContain('l-vault-child--flat')

    const fns = collectTemplateFunctions(vault.render())
    fns[2]?.()
    expect(flattenTemplate(vault.render())).not.toContain('l-vault-child')
    collectTemplateFunctions(vault.render())[2]?.()
    expect(flattenTemplate(vault.render())).toContain('l-vault-child')

    vault.flat = true
    const flatHtml = flattenTemplate(vault.render())
    expect(flatHtml).toContain('l-vault-child--flat')
    expect(flatHtml).not.toContain('l-vault-parent')
    expect(flatHtml).not.toContain('aria-label=Toggle Relay')
  })

  it('emits laros-vault-open-change and laros-vault-select from <laros-vault>', () => {
    const vault = new LarosVaultElement()
    vault.groups = SAMPLE_GROUPS
    const events = captureEvents(vault, ['laros-vault-open-change', 'laros-vault-select'])

    collectTemplateFunctions(vault.render())[0]?.()
    expect(vault.open).toBe(true)
    expect(events).toEqual([{ type: 'laros-vault-open-change', detail: { open: true } }])

    events.length = 0
    collectTemplateFunctions(vault.render())[4]?.()
    expect(vault.selectedVaultId).toBe('relay')
    expect(vault.selectedChildId).toBe('eng')
    expect(vault.open).toBe(false)
    expect(events).toEqual([
      { type: 'laros-vault-select', detail: { vaultId: 'relay', childId: 'eng' } },
      { type: 'laros-vault-open-change', detail: { open: false } },
    ])
  })

  it('renders <laros-shellview> slots, density, bar docking, and emits brand click', () => {
    const shell = new LarosShellviewElement()
    shell.brandLabel = 'Laros'
    shell.accountLabel = 'WORK'
    shell.stampProduct = 'core'
    shell.density = 'comfortable'
    shell.navContent = 'NAV_SLOT'
    shell.toolsContent = 'TOOLS_SLOT'
    shell.sidebarContent = 'SIDEBAR_SLOT'
    shell.sidebarFooter = 'FOOTER_SLOT'
    shell.mainContent = 'MAIN_SLOT'
    shell.barContent = 'BAR_SLOT'
    shell.overlaysContent = 'OVERLAY_SLOT'

    const floatHtml = flattenTemplate(shell.render())
    expect(floatHtml).toContain('l-shellview')
    expect(floatHtml).not.toContain('l-shellview--bar-docked')
    expect(floatHtml).toContain('l-shellview-roomy')
    expect(floatHtml).toContain('NAV_SLOT')
    expect(floatHtml).toContain('TOOLS_SLOT')
    expect(floatHtml).toContain('SIDEBAR_SLOT')
    expect(floatHtml).toContain('FOOTER_SLOT')
    expect(floatHtml).toContain('MAIN_SLOT')
    expect(floatHtml).toContain('BAR_SLOT')
    expect(floatHtml).toContain('OVERLAY_SLOT')

    const events = captureEvents(shell, ['laros-brand-click'])
    collectTemplateFunctions(shell.render())[0]?.()
    expect(events).toEqual([{ type: 'laros-brand-click', detail: {} }])

    shell.density = 'compact'
    shell.barDocked = true
    const dockedHtml = flattenTemplate(shell.render())
    expect(dockedHtml).toContain('l-shellview--bar-docked')
    expect(dockedHtml).not.toContain('l-shellview-roomy')
  })

  it('renders <laros-bar> positions, keeps typing free of inference, requires preview before saving, and clears state', async () => {
    const calls = { ask: [] as string[], file: [] as string[], undo: [] as string[] }
    const bar = new LarosBarElement()
    bar.adapter = createMockBarAdapter(calls)
    const events = captureEvents(bar, ['laros-bar-position-change'])

    const idleHtml = flattenTemplate(bar.render())
    expect(idleHtml).toContain('Search, ask or file…')
    expect(idleHtml).toContain('l-bar-orb')
    expect(idleHtml).not.toContain('l-bar-panel')

    // Typing opens results without calling ask() or file()
    const inputFn = collectTemplateFunctions(bar.render())[1]
    inputFn?.({ currentTarget: { value: 'queue', style: { height: '' }, scrollHeight: 24 } })
    expect(bar.stage).toBe('results')
    expect(calls.ask).toEqual([])
    expect(calls.file).toEqual([])
    const resultsHtml = flattenTemplate(bar.render())
    expect(resultsHtml).toContain('Retry queue backoff caps at 30 s')
    expect(resultsHtml).toContain('Ask Laros about relay #418')
    expect(resultsHtml).toContain('File in Engineering')

    // Selecting File opens preview without calling file() yet
    bar.choice = 2
    const keyFn = collectTemplateFunctions(bar.render()).find((fn) =>
      fn.toString().includes('handleTextareaKeyDown'),
    )
    keyFn?.({
      isComposing: false,
      key: 'Enter',
      shiftKey: false,
      metaKey: false,
      ctrlKey: false,
      preventDefault: () => {},
      stopPropagation: () => {},
    })
    expect(bar.stage).toBe('preview')
    expect(calls.file).toEqual([])
    expect(flattenTemplate(bar.render())).toContain('Save entry')

    // Confirming preview calls file() and transitions to saved
    const saveFn = collectTemplateFunctions(bar.render()).find((fn) =>
      fn.toString().includes('onConfirmFile'),
    )
    saveFn?.()
    await Promise.resolve()
    await Promise.resolve()
    expect(calls.file).toEqual(['queue'])
    expect(bar.stage).toBe('saved')
    expect(flattenTemplate(bar.render())).toContain('Filed in Engineering')

    // Undo restores draft and clears receipt
    const undoFn = collectTemplateFunctions(bar.render()).find((fn) =>
      fn.toString().includes('onUndoReceipt'),
    )
    undoFn?.()
    await Promise.resolve()
    await Promise.resolve()
    expect(calls.undo).toEqual(['chg-1'])
    expect(bar.receipt).toBeNull()
    expect(bar.draft).toBe('queue')

    // Asking switches to answer panel and docks to thread cleanly
    const askKeyFn = collectTemplateFunctions(bar.render()).find((fn) =>
      fn.toString().includes('handleTextareaKeyDown'),
    )
    askKeyFn?.({
      isComposing: false,
      key: 'Enter',
      shiftKey: false,
      metaKey: false,
      ctrlKey: true,
      preventDefault: () => {},
      stopPropagation: () => {},
    })
    await Promise.resolve()
    await Promise.resolve()
    expect(calls.ask).toEqual(['queue'])
    expect(bar.stage).toBe('answer')
    expect(flattenTemplate(bar.render())).toContain('Backoff caps at 30 seconds.')

    const continueFn = collectTemplateFunctions(bar.render()).find((fn) =>
      fn.toString().includes('onOpenThread'),
    )
    continueFn?.()
    expect(bar.position).toBe('thread')
    expect(events).toEqual([{ type: 'laros-bar-position-change', detail: { position: 'thread' } }])
    expect(flattenTemplate(bar.render())).toContain('l-bar-head')
    expect(flattenTemplate(bar.render())).toContain('Backoff caps at 30 seconds.')

    // clearAll() wipes history, draft, and receipt (for sign-out safety)
    bar.clearAll()
    expect(bar.history).toEqual([])
    expect(bar.draft).toBe('')
    expect(bar.receipt).toBeNull()
    expect(bar.stage).toBe('idle')
  })

  it('uses only @laros/ui tokens in primitives-shell.css', () => {
    const css = readFileSync(SHELL_CSS_PATH, 'utf8')
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(stripped).not.toMatch(/box-shadow/i)
    expect(stripped).not.toMatch(/gradient\s*\(/i)
    expect(stripped).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  })
})
