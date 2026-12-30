/**
 * Shared types, platform helpers, and pure panel/thread renderers for `<laros-bar>`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { cx } from '../base.ts'

export type LarosBarPosition = 'float' | 'thread' | 'button'

export type LarosBarStage = 'idle' | 'results' | 'preview' | 'saved' | 'answer'

export interface LarosBarResult {
  readonly id: string
  readonly title: string
  readonly where: string
  readonly icon?: string
  readonly open: () => void | Promise<void>
}

export interface LarosBarSourceLink {
  readonly label: string
  readonly open: () => void | Promise<void>
}

export interface LarosBarAnswer {
  readonly question: string
  readonly text: string
  readonly source?: LarosBarSourceLink
}

export interface LarosBarFiled {
  readonly id: string
  readonly text: string
  readonly scope?: string
  readonly undo?: () => void | Promise<void>
}

export interface LarosBarHistoryTurn {
  readonly role: 'user' | 'assistant'
  readonly text: string
  readonly source?: LarosBarSourceLink
}

export interface LarosBarAdapter {
  readonly key: string
  readonly context: string
  readonly scope: string
  readonly results: (
    query: string,
  ) => readonly LarosBarResult[] | Promise<readonly LarosBarResult[]>
  readonly ask: (question: string) => Promise<LarosBarAnswer>
  readonly file: (text: string) => Promise<LarosBarFiled>
  readonly undo?: (id: string) => void | Promise<void>
}

export interface LarosBarPositionChangeDetail {
  readonly position: LarosBarPosition
}

type BarChoiceKind = 'result' | 'ask' | 'file'

export interface BarChoice {
  readonly kind: BarChoiceKind
  readonly label: string
  readonly result?: LarosBarResult
}

export interface BarRenderState {
  readonly scope: string
  readonly context: string
  readonly position: LarosBarPosition
  readonly stage: LarosBarStage
  readonly placeholder: string
  readonly shortcutHint: string
  readonly draft: string
  readonly choice: number
  readonly choices: readonly BarChoice[]
  readonly results: readonly LarosBarResult[]
  readonly searching: boolean
  readonly asking: boolean
  readonly saving: boolean
  readonly errorText: string
  readonly answer: LarosBarAnswer | null
  readonly receipt: LarosBarFiled | null
  readonly history: readonly LarosBarHistoryTurn[]
  readonly askKeys: readonly string[]
  readonly primaryLabel: string
  readonly onChoiceHover: (index: number) => void
  readonly onRunChoice: (item: BarChoice) => void
  readonly onConfirmFile: () => void
  readonly onCancelPreview: () => void
  readonly onUndoReceipt: () => void
  readonly onOpenThread: () => void
  readonly onCollapse: () => void
  readonly onFocus: () => void
  readonly onInput: (event: Event) => void
  readonly onKeyDown: (event: KeyboardEvent) => void
  readonly onPrimaryAction: () => void
}

function isMacPlatform(): boolean {
  const nav = globalThis.navigator
  if (!nav) return false
  return /Mac|iPhone|iPad|iPod/i.test(`${nav.platform ?? ''} ${nav.userAgent ?? ''}`)
}

export function defaultShortcutHint(): string {
  return isMacPlatform() ? '⌘ K' : 'Ctrl K'
}

export function defaultAskKeys(): readonly string[] {
  return isMacPlatform() ? ['⌘', '↵'] : ['Ctrl', '↵']
}

export function errorMessageOf(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message
  return 'Request failed. Try again.'
}

/** Renders the floating search/ask/file listbox panel. */
export function renderBarResultsPanel(state: BarRenderState): TemplateResult {
  const askIndex = state.results.length
  const fileIndex = askIndex + 1
  return html`
    <div class="l-bar-panel" role="listbox" aria-label="Search, ask or file options">
      <div class="l-bar-caption">
        <span>In ${state.scope}</span>
        ${state.searching ? html`<span class="l-bar-status">Searching…</span>` : nothing}
      </div>
      ${state.results.map(
        (item, index) => html`
          <button
            type="button"
            role="option"
            aria-selected=${state.choice === index}
            class=${cx('l-bar-choice', state.choice === index && 'l-bar-choice--active')}
            @mouseenter=${() => state.onChoiceHover(index)}
            @click=${() => state.onRunChoice(state.choices[index]!)}
          >
            <laros-icon
              name=${item.icon ?? 'file-text'}
              size="16"
              class="l-bar-choice-icon"
            ></laros-icon>
            <span class="l-bar-choice-title">${item.title}</span>
            <span class="l-bar-choice-where">${item.where}</span>
          </button>
        `,
      )}
      ${state.results.length > 0 ? html`<div class="l-bar-divider" role="separator"></div>` : nothing}
      <button
        type="button"
        role="option"
        aria-selected=${state.choice === askIndex}
        class=${cx('l-bar-choice', state.choice === askIndex && 'l-bar-choice--active')}
        @mouseenter=${() => state.onChoiceHover(askIndex)}
        @click=${() => state.onRunChoice(state.choices[askIndex]!)}
      >
        <laros-icon name="sparkle" size="16" class="l-bar-spark"></laros-icon>
        <span class="l-bar-choice-title">Ask Laros about ${state.context}</span>
        <laros-kbd variant="ghost" .keys=${state.askKeys}></laros-kbd>
      </button>
      ${
        state.draft.trim()
          ? html`
              <button
                type="button"
                role="option"
                aria-selected=${state.choice === fileIndex}
                class=${cx('l-bar-choice', state.choice === fileIndex && 'l-bar-choice--active')}
                @mouseenter=${() => state.onChoiceHover(fileIndex)}
                @click=${() => state.onRunChoice(state.choices[fileIndex]!)}
              >
                <laros-icon name="plus-circle" size="16" class="l-bar-choice-icon"></laros-icon>
                <span class="l-bar-choice-title">File in ${state.scope}</span>
                <span class="l-bar-choice-where">Preview</span>
              </button>
            `
          : nothing
      }
    </div>
  `
}

