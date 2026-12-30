/**
 * AI/agent conversation, list item, marker, message scroller, and trace primitives.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'

type LarosItemVariant = 'card' | 'nav'
type LarosItemDensity = 'compact' | 'comfortable'
type LarosItemIconTone = 'default' | 'muted' | 'success' | 'warning' | 'error' | 'accent'
type LarosMessageScrollerVariant = 'default' | 'bare'
export type LarosMarkerVariant = 'default' | 'accent' | 'muted' | 'success' | 'warning'
export type LarosMessageRole = 'user' | 'assistant' | 'system' | 'tool'
export type LarosMessageStatus = 'pending' | 'streaming' | 'done' | 'error'
export type LarosBubbleVariant = 'sent' | 'received' | 'system'
type LarosTimestampPosition = 'inside' | 'outside' | 'hidden'
export type LarosTraceStatus = 'pending' | 'running' | 'done' | 'error'

export interface LarosMessageItem {
  role: LarosMessageRole
  author?: string
  timestamp?: string
  text: string
  status?: LarosMessageStatus
}

export interface LarosTraceStep {
  id: string
  title: string
  detail?: string
  status: LarosTraceStatus
  durationMs?: number
}

const TRACE_ICON: Readonly<Record<LarosTraceStatus, string>> = {
  pending: 'dots-three',
  running: 'arrow-counter-clockwise',
  done: 'check-circle',
  error: 'warning-circle',
}

/** Dense list row item with optional icon, title, description, metadata, and link mode. */
export class LarosItemElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    title: { type: String },
    description: { type: String },
    meta: { type: String },
    icon: { type: String },
    href: { type: String },
    interactive: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
    active: { type: Boolean, reflect: true },
    density: { type: String, reflect: true },
    iconTone: { type: String, attribute: 'icon-tone' },
    kicker: { type: String },
    metaContent: { attribute: false },
  }

  declare title: string
  declare description: string
  declare meta: string
  declare icon: string
  declare href: string
  declare interactive: boolean
  declare variant: LarosItemVariant
  declare active: boolean
  declare density: LarosItemDensity
  declare iconTone: LarosItemIconTone
  declare kicker: string
  declare metaContent: unknown

  constructor() {
    super()
    this.title = ''
    this.description = ''
    this.meta = ''
    this.icon = ''
    this.href = ''
    this.interactive = false
    this.variant = 'card'
    this.active = false
    this.density = 'compact'
    this.iconTone = 'default'
    this.kicker = ''
    this.metaContent = undefined
  }

  private renderKickerRow(trailingMeta: unknown): TemplateResult | typeof nothing {
    if (!this.kicker) return nothing
    return html`<span class="l-item-kicker-row">
      <span class="l-item-kicker">${this.kicker}</span>
      ${
        trailingMeta !== null
          ? html`<span class="l-item-meta tabular-nums">${trailingMeta}</span>`
          : nothing
      }
    </span>`
  }

  private renderInner(trailingMeta: unknown): TemplateResult {
    const tone = this.iconTone || 'default'
    return html`
      ${
        this.icon
          ? html`<span class=${cx('l-item-icon', `l-item-icon--${tone}`)} aria-hidden="true">
              <laros-icon name=${this.icon} size="16"></laros-icon>
            </span>`
          : nothing
      }
      <span class="l-item-body">
        ${this.renderKickerRow(trailingMeta)}
        <span class="l-item-title">${this.title}</span>
        ${this.description ? html`<span class="l-item-desc">${this.description}</span>` : nothing}
      </span>
      ${
        !this.kicker && trailingMeta !== null
          ? html`<span class="l-item-meta tabular-nums">${trailingMeta}</span>`
          : nothing
      }
    `
  }

  override render(): TemplateResult {
    const trailingMeta =
      this.metaContent !== undefined ? this.metaContent : this.meta ? this.meta : null
    const inner = this.renderInner(trailingMeta)
    const cls = cx(
      'l-item',
      this.variant === 'nav' && 'l-item--nav',
      this.density === 'comfortable' && 'l-item--comfortable',
      this.active && 'l-item--active',
      (this.interactive || Boolean(this.href)) && 'l-item--interactive',
    )
    if (this.href) {
      return html`<a
        class=${cls}
        href=${this.href}
        aria-current=${this.active ? 'true' : nothing}
        data-slot="item"
        >${inner}</a
      >`
    }
    if (this.interactive) {
      return html`<button
        type="button"
        class=${cls}
        aria-current=${this.active ? 'true' : nothing}
        data-slot="item"
      >
        ${inner}
      </button>`
    }
    return html`<div class=${cls} data-slot="item">${inner}</div>`
  }
}

