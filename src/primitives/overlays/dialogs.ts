/**
 * Modal, alert, sheet, and drawer overlay primitives built on `@zag-js/dialog`.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { spreadProps, type ZagController } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagDialog } from '../zag.ts'
import type { LarosOpenChangeDetail, LarosSheetSide, ZagSchemaOf } from './types.ts'

type LarosDialogPlacement = 'center' | 'top-end' | 'bottom-start'

interface DialogShellOptions {
  backdropClass?: string
  positionerClass: string
  contentClass: string
  bodyClass: string
  triggerClass?: string
  showClose?: boolean
  showHandle?: boolean
  side?: LarosSheetSide
  footer?: TemplateResult | typeof nothing
}

class LarosDialogBase extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    open: { type: Boolean, reflect: true },
    title: { type: String },
    description: { type: String },
    triggerLabel: { type: String, attribute: 'trigger-label' },
    closeLabel: { type: String, attribute: 'close-label' },
    body: { attribute: false },
  }

  declare open: boolean
  declare title: string
  declare description: string
  declare triggerLabel: string
  declare closeLabel: string
  declare body: unknown

  private slottedNodes: ChildNode[] = []
  private slotCaptured = false

  protected get dialogRole(): 'dialog' | 'alertdialog' {
    return 'dialog'
  }
  protected get closeOnOutside(): boolean {
    return true
  }
  protected get bodySelector(): string {
    return '.lp-dialog-body'
  }

  private readonly dialog: ZagController<ZagSchemaOf<typeof zagDialog.machine>, zagDialog.Api>

  protected get dialogApi(): zagDialog.Api {
    return this.dialog.api
  }

  constructor() {
    super()
    this.open = false
    this.title = ''
    this.description = ''
    this.triggerLabel = ''
    this.closeLabel = 'Close'
    this.body = undefined
    this.dialog = this.useZag<ZagSchemaOf<typeof zagDialog.machine>, zagDialog.Api>(
      zagDialog.machine,
      () => ({
        role: this.dialogRole,
        closeOnInteractOutside: this.closeOnOutside,
        defaultOpen: this.open,
        onOpenChange: (details) => {
          if (this.open !== details.open) this.open = details.open
          this.emit<LarosOpenChangeDetail>('laros-open-change', { open: details.open })
        },
      }),
      (service, normalize) => zagDialog.connect(service, normalize as never),
    )
  }

  override connectedCallback(): void {
    if (!this.slotCaptured) {
      this.slotCaptured = true
      this.slottedNodes = Array.from(this.childNodes ?? [])
    }
    super.connectedCallback()
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('open') && this.dialog.api.open !== this.open) {
      this.dialog.api.setOpen(this.open)
    }
    if (this.body === undefined && this.dialog.api.open && this.slottedNodes.length > 0) {
      const target = this.querySelector(this.bodySelector)
      if (!target) return
      for (const node of this.slottedNodes) {
        if (node.parentNode !== target) target.appendChild(node)
      }
    }
  }

  protected renderShell(opts: DialogShellOptions): TemplateResult {
    const api = this.dialog.api
    const showClose = opts.showClose ?? true
    return html`
      ${
        this.triggerLabel
          ? html`
              <button
                type="button"
                class=${cx('lp-btn', opts.triggerClass ?? 'lp-btn-secondary')}
                ${spreadProps(api.getTriggerProps())}
              >
                ${this.triggerLabel}
              </button>
            `
          : nothing
      }
      ${
        api.open
          ? html`
              <div
                class=${opts.backdropClass ?? 'lp-overlay-backdrop'}
                ${spreadProps(api.getBackdropProps())}
              ></div>
              <div class=${opts.positionerClass} ${spreadProps(api.getPositionerProps())}>
                <div
                  class=${opts.contentClass}
                  data-side=${opts.side ?? nothing}
                  ${spreadProps(api.getContentProps())}
                >
                  ${opts.showHandle ? html`<div class="lp-drawer-handle" aria-hidden="true"></div>` : nothing}
                  <div class="lp-overlay-header">
                    ${
                      this.title
                        ? html`<h2 class="lp-overlay-title" ${spreadProps(api.getTitleProps())}>
                            ${this.title}
                          </h2>`
                        : nothing
                    }
                    ${
                      showClose
                        ? html`
                            <button
                              type="button"
                              class="lp-overlay-close"
                              aria-label=${this.closeLabel}
                              ${spreadProps(api.getCloseTriggerProps())}
                            >
                              <span aria-hidden="true">×</span>
                            </button>
                          `
                        : nothing
                    }
                  </div>
                  ${
                    this.description
                      ? html`<p class="lp-overlay-desc" ${spreadProps(api.getDescriptionProps())}>
                          ${this.description}
                        </p>`
                      : nothing
                  }
                  <div class=${opts.bodyClass}>
                    ${this.body !== undefined ? this.body : nothing}
                  </div>
                  ${opts.footer ?? nothing}
                </div>
              </div>
            `
          : nothing
      }
    `
  }
}

/** `<laros-dialog>` — Modal dialog primitive backed by `@zag-js/dialog`. */
export class LarosDialogElement extends LarosDialogBase {
  static override properties = {
    ...LarosDialogBase.properties,
    placement: { type: String, reflect: true },
  }

