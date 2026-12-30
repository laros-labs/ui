/**
 * Popover, hover card, and tooltip floating primitives backed by `@zag-js/*`.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { spreadProps, type ZagController } from '../../a11y/index.ts'
import { LarosPrimitiveElement } from '../base.ts'
import { zagHoverCard, zagPopover, zagTooltip } from '../zag.ts'
import type { LarosOpenChangeDetail, LarosTooltipPlacement, ZagSchemaOf } from './types.ts'

/** `<laros-popover>` — Anchored floating panel backed by `@zag-js/popover`. */
export class LarosPopoverElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    open: { type: Boolean, reflect: true },
    triggerLabel: { type: String, attribute: 'trigger-label' },
    heading: { type: String },
    body: { type: String },
    closeLabel: { type: String, attribute: 'close-label' },
    placement: { type: String },
  }

  declare open: boolean
  declare triggerLabel: string
  declare heading: string
  declare body: string
  declare closeLabel: string
  declare placement: LarosTooltipPlacement

  private readonly popoverCtrl: ZagController<
    ZagSchemaOf<typeof zagPopover.machine>,
    zagPopover.Api
  >

  constructor() {
    super()
    this.open = false
    this.triggerLabel = 'Open'
    this.heading = ''
    this.body = ''
    this.closeLabel = 'Close'
    this.placement = 'bottom-start'
    this.popoverCtrl = this.useZag<ZagSchemaOf<typeof zagPopover.machine>, zagPopover.Api>(
      zagPopover.machine,
      () => ({
        defaultOpen: this.open,
        portalled: false,
        positioning: { placement: this.placement || 'bottom-start', gutter: 6 },
        onOpenChange: (details) => {
          if (this.open !== details.open) this.open = details.open
          this.emit<LarosOpenChangeDetail>('laros-open-change', { open: details.open })
        },
      }),
      (service, normalize) => zagPopover.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('open') && this.popoverCtrl.api.open !== this.open) {
      this.popoverCtrl.api.setOpen(this.open)
    }
  }

  override render(): TemplateResult {
    const api = this.popoverCtrl.api
    return html`
      <span class="lp-floating-anchor">
        <button type="button" class="lp-btn lp-btn-secondary" ${spreadProps(api.getTriggerProps())}>
          ${this.triggerLabel}
        </button>
        ${
          api.open
            ? html`
                <div class="lp-popover-positioner" ${spreadProps(api.getPositionerProps())}>
                  <div class="lp-popover-content" ${spreadProps(api.getContentProps())}>
                    <div class="lp-overlay-header">
                      ${
                        this.heading
                          ? html`<h3 class="lp-popover-heading" ${spreadProps(api.getTitleProps())}>
                              ${this.heading}
                            </h3>`
                          : nothing
                      }
                      <button
                        type="button"
                        class="lp-overlay-close"
                        aria-label=${this.closeLabel}
                        ${spreadProps(api.getCloseTriggerProps())}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </div>
                    ${
                      this.body
                        ? html`<p class="lp-popover-body" ${spreadProps(api.getDescriptionProps())}>
                            ${this.body}
                          </p>`
                        : nothing
                    }
                  </div>
                </div>
              `
            : nothing
        }
      </span>
    `
  }
}

