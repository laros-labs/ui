/**
 * Toast notifications, accordion, collapsible, and clipboard primitives backed by `@zag-js/*`.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { spreadProps, type ZagController } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagAccordion, zagClipboard, zagCollapsible, zagToast } from '../zag.ts'
import type {
  LarosAccordionChangeDetail,
  LarosAccordionItem,
  LarosCopyDetail,
  LarosOpenChangeDetail,
  LarosToastOptions,
  ZagSchemaOf,
} from './types.ts'

const toastStore = zagToast.createStore({
  placement: 'bottom-end',
  gap: 8,
  offsets: '16px',
  max: 8,
})

/** Singleton toast notification controller backed by `@zag-js/toast`. */
export const larosToast = {
  store: toastStore,
  create(options: LarosToastOptions): string {
    return toastStore.create({
      id: options.id,
      title: options.title,
      description: options.description,
      type: options.type ?? 'info',
      duration: options.duration ?? 4000,
    })
  },
  dismiss(id?: string): void {
    toastStore.dismiss(id)
  },
  remove(id?: string): void {
    toastStore.remove(id)
  },
}

/** `<laros-toaster>` — Flat, shadow-free notification stack backed by `@zag-js/toast`. */
export class LarosToasterElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    placement: { type: String, reflect: true },
    label: { type: String },
    toasts: { type: Array, state: true },
  }

  declare placement: zagToast.Placement
  declare label: string
  declare toasts: zagToast.Options[]

  private unsubscribeStore: VoidFunction | null = null

  private readonly group: ZagController<
    ZagSchemaOf<typeof zagToast.group.machine>,
    zagToast.GroupApi
  >

  constructor() {
    super()
    this.placement = 'bottom-end'
    this.label = 'Notifications'
    this.toasts = []
    this.group = this.useZag<ZagSchemaOf<typeof zagToast.group.machine>, zagToast.GroupApi>(
      zagToast.group.machine,
      () => ({ store: toastStore }),
      (service, normalize) => zagToast.group.connect(service, normalize as never),
    )
  }

  override connectedCallback(): void {
    super.connectedCallback()
    this.toasts = toastStore.getVisibleToasts()
    this.unsubscribeStore = toastStore.subscribe(() => {
      this.toasts = toastStore.getVisibleToasts()
      this.requestUpdate()
    })
  }

  override disconnectedCallback(): void {
    this.unsubscribeStore?.()
    this.unsubscribeStore = null
    super.disconnectedCallback()
  }

  private iconForType(type: zagToast.Type | undefined): string {
    if (type === 'success') return 'check-circle'
    if (type === 'warning' || type === 'error') return 'warning-circle'
    return ''
  }

  override render(): TemplateResult {
    const groupProps = this.group.api.getGroupProps({ label: this.label || 'Notifications' })
    const items = this.toasts ?? []
    return html`
      <div
        class="lp-toaster"
        data-placement=${this.placement || 'bottom-end'}
        ${spreadProps(groupProps)}
      >
        ${items.map((toast) => {
          const type = toast.type ?? 'info'
          const icon = this.iconForType(type)
          return html`
            <div
              class=${cx('lp-toast', `lp-toast-${type}`)}
              role=${type === 'error' ? 'alert' : 'status'}
              aria-live=${type === 'error' ? 'assertive' : 'polite'}
              data-type=${type}
            >
              ${
                icon
                  ? html`<laros-icon class="lp-toast-icon" name=${icon} .size=${16}></laros-icon>`
                  : nothing
              }
              <div class="lp-toast-body">
                ${toast.title ? html`<div class="lp-toast-title">${toast.title}</div>` : nothing}
                ${
                  toast.description
                    ? html`<div class="lp-toast-desc">${toast.description}</div>`
                    : nothing
                }
              </div>
              <button
                type="button"
                class="lp-toast-close"
                aria-label="Dismiss notification"
                @click=${() => {
                  if (toast.id) larosToast.dismiss(toast.id)
                }}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          `
        })}
      </div>
    `
  }
}

/** `<laros-accordion>` — Expandable section list backed by `@zag-js/accordion`. */
export class LarosAccordionElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { type: Array },
    value: { type: Array },
    multiple: { type: Boolean, reflect: true },
    collapsible: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  }

  declare items: LarosAccordionItem[]
  declare value: string[]
  declare multiple: boolean
  declare collapsible: boolean
  declare disabled: boolean

  private readonly accordion: ZagController<
    ZagSchemaOf<typeof zagAccordion.machine>,
    zagAccordion.Api
  >

  constructor() {
    super()
    this.items = []
    this.value = []
    this.multiple = false
    this.collapsible = true
    this.disabled = false
    this.accordion = this.useZag<ZagSchemaOf<typeof zagAccordion.machine>, zagAccordion.Api>(
      zagAccordion.machine,
      () => ({
        defaultValue: Array.isArray(this.value) ? this.value : [],
        multiple: this.multiple,
        collapsible: this.collapsible,
        disabled: this.disabled,
        onValueChange: (details) => {
          this.value = details.value
          this.emit<LarosAccordionChangeDetail>('laros-accordion-change', {
            value: details.value,
          })
        },
      }),
      (service, normalize) => zagAccordion.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('value') && Array.isArray(this.value)) {
      const current = this.accordion.api.value
      const same =
        current.length === this.value.length && current.every((val, idx) => val === this.value[idx])
      if (!same) this.accordion.api.setValue(this.value)
    }
  }

  override render(): TemplateResult {
    const api = this.accordion.api
    const items = this.items ?? []
    return html`
      <div class="lp-accordion" ${spreadProps(api.getRootProps())}>
        ${items.map((item) => {
          const itemProps = { value: item.value, disabled: item.disabled }
          const state = api.getItemState(itemProps)
          return html`
            <div class="lp-accordion-item" ${spreadProps(api.getItemProps(itemProps))}>
              <h3 class="lp-accordion-heading">
                <button
                  type="button"
                  class="lp-accordion-trigger"
                  ${spreadProps(api.getItemTriggerProps(itemProps))}
                >
                  <span class="lp-accordion-label">${item.trigger}</span>
                  <laros-icon
                    class="lp-accordion-indicator"
                    name=${state.expanded ? 'caret-down' : 'caret-right'}
                    .size=${14}
                    ${spreadProps(api.getItemIndicatorProps(itemProps))}
                  ></laros-icon>
                </button>
              </h3>
              <div class="lp-accordion-content" ${spreadProps(api.getItemContentProps(itemProps))}>
                <div class="lp-accordion-panel">${item.content}</div>
              </div>
            </div>
          `
        })}
      </div>
    `
  }
}

