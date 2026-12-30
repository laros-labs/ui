/**
 * `<laros-bar>` — Unified search, ask, and explicit-confirm capture bar.
 * Single mounted textarea across floating bar, docked right thread, and collapsed orb.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { LarosPrimitiveElement } from '../base.ts'
import {
  defaultAskKeys,
  defaultShortcutHint,
  errorMessageOf,
  renderBarAnswerPanel,
  renderBarEntry,
  renderBarPreviewPanel,
  renderBarResultsPanel,
  renderBarSavedPanel,
  renderBarThreadHistory,
  type BarChoice,
  type BarRenderState,
  type LarosBarAdapter,
  type LarosBarAnswer,
  type LarosBarFiled,
  type LarosBarHistoryTurn,
  type LarosBarPosition,
  type LarosBarPositionChangeDetail,
  type LarosBarResult,
  type LarosBarSourceLink,
  type LarosBarStage,
} from './bar-render.ts'

export type {
  LarosBarAdapter,
  LarosBarAnswer,
  LarosBarFiled,
  LarosBarHistoryTurn,
  LarosBarPosition,
  LarosBarPositionChangeDetail,
  LarosBarResult,
  LarosBarSourceLink,
  LarosBarStage,
}

interface SavedBarView {
  readonly draft: string
  readonly history: readonly LarosBarHistoryTurn[]
  readonly receipt: LarosBarFiled | null
}

/** Unified search, ask, and explicit-confirm capture bar supporting float, thread, and orb positions. */
export class LarosBarElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    position: { type: String, reflect: true },
    adapter: { attribute: false },
    placeholder: { type: String },
    shortcutHint: { type: String, attribute: 'shortcut-hint' },
    stage: { attribute: false, state: true },
    draft: { attribute: false, state: true },
    choice: { type: Number, state: true },
    results: { attribute: false, state: true },
    searching: { type: Boolean, state: true },
    asking: { type: Boolean, state: true },
    saving: { type: Boolean, state: true },
    errorText: { type: String, state: true },
    answer: { attribute: false, state: true },
    receipt: { attribute: false, state: true },
    history: { attribute: false, state: true },
  }

  declare position: LarosBarPosition
  declare adapter: LarosBarAdapter | null
  declare placeholder: string
  declare shortcutHint: string
  declare stage: LarosBarStage
  declare draft: string
  declare choice: number
  declare results: readonly LarosBarResult[]
  declare searching: boolean
  declare asking: boolean
  declare saving: boolean
  declare errorText: string
  declare answer: LarosBarAnswer | null
  declare receipt: LarosBarFiled | null
  declare history: readonly LarosBarHistoryTurn[]

  private savedViews = new Map<string, SavedBarView>()
  private lastAdapterKey = ''
  private searchSeq = 0
  private askSeq = 0
  private fileSeq = 0
  private listenersAttached = false

  constructor() {
    super()
    this.position = 'float'
    this.adapter = null
    this.placeholder = 'Search, ask or file…'
    this.shortcutHint = defaultShortcutHint()
    this.stage = 'idle'
    this.draft = ''
    this.choice = 0
    this.results = []
    this.searching = false
    this.asking = false
    this.saving = false
    this.errorText = ''
    this.answer = null
    this.receipt = null
    this.history = []
  }

  override connectedCallback(): void {
    super.connectedCallback()
    if (this.dataset) this.dataset.position = this.position
    if (
      !this.listenersAttached &&
      typeof window !== 'undefined' &&
      typeof document !== 'undefined'
    ) {
      window.addEventListener('keydown', this.handleWindowKeyDown)
      document.addEventListener('pointerdown', this.handleDocumentPointerDown)
      this.listenersAttached = true
    }
  }

  override disconnectedCallback(): void {
    if (
      this.listenersAttached &&
      typeof window !== 'undefined' &&
      typeof document !== 'undefined'
    ) {
      window.removeEventListener('keydown', this.handleWindowKeyDown)
      document.removeEventListener('pointerdown', this.handleDocumentPointerDown)
      this.listenersAttached = false
    }
    this.searchSeq += 1
    this.askSeq += 1
    this.fileSeq += 1
    super.disconnectedCallback()
  }

  override willUpdate(_changed: PropertyValues): void {
    if (this.dataset) this.dataset.position = this.position
    const nextKey = this.adapter?.key ?? ''
    if (nextKey === this.lastAdapterKey) return
    if (this.lastAdapterKey) {
      this.savedViews.set(this.lastAdapterKey, {
        draft: this.draft,
        history: this.history,
        receipt: this.receipt,
      })
    }
    this.lastAdapterKey = nextKey
    const saved = nextKey ? this.savedViews.get(nextKey) : undefined
    this.draft = saved?.draft ?? ''
    this.history = saved?.history ?? []
    this.receipt = saved?.receipt ?? null
    this.stage = 'idle'
    this.answer = null
    this.errorText = ''
    this.choice = 0
    this.results = []
    this.searching = false
    this.asking = false
    this.saving = false
    this.searchSeq += 1
    this.askSeq += 1
    this.fileSeq += 1
  }

  override updated(): void {
    const textarea = this.querySelector<HTMLTextAreaElement>('.l-bar-input')
    if (textarea) {
      if (textarea.value !== this.draft) textarea.value = this.draft
      this.resizeTextarea(textarea)
    }
    if (this.position === 'thread') {
      const feed = this.querySelector<HTMLElement>('.l-bar-history')
      if (feed && (this.asking || this.history.length > 0)) {
        feed.scrollTop = feed.scrollHeight
      }
    }
  }

  /** Focuses the single mounted input, expanding from collapsed orb or idle float when needed. */
  focusInput(select = false): void {
    if (this.position === 'button') this.setPosition('float')
    if (this.position === 'float' && this.stage === 'idle') {
      this.stage = 'results'
      this.choice = 0
      void this.refreshResults(this.draft)
    }
    void this.updateComplete.then(() => {
      const textarea = this.querySelector?.<HTMLTextAreaElement>('.l-bar-input')
      if (!textarea) return
      textarea.focus()
      if (select) textarea.select()
    })
  }

  /** Wipes all saved per-context drafts, history, receipts, and in-flight requests (e.g. on sign-out). */
  clearAll(): void {
    this.savedViews.clear()
    this.searchSeq += 1
    this.askSeq += 1
    this.fileSeq += 1
    this.draft = ''
    this.history = []
    this.receipt = null
    this.answer = null
    this.results = []
    this.errorText = ''
    this.searching = false
    this.asking = false
    this.saving = false
    this.choice = 0
    this.stage = 'idle'
    if (this.lastAdapterKey) this.lastAdapterKey = this.adapter?.key ?? ''
  }

  private setPosition(next: LarosBarPosition): void {
    if (this.position === next) return
    this.position = next
    if (this.dataset) this.dataset.position = next
    this.emit<LarosBarPositionChangeDetail>('laros-bar-position-change', { position: next })
  }

  private resizeTextarea(textarea: HTMLTextAreaElement): void {
    if (!textarea.value) {
      textarea.style.height = ''
      return
    }
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 132)}px`
  }

  private readonly handleWindowKeyDown = (event: KeyboardEvent): void => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      this.focusInput(true)
    }
  }

  private readonly handleDocumentPointerDown = (event: PointerEvent): void => {
    if (this.position !== 'float' || this.stage === 'idle') return
    const target = event.target as Node | null
    if (target && this.contains(target)) return
    this.stage = 'idle'
  }

  private handleInput(event: Event): void {
    const textarea = event.currentTarget as HTMLTextAreaElement
    this.draft = textarea.value
    this.errorText = ''
    this.resizeTextarea(textarea)
    if (this.position !== 'float') return
    this.stage = 'results'
    this.choice = 0
    void this.refreshResults(this.draft)
  }

  private handleFocus(): void {
    if (this.position !== 'float' || this.stage !== 'idle') return
    this.stage = 'results'
    this.choice = 0
    void this.refreshResults(this.draft)
  }

  private async refreshResults(query: string): Promise<void> {
    const adapter = this.adapter
    if (!adapter) {
      this.results = []
      this.searching = false
      return
    }
    const seq = ++this.searchSeq
    const maybe = adapter.results(query)
    if (!(maybe instanceof Promise)) {
      this.results = maybe.slice(0, 5)
      this.searching = false
      this.clampChoice()
      return
    }
    this.searching = true
    try {
      const resolved = await maybe
      if (seq !== this.searchSeq) return
      this.results = resolved.slice(0, 5)
      this.clampChoice()
    } catch {
      if (seq !== this.searchSeq) return
      this.results = []
    } finally {
      if (seq === this.searchSeq) this.searching = false
    }
  }

  private choices(): BarChoice[] {
    const items: BarChoice[] = this.results.slice(0, 5).map((result) => ({
      kind: 'result',
      label: 'Open ↵',
      result,
    }))
    items.push({ kind: 'ask', label: 'Ask ↵' })
    if (this.draft.trim()) items.push({ kind: 'file', label: 'File ↵' })
    return items
  }

  private clampChoice(): void {
    const count = this.choices().length
    if (count === 0) this.choice = 0
    else if (this.choice >= count) this.choice = count - 1
    else if (this.choice < 0) this.choice = 0
  }

  private primaryButtonLabel(): string {
    if (this.position === 'thread') return this.asking ? 'Sending…' : 'Send ↵'
    if (this.stage === 'preview') return this.saving ? 'Saving…' : 'Save ↵'
    const list = this.choices()
    return list[this.choice]?.label ?? 'Ask ↵'
  }

  private handleTextareaKeyDown(event: KeyboardEvent): void {
    if (event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      this.handleEscape()
      return
    }
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      void this.submitAsk()
      return
    }
    if (this.position === 'float' && this.stage === 'results') {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        this.moveChoice(event.key === 'ArrowDown' ? 1 : -1)
        return
      }
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      this.runPrimaryAction()
    }
  }

  private moveChoice(delta: number): void {
    const count = this.choices().length
    if (count === 0) return
    this.choice = (this.choice + delta + count) % count
  }

  private handleEscape(): void {
    if (this.stage === 'preview') {
      this.stage = 'results'
      return
    }
    if (this.stage !== 'idle') {
      this.stage = 'idle'
      return
    }
    if (this.position === 'thread') {
      this.setPosition('float')
      return
    }
    if (this.position === 'float') {
      this.setPosition('button')
    }
  }

  private runPrimaryAction(): void {
    if (this.position === 'thread') {
      void this.submitAsk()
      return
    }
    if (this.stage === 'preview') {
      void this.confirmFile()
      return
    }
    const active = this.choices()[this.choice]
    if (!active) return
    this.runChoice(active)
  }

  private runChoice(item: BarChoice): void {
    if (item.kind === 'result' && item.result) {
      this.stage = 'idle'
      void item.result.open()
      return
    }
    if (item.kind === 'file') {
      if (!this.draft.trim()) return
      this.errorText = ''
      this.stage = 'preview'
      return
    }
    void this.submitAsk()
  }

  private async submitAsk(): Promise<void> {
    const question = this.draft.trim()
    const adapter = this.adapter
    if (!question || !adapter || this.asking) return
    const seq = ++this.askSeq
    this.asking = true
    this.errorText = ''
    this.draft = ''
    if (this.position === 'float') this.stage = 'answer'
    this.answer = { question, text: '' }
    this.history = [...this.history, { role: 'user', text: question }]
    try {
      const response = await adapter.ask(question)
      if (seq !== this.askSeq) return
      this.answer = response
      this.history = [
        ...this.history,
        {
          role: 'assistant',
          text: response.text,
          ...(response.source ? { source: response.source } : {}),
        },
      ]
    } catch (error) {
      if (seq !== this.askSeq) return
      const message = errorMessageOf(error)
      this.errorText = message
      this.answer = { question, text: message }
      this.history = [...this.history, { role: 'assistant', text: message }]
    } finally {
      if (seq === this.askSeq) this.asking = false
    }
  }

  private async confirmFile(): Promise<void> {
    const text = this.draft.trim()
    const adapter = this.adapter
    if (!text || !adapter || this.saving) return
    const seq = ++this.fileSeq
    this.saving = true
    this.errorText = ''
    try {
      const filed = await adapter.file(text)
      if (seq !== this.fileSeq) return
      this.receipt = filed
      this.draft = ''
      this.stage = 'saved'
    } catch (error) {
      if (seq !== this.fileSeq) return
      this.errorText = errorMessageOf(error)
    } finally {
      if (seq === this.fileSeq) this.saving = false
    }
  }

  private async undoReceipt(): Promise<void> {
    const receipt = this.receipt
    if (!receipt) return
    this.errorText = ''
    try {
      if (receipt.undo) await receipt.undo()
      else if (this.adapter?.undo) await this.adapter.undo(receipt.id)
      this.draft = receipt.text
      this.receipt = null
      this.stage = 'idle'
      this.focusInput(false)
    } catch (error) {
      this.errorText = errorMessageOf(error)
    }
  }

  private openThread(): void {
    this.stage = 'idle'
    this.setPosition('thread')
    this.focusInput(false)
  }

  private returnToFloat(): void {
    this.stage = 'idle'
    this.setPosition('float')
    this.focusInput(false)
  }

  private renderState(): BarRenderState {
    const scope = this.adapter?.scope ?? 'Workspace'
    return {
      scope,
      context: this.adapter?.context ?? scope,
      position: this.position,
      stage: this.stage,
      placeholder: this.placeholder,
      shortcutHint: this.shortcutHint,
      draft: this.draft,
      choice: this.choice,
      choices: this.choices(),
      results: this.results,
      searching: this.searching,
      asking: this.asking,
      saving: this.saving,
      errorText: this.errorText,
      answer: this.answer,
      receipt: this.receipt,
      history: this.history,
      askKeys: defaultAskKeys(),
      primaryLabel: this.primaryButtonLabel(),
      onChoiceHover: (index) => {
        this.choice = index
      },
      onRunChoice: (item) => this.runChoice(item),
      onConfirmFile: () => void this.confirmFile(),
      onCancelPreview: () => {
        this.stage = 'results'
        this.focusInput(false)
      },
      onUndoReceipt: () => void this.undoReceipt(),
      onOpenThread: () => this.openThread(),
      onCollapse: () => this.setPosition('button'),
      onFocus: () => this.handleFocus(),
      onInput: (event: Event) => this.handleInput(event),
      onKeyDown: (event: KeyboardEvent) => this.handleTextareaKeyDown(event),
      onPrimaryAction: () => this.runPrimaryAction(),
    }
  }

  private renderFloatPanel(state: BarRenderState): TemplateResult | typeof nothing {
    if (this.position !== 'float' || this.stage === 'idle') return nothing
    if (this.stage === 'results') return renderBarResultsPanel(state)
    if (this.stage === 'preview') return renderBarPreviewPanel(state)
    if (this.stage === 'saved') return renderBarSavedPanel(state)
    return renderBarAnswerPanel(state)
  }

  override render(): TemplateResult {
    const state = this.renderState()
    return html`
      <div class="l-bar-shell">
        ${
          this.position === 'thread'
            ? html`
                <div class="l-bar-head">
                  <laros-icon name="sparkle" size="18" class="l-bar-spark"></laros-icon>
                  <strong>Laros</strong>
                  <span class="l-bar-ctx">/ ${state.context}</span>
                  <button
                    type="button"
                    class="l-bar-icon-btn l-bar-head-action"
                    aria-label="Return to floating bar"
                    @click=${() => this.returnToFloat()}
                  >
                    <laros-icon name="arrows-in" size="17"></laros-icon>
                  </button>
                </div>
                ${renderBarThreadHistory(state)}
              `
            : this.renderFloatPanel(state)
        }
        ${renderBarEntry(state)}
      </div>
      <button
        type="button"
        class="l-bar-orb"
        aria-label="Open Laros bar"
        @click=${() => this.focusInput(false)}
      >
        <laros-icon name="sparkle" size="20"></laros-icon>
      </button>
    `
  }
}