/** `<laros-hover-card>` — Pointer/focus preview card backed by `@zag-js/hover-card`. */
export class LarosHoverCardElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    open: { type: Boolean, reflect: true },
    triggerLabel: { type: String, attribute: 'trigger-label' },
    heading: { type: String },
    body: { type: String },
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
  }

  declare open: boolean
  declare triggerLabel: string
  declare heading: string
  declare body: string
  declare openDelay: number
  declare closeDelay: number

  private readonly hoverCard: ZagController<
    ZagSchemaOf<typeof zagHoverCard.machine>,
    zagHoverCard.Api
  >

  constructor() {
    super()
    this.open = false
    this.triggerLabel = ''
    this.heading = ''
    this.body = ''
    this.openDelay = 300
    this.closeDelay = 150
    this.hoverCard = this.useZag<ZagSchemaOf<typeof zagHoverCard.machine>, zagHoverCard.Api>(
      zagHoverCard.machine,
      () => ({
        defaultOpen: this.open,
        openDelay: Number.isFinite(this.openDelay) ? this.openDelay : 300,
        closeDelay: Number.isFinite(this.closeDelay) ? this.closeDelay : 150,
        positioning: { placement: 'bottom-start', gutter: 6 },
        onOpenChange: (details) => {
          if (this.open !== details.open) this.open = details.open
          this.emit<LarosOpenChangeDetail>('laros-open-change', { open: details.open })
        },
      }),
      (service, normalize) => zagHoverCard.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('open') && this.hoverCard.api.open !== this.open) {
      this.hoverCard.api.setOpen(this.open)
    }
  }

  override render(): TemplateResult {
    const api = this.hoverCard.api
    return html`
      <span class="lp-floating-anchor">
        <a class="lp-hover-card-trigger" tabindex="0" ${spreadProps(api.getTriggerProps())}>
          ${this.triggerLabel}
        </a>
        ${
          api.open
            ? html`
                <div class="lp-popover-positioner" ${spreadProps(api.getPositionerProps())}>
                  <div class="lp-hover-card-content" ${spreadProps(api.getContentProps())}>
                    ${
                      this.heading
                        ? html`<strong class="lp-popover-heading">${this.heading}</strong>`
                        : nothing
                    }
                    ${this.body ? html`<p class="lp-popover-body">${this.body}</p>` : nothing}
                  </div>
                </div>
              `
            : nothing
        }
      </span>
    `
  }
}

/** `<laros-tooltip>` — Compact hover/focus hint backed by `@zag-js/tooltip`. */
export class LarosTooltipElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    text: { type: String },
    triggerLabel: { type: String, attribute: 'trigger-label' },
    placement: { type: String },
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    open: { type: Boolean, reflect: true },
  }

  declare text: string
  declare triggerLabel: string
  declare placement: LarosTooltipPlacement
  declare openDelay: number
  declare closeDelay: number
  declare open: boolean

  private readonly tooltip: ZagController<ZagSchemaOf<typeof zagTooltip.machine>, zagTooltip.Api>

  constructor() {
    super()
    this.text = ''
    this.triggerLabel = ''
    this.placement = 'top'
    this.openDelay = 400
    this.closeDelay = 150
    this.open = false
    this.tooltip = this.useZag<ZagSchemaOf<typeof zagTooltip.machine>, zagTooltip.Api>(
      zagTooltip.machine,
      () => ({
        defaultOpen: this.open,
        openDelay: Number.isFinite(this.openDelay) ? this.openDelay : 400,
        closeDelay: Number.isFinite(this.closeDelay) ? this.closeDelay : 150,
        positioning: { placement: this.placement || 'top', gutter: 6 },
        onOpenChange: (details) => {
          if (this.open !== details.open) this.open = details.open
          this.emit<LarosOpenChangeDetail>('laros-open-change', { open: details.open })
        },
      }),
      (service, normalize) => zagTooltip.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('open') && this.tooltip.api.open !== this.open) {
      this.tooltip.api.setOpen(this.open)
    }
  }

  override render(): TemplateResult {
    const api = this.tooltip.api
    return html`
      <span class="lp-floating-anchor">
        <button type="button" class="lp-tooltip-trigger" ${spreadProps(api.getTriggerProps())}>
          ${this.triggerLabel}
        </button>
        ${
          api.open && this.text
            ? html`
                <div class="lp-tooltip-positioner" ${spreadProps(api.getPositionerProps())}>
                  <div class="lp-tooltip-content" ${spreadProps(api.getContentProps())}>
                    ${this.text}
                  </div>
                </div>
              `
            : nothing
        }
      </span>
    `
  }
}