/** Renders the explicit-confirmation capture preview panel. */
export function renderBarPreviewPanel(state: BarRenderState): TemplateResult {
  return html`
    <div class="l-bar-panel l-bar-card">
      <div class="l-bar-kicker">File in ${state.scope}</div>
      <div class="l-bar-preview-text">${state.draft}</div>
      ${state.errorText ? html`<div class="l-bar-error">${state.errorText}</div>` : nothing}
      <div class="l-bar-actions">
        <laros-button
          variant="accent"
          size="sm"
          ?disabled=${state.saving}
          @click=${() => state.onConfirmFile()}
        >
          ${state.saving ? 'Saving…' : 'Save entry'}
        </laros-button>
        <laros-button
          variant="ghost"
          size="sm"
          ?disabled=${state.saving}
          @click=${() => state.onCancelPreview()}
        >
          Cancel
        </laros-button>
      </div>
    </div>
  `
}

/** Renders the saved confirmation receipt row with 1-click Undo. */
export function renderBarSavedPanel(state: BarRenderState): TemplateResult {
  const scope = state.receipt?.scope ?? state.scope
  return html`
    <div class="l-bar-panel l-bar-saved">
      <laros-icon name="check-circle" size="17" class="l-bar-spark"></laros-icon>
      <span class="l-bar-saved-label">Filed in ${scope}</span>
      ${state.errorText ? html`<span class="l-bar-error">${state.errorText}</span>` : nothing}
      <laros-button variant="ghost" size="sm" @click=${() => state.onUndoReceipt()}>
        Undo
      </laros-button>
    </div>
  `
}

/** Renders the floating answer card with optional source link and sidebar escalation. */
export function renderBarAnswerPanel(state: BarRenderState): TemplateResult {
  const ans = state.answer
  return html`
    <div class="l-bar-panel l-bar-card">
      ${ans?.question ? html`<div class="l-bar-question">${ans.question}</div>` : nothing}
      <div class="l-bar-answer-text">
        ${state.asking ? 'Thinking…' : state.errorText || ans?.text || ''}
      </div>
      <div class="l-bar-answer-foot">
        ${
          ans?.source
            ? html`
                <button type="button" class="l-bar-source" @click=${() => void ans.source?.open()}>
                  <laros-icon name="file-text" size="14"></laros-icon>
                  <span>${ans.source.label}</span>
                </button>
              `
            : nothing
        }
        <button type="button" class="l-bar-continue" @click=${() => state.onOpenThread()}>
          Continue in sidebar ↗
        </button>
      </div>
    </div>
  `
}

/** Renders the single mounted entry bar preserved across float and thread positions. */
export function renderBarEntry(state: BarRenderState): TemplateResult {
  const showPrimary = state.draft.trim().length > 0 || state.stage === 'preview'
  return html`
    <div class="l-bar-one">
      <div class="l-bar-entry">
        <laros-icon name="sparkle" size="17" class="l-bar-spark"></laros-icon>
        <textarea
          class="l-bar-input"
          rows="1"
          aria-label="Search, ask or file"
          placeholder=${state.placeholder}
          .value=${state.draft}
          @focus=${state.onFocus}
          @input=${state.onInput}
          @keydown=${state.onKeyDown}
        ></textarea>
        <div class="l-bar-entry-tools">
          ${
            showPrimary
              ? html`
                  <button
                    type="button"
                    class="l-bar-primary"
                    ?disabled=${state.asking || state.saving}
                    @click=${state.onPrimaryAction}
                  >
                    ${state.primaryLabel}
                  </button>
                `
              : state.position === 'float'
                ? html`
                    <span class="l-bar-hint">${state.context}</span>
                    <span class="l-bar-kbd">${state.shortcutHint}</span>
                    <button
                      type="button"
                      class="l-bar-icon-btn"
                      aria-label="Open conversation"
                      @click=${state.onOpenThread}
                    >
                      <laros-icon name="sidebar" size="17"></laros-icon>
                    </button>
                    <button
                      type="button"
                      class="l-bar-icon-btn"
                      aria-label="Collapse"
                      @click=${state.onCollapse}
                    >
                      <laros-icon name="minus" size="17"></laros-icon>
                    </button>
                  `
                : nothing
          }
        </div>
      </div>
    </div>
  `
}

/** Renders the scrollable conversation history in the docked thread sidebar. */
export function renderBarThreadHistory(state: BarRenderState): TemplateResult {
  return html`
    <div class="l-bar-history" aria-live="polite">
      ${
        state.history.length === 0 && !state.asking
          ? html`
              <div class="l-bar-empty">
                Ask Laros about ${state.context}, or return to the floating bar to search and file.
              </div>
            `
          : state.history.map(
              (turn) => html`
                <div class=${cx('l-bar-turn', `l-bar-turn--${turn.role}`)}>
                  <div class="l-bar-turn-text">${turn.text}</div>
                  ${
                    turn.source
                      ? html`
                          <button
                            type="button"
                            class="l-bar-source"
                            @click=${() => void turn.source?.open()}
                          >
                            <laros-icon name="file-text" size="14"></laros-icon>
                            <span>${turn.source.label}</span>
                          </button>
                        `
                      : nothing
                  }
                </div>
              `,
            )
      }
      ${state.asking ? html`<div class="l-bar-thinking">Thinking…</div>` : nothing}
    </div>
  `
}