  declare placement: LarosDialogPlacement

  constructor() {
    super()
    this.placement = 'center'
  }

  override render(): TemplateResult {
    const isTopEnd = this.placement === 'top-end'
    const isBottomStart = this.placement === 'bottom-start'
    const isPopover = isTopEnd || isBottomStart
    return this.renderShell({
      backdropClass: isPopover
        ? 'lp-overlay-backdrop lp-overlay-backdrop--transparent'
        : 'lp-overlay-backdrop',
      positionerClass: cx(
        'lp-dialog-positioner',
        isTopEnd && 'lp-dialog-positioner--top-end',
        isBottomStart && 'lp-dialog-positioner--bottom-start',
      ),
      contentClass: cx(
        'lp-dialog-content',
        isTopEnd && 'lp-dialog-content--top-end',
        isBottomStart && 'lp-dialog-content--bottom-start',
      ),
      bodyClass: 'lp-dialog-body',
    })
  }
}

/** `<laros-alert-dialog>` — Blocking confirmation dialog with `role="alertdialog"`. */
export class LarosAlertDialogElement extends LarosDialogBase {
  static override properties = {
    ...LarosDialogBase.properties,
    cancelLabel: { type: String, attribute: 'cancel-label' },
    confirmLabel: { type: String, attribute: 'confirm-label' },
    destructive: { type: Boolean, reflect: true },
  }

  declare cancelLabel: string
  declare confirmLabel: string
  declare destructive: boolean

  protected override get dialogRole(): 'dialog' | 'alertdialog' {
    return 'alertdialog'
  }
  protected override get closeOnOutside(): boolean {
    return false
  }

  constructor() {
    super()
    this.cancelLabel = 'Cancel'
    this.confirmLabel = 'Confirm'
    this.destructive = false
  }

  private handleCancel(): void {
    this.open = false
    this.dialogApi.setOpen(false)
    this.emit('laros-cancel', {})
  }

  private handleConfirm(): void {
    this.open = false
    this.dialogApi.setOpen(false)
    this.emit('laros-confirm', {})
  }

  override render(): TemplateResult {
    return this.renderShell({
      positionerClass: 'lp-dialog-positioner',
      contentClass: 'lp-dialog-content lp-alert-dialog-content',
      bodyClass: 'lp-dialog-body',
      triggerClass: this.destructive ? 'lp-btn-destructive' : 'lp-btn-secondary',
      showClose: false,
      footer: html`
        <div class="lp-overlay-actions">
          <button type="button" class="lp-btn lp-btn-secondary" @click=${() => this.handleCancel()}>
            ${this.cancelLabel}
          </button>
          <button
            type="button"
            class=${cx('lp-btn', this.destructive ? 'lp-btn-destructive' : 'lp-btn-primary')}
            @click=${() => this.handleConfirm()}
          >
            ${this.confirmLabel}
          </button>
        </div>
      `,
    })
  }
}

/** `<laros-sheet>` — Edge-docked panel overlay supporting `right`, `left`, `top`, and `bottom`. */
export class LarosSheetElement extends LarosDialogBase {
  static override properties = {
    ...LarosDialogBase.properties,
    side: { type: String, reflect: true },
  }

  declare side: LarosSheetSide

  protected override get bodySelector(): string {
    return '.lp-sheet-body'
  }

  constructor() {
    super()
    this.side = 'right'
  }

  override render(): TemplateResult {
    const side: LarosSheetSide = this.side || 'right'
    const sideClass = `lp-sheet-${side}`
    return this.renderShell({
      positionerClass: cx('lp-sheet-positioner', sideClass),
      contentClass: cx('lp-sheet-content', sideClass),
      bodyClass: 'lp-sheet-body',
      side,
    })
  }
}

/** `<laros-drawer>` — Bottom-docked drawer overlay backed by `@zag-js/dialog`. */
export class LarosDrawerElement extends LarosDialogBase {
  protected override get bodySelector(): string {
    return '.lp-drawer-body'
  }

  override render(): TemplateResult {
    return this.renderShell({
      positionerClass: 'lp-drawer-positioner',
      contentClass: 'lp-drawer-content',
      bodyClass: 'lp-drawer-body',
      showHandle: true,
    })
  }
}