type LarosCollapsibleVariant = 'card' | 'section'

/** `<laros-collapsible>` — Single toggleable disclosure panel backed by `@zag-js/collapsible`. */
export class LarosCollapsibleElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    open: { type: Boolean, reflect: true },
    triggerLabel: { type: String, attribute: 'trigger-label' },
    content: { type: String },
    disabled: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
    count: { type: String },
    body: { attribute: false },
  }

  declare open: boolean
  declare triggerLabel: string
  declare content: string
  declare disabled: boolean
  declare variant: LarosCollapsibleVariant
  declare count: string
  declare body: unknown

  private readonly collapsible: ZagController<
    ZagSchemaOf<typeof zagCollapsible.machine>,
    zagCollapsible.Api
  >

  constructor() {
    super()
    this.open = false
    this.triggerLabel = 'Toggle'
    this.content = ''
    this.disabled = false
    this.variant = 'card'
    this.count = ''
    this.body = undefined
    this.collapsible = this.useZag<ZagSchemaOf<typeof zagCollapsible.machine>, zagCollapsible.Api>(
      zagCollapsible.machine,
      () => ({
        defaultOpen: this.open,
        disabled: this.disabled,
        onOpenChange: (details) => {
          if (this.open !== details.open) this.open = details.open
          this.emit<LarosOpenChangeDetail>('laros-open-change', { open: details.open })
        },
      }),
      (service, normalize) => zagCollapsible.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('open') && this.collapsible.api.open !== this.open) {
      this.collapsible.api.setOpen(this.open)
    }
  }

  override render(): TemplateResult {
    const api = this.collapsible.api
    const isSection = this.variant === 'section'
    return html`
      <div
        class=${cx('lp-collapsible', isSection && 'lp-collapsible--section')}
        data-variant=${isSection ? 'section' : 'card'}
        ${spreadProps(api.getRootProps())}
      >
        <button type="button" class="lp-collapsible-trigger" ${spreadProps(api.getTriggerProps())}>
          <span class="lp-collapsible-label">${this.triggerLabel}</span>
          <span class="lp-collapsible-trailing">
            ${
              this.count
                ? html`<span class="lp-collapsible-count tabular-nums">${this.count}</span>`
                : nothing
            }
            <laros-icon
              name=${api.open ? 'caret-down' : 'caret-right'}
              .size=${isSection ? 13 : 14}
              ${spreadProps(api.getIndicatorProps())}
            ></laros-icon>
          </span>
        </button>
        <div class="lp-collapsible-content" ${spreadProps(api.getContentProps())}>
          <div class="lp-collapsible-panel">${this.body ?? this.content}</div>
        </div>
      </div>
    `
  }
}

/** `<laros-clipboard>` — Copy-to-clipboard button backed by `@zag-js/clipboard`. */
export class LarosClipboardElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { type: String },
    label: { type: String },
    copiedLabel: { type: String, attribute: 'copied-label' },
    timeout: { type: Number },
  }

  declare value: string
  declare label: string
  declare copiedLabel: string
  declare timeout: number

  private readonly clipboard: ZagController<
    ZagSchemaOf<typeof zagClipboard.machine>,
    zagClipboard.Api
  >

  constructor() {
    super()
    this.value = ''
    this.label = 'Copy'
    this.copiedLabel = 'Copied'
    this.timeout = 2000
    this.clipboard = this.useZag<ZagSchemaOf<typeof zagClipboard.machine>, zagClipboard.Api>(
      zagClipboard.machine,
      () => ({
        defaultValue: this.value,
        timeout: Number.isFinite(this.timeout) ? this.timeout : 2000,
        onStatusChange: (details) => {
          if (details.copied) {
            this.emit<LarosCopyDetail>('laros-copy', { value: this.value, copied: true })
          }
        },
      }),
      (service, normalize) => zagClipboard.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('value') && this.clipboard.api.value !== this.value) {
      this.clipboard.api.setValue(this.value)
    }
  }

  override render(): TemplateResult {
    const api = this.clipboard.api
    return html`
      <div class="lp-clipboard" ${spreadProps(api.getRootProps())}>
        <button
          type="button"
          class=${cx('lp-btn lp-btn-secondary lp-clipboard-trigger', api.copied && 'lp-clipboard-copied')}
          ${spreadProps(api.getTriggerProps())}
        >
          ${api.copied ? html`<laros-icon name="check-circle" .size=${14}></laros-icon>` : nothing}
          <span>${api.copied ? this.copiedLabel : this.label}</span>
        </button>
      </div>
    `
  }
}