/** Compact step/index marker chip with semantic variant dot or numeral. */
export class LarosMarkerElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    variant: { type: String, reflect: true },
    label: { type: String },
    index: { type: String },
  }

  declare variant: LarosMarkerVariant
  declare label: string
  declare index: string

  constructor() {
    super()
    this.variant = 'default'
    this.label = ''
    this.index = ''
  }

  override render(): TemplateResult {
    return html`
      <span
        class=${cx('l-marker', `l-marker--${this.variant}`)}
        data-slot="marker"
        data-variant=${this.variant}
      >
        ${
          this.index
            ? html`<span class="l-marker-index tabular-nums">${this.index}</span>`
            : html`<span class="l-marker-dot" aria-hidden="true"></span>`
        }
        ${this.label ? html`<span class="l-marker-label">${this.label}</span>` : nothing}
      </span>
    `
  }
}

/** Structured conversation message block with role, author, timestamp, text, and status. */
export class LarosMessageElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    role: { type: String },
    author: { type: String },
    timestamp: { type: String },
    text: { type: String },
    status: { type: String, reflect: true },
  }

  declare role: LarosMessageRole
  declare author: string
  declare timestamp: string
  declare text: string
  declare status: LarosMessageStatus | ''

  constructor() {
    super()
    this.role = 'assistant'
    this.author = ''
    this.timestamp = ''
    this.text = ''
    this.status = ''
  }

  override render(): TemplateResult {
    const hasHeader = Boolean(this.author || this.timestamp || this.status)
    return html`
      <article
        class=${cx('l-message', `l-message--${this.role}`)}
        data-slot="message"
        data-role=${this.role}
        data-status=${this.status || nothing}
      >
        ${
          hasHeader
            ? html`
                <header class="l-message-header">
                  <span class="l-message-author">${this.author || this.role}</span>
                  ${
                    this.timestamp
                      ? html`<time class="l-message-time tabular-nums">${this.timestamp}</time>`
                      : nothing
                  }
                  ${
                    this.status
                      ? html`<span class="l-message-status">${this.status}</span>`
                      : nothing
                  }
                </header>
              `
            : nothing
        }
        <p class="l-message-text">${this.text}</p>
      </article>
    `
  }
}

/** Compact chat bubble for sent, received, or system utterances. */
export class LarosBubbleElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    variant: { type: String, reflect: true },
    text: { type: String },
    meta: { type: String },
    timestampPosition: { type: String, attribute: 'timestamp-position', reflect: true },
  }

  declare variant: LarosBubbleVariant
  declare text: string
  declare meta: string
  declare timestampPosition: LarosTimestampPosition

  constructor() {
    super()
    this.variant = 'received'
    this.text = ''
    this.meta = ''
    this.timestampPosition = 'outside'
  }

  override render(): TemplateResult {
    const pos = this.timestampPosition || 'outside'
    const showMeta = Boolean(this.meta) && pos !== 'hidden'
    return html`
      <div
        class=${cx('l-bubble-wrap', `l-bubble-wrap--${this.variant}`, `l-bubble-ts--${pos}`)}
        data-slot="bubble"
        data-variant=${this.variant}
        data-timestamp-position=${pos}
      >
        <div class=${cx('l-bubble', `l-bubble--${this.variant}`)}>
          <p class="l-bubble-text">${this.text}</p>
          ${
            showMeta && pos === 'inside'
              ? html`<span class="l-bubble-meta tabular-nums">${this.meta}</span>`
              : nothing
          }
        </div>
        ${
          showMeta && pos === 'outside'
            ? html`<span class="l-bubble-meta l-bubble-meta--outside tabular-nums"
                >${this.meta}</span
              >`
            : nothing
        }
      </div>
    `
  }
}

/** Scrollable message feed with empty state and optional auto-scroll to newest entry. */
export class LarosMessageScrollerElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    messages: { attribute: false },
    autoScroll: { type: Boolean, attribute: 'auto-scroll', reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    variant: { type: String, reflect: true },
  }

  declare messages: LarosMessageItem[]
  declare autoScroll: boolean
  declare emptyText: string
  declare variant: LarosMessageScrollerVariant

  constructor() {
    super()
    this.messages = []
    this.autoScroll = true
    this.emptyText = 'No messages yet.'
    this.variant = 'default'
  }

  protected override updated(changed: PropertyValues): void {
    if (this.autoScroll && changed.has('messages')) {
      const scroller = this.querySelector<HTMLElement>('.l-message-scroller')
      if (scroller) scroller.scrollTop = scroller.scrollHeight
    }
  }

  override render(): TemplateResult {
    const list = Array.isArray(this.messages) ? this.messages : []
    return html`
      <div
        class=${cx('l-message-scroller', this.variant === 'bare' && 'l-message-scroller--bare')}
        data-slot="message-scroller"
        role="log"
        aria-live="polite"
      >
        ${
          list.length === 0
            ? this.emptyText === ''
              ? nothing
              : html`<p class="l-message-empty">${this.emptyText}</p>`
            : list.map(
                (msg) => html`
                  <laros-message
                    .role=${msg.role}
                    .author=${msg.author ?? ''}
                    .timestamp=${msg.timestamp ?? ''}
                    .text=${msg.text}
                    .status=${msg.status ?? ''}
                  ></laros-message>
                `,
              )
        }
      </div>
    `
  }
}

/** Collapsible execution trace displaying ordered agent/tool steps and durations. */
export class LarosTraceElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    steps: { attribute: false },
    open: { type: Boolean, reflect: true },
    summary: { type: String },
  }

  declare steps: LarosTraceStep[]
  declare open: boolean
  declare summary: string

  constructor() {
    super()
    this.steps = []
    this.open = false
    this.summary = 'Trace'
  }

  private handleToggle(): void {
    this.open = !this.open
  }

  override render(): TemplateResult {
    const list = Array.isArray(this.steps) ? this.steps : []
    return html`
      <section class="l-trace" data-slot="trace" data-open=${this.open ? 'true' : 'false'}>
        <button
          type="button"
          class="l-trace-summary"
          aria-expanded=${this.open ? 'true' : 'false'}
          @click=${() => this.handleToggle()}
        >
          <laros-icon
            class="l-trace-chevron"
            name=${this.open ? 'caret-down' : 'caret-right'}
            size="14"
          ></laros-icon>
          <span class="l-trace-title">${this.summary || 'Trace'}</span>
          <span class="l-trace-count tabular-nums">${list.length}</span>
        </button>
        ${
          this.open
            ? html`
                <ol class="l-trace-steps" data-slot="trace-steps">
                  ${list.map(
                    (step) => html`
                      <li
                        class=${cx('l-trace-step', `l-trace-step--${step.status}`)}
                        data-step-id=${step.id}
                        data-status=${step.status}
                      >
                        <span class="l-trace-step-icon" aria-hidden="true">
                          <laros-icon
                            name=${TRACE_ICON[step.status] ?? 'dots-three'}
                            size="14"
                          ></laros-icon>
                        </span>
                        <span class="l-trace-step-body">
                          <span class="l-trace-step-title">${step.title}</span>
                          ${
                            step.detail
                              ? html`<span class="l-trace-step-detail">${step.detail}</span>`
                              : nothing
                          }
                        </span>
                        ${
                          typeof step.durationMs === 'number' && Number.isFinite(step.durationMs)
                            ? html`<span class="l-trace-step-duration tabular-nums"
                                >${step.durationMs}ms</span
                              >`
                            : nothing
                        }
                      </li>
                    `,
                  )}
                </ol>
              `
            : nothing
        }
      </section>
    `
  }
}
