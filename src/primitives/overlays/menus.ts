/**
 * Dropdown menu, context menu, and menubar primitives backed by `@zag-js/menu`.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { spreadProps, type ZagController } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagMenu } from '../zag.ts'
import type {
  LarosMenuSelectDetail,
  LarosMenubarGroup,
  LarosOpenChangeDetail,
  LarosOverlayMenuItem,
  ZagSchemaOf,
} from './types.ts'

function renderMenuPopup(
  api: zagMenu.Api,
  items: ReadonlyArray<LarosOverlayMenuItem>,
): TemplateResult | typeof nothing {
  if (!api.open) return nothing
  return html`
    <div class="lp-menu-positioner" ${spreadProps(api.getPositionerProps())}>
      <div class="lp-menu-content" ${spreadProps(api.getContentProps())}>
        ${items.map((item) => {
          if (item.separator) {
            return html`<div
              class="lp-menu-separator"
              role="separator"
              ${spreadProps(api.getSeparatorProps())}
            ></div>`
          }
          const itemProps = api.getItemProps({ value: item.value, disabled: item.disabled })
          return html`
            <div
              class=${cx(
                'lp-menu-item',
                item.destructive && 'lp-menu-item-destructive',
                item.disabled && 'lp-menu-item-disabled',
              )}
              ${spreadProps(itemProps)}
            >
              <span class="lp-menu-item-label">${item.label}</span>
              ${item.shortcut ? html`<kbd class="lp-menu-shortcut">${item.shortcut}</kbd>` : nothing}
            </div>
          `
        })}
      </div>
    </div>
  `
}

class LarosZagMenuBase extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { type: Array },
    open: { type: Boolean, reflect: true },
  }

  declare items: LarosOverlayMenuItem[]
  declare open: boolean

  protected get positioned(): boolean {
    return false
  }

  private readonly menu: ZagController<ZagSchemaOf<typeof zagMenu.machine>, zagMenu.Api>

  protected get menuApi(): zagMenu.Api {
    return this.menu.api
  }

  constructor() {
    super()
    this.items = []
    this.open = false
    this.menu = this.useZag<ZagSchemaOf<typeof zagMenu.machine>, zagMenu.Api>(
      zagMenu.machine,
      () => ({
        defaultOpen: this.open,
        ...(this.positioned ? { positioning: { placement: 'bottom-start', gutter: 4 } } : {}),
        onSelect: (details) => {
          this.emit<LarosMenuSelectDetail>('laros-menu-select', { value: details.value })
        },
        onOpenChange: (details) => {
          if (this.open !== details.open) this.open = details.open
          this.emit<LarosOpenChangeDetail>('laros-open-change', { open: details.open })
        },
      }),
      (service, normalize) => zagMenu.connect(service, normalize as never),
    )
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('open') && this.menu.api.open !== this.open) {
      this.menu.api.setOpen(this.open)
    }
  }
}

/** `<laros-dropdown-menu>` — Button-triggered menu backed by `@zag-js/menu`. */
export class LarosDropdownMenuElement extends LarosZagMenuBase {
  static override properties = {
    ...LarosZagMenuBase.properties,
    triggerLabel: { type: String, attribute: 'trigger-label' },
  }

  declare triggerLabel: string
  protected override get positioned(): boolean {
    return true
  }

  constructor() {
    super()
    this.triggerLabel = 'Menu'
  }

  override render(): TemplateResult {
    const api = this.menuApi
    return html`
      <span class="lp-floating-anchor">
        <button
          type="button"
          class="lp-btn lp-btn-secondary lp-menu-trigger"
          ${spreadProps(api.getTriggerProps())}
        >
          <span>${this.triggerLabel}</span>
          <laros-icon name="caret-down" .size=${12}></laros-icon>
        </button>
        ${renderMenuPopup(api, this.items ?? [])}
      </span>
    `
  }
}

/** `<laros-context-menu>` — Right-click context menu backed by `@zag-js/menu`. */
export class LarosContextMenuElement extends LarosZagMenuBase {
  static override properties = {
    ...LarosZagMenuBase.properties,
    targetLabel: { type: String, attribute: 'target-label' },
  }

  declare targetLabel: string

  constructor() {
    super()
    this.targetLabel = 'Right-click area'
  }

  override render(): TemplateResult {
    const api = this.menuApi
    return html`
      <div class="lp-context-target" ${spreadProps(api.getContextTriggerProps())}>
        ${this.targetLabel}
      </div>
      ${renderMenuPopup(api, this.items ?? [])}
    `
  }
}

/** `<laros-menubar>` — Horizontal application menubar with arrow navigation and dropdown panels. */
export class LarosMenubarElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    menus: { type: Array },
    activeIndex: { type: Number, state: true },
    openIndex: { type: Number, state: true },
    highlightedIndex: { type: Number, state: true },
  }

  declare menus: LarosMenubarGroup[]
  declare activeIndex: number
  declare openIndex: number
  declare highlightedIndex: number

  private readonly onDocPointerDown = (event: PointerEvent): void => {
    if (this.openIndex < 0) return
    const target = event.target as Node | null
    if (target && !this.contains(target)) {
      this.openIndex = -1
      this.highlightedIndex = -1
    }
  }

  constructor() {
    super()
    this.menus = []
    this.activeIndex = 0
    this.openIndex = -1
    this.highlightedIndex = -1
  }

  override connectedCallback(): void {
    super.connectedCallback()
    document.addEventListener('pointerdown', this.onDocPointerDown)
  }

  override disconnectedCallback(): void {
    document.removeEventListener('pointerdown', this.onDocPointerDown)
    super.disconnectedCallback()
  }

  private focusTrigger(index: number): void {
    const buttons = this.querySelectorAll<HTMLButtonElement>('[data-menubar-trigger]')
    buttons[index]?.focus()
  }

  private moveTrigger(delta: number, keepOpen: boolean): void {
    const len = this.menus.length
    if (len === 0) return
    const next = (this.activeIndex + delta + len) % len
    this.activeIndex = next
    if (keepOpen) {
      this.openIndex = next
      this.highlightedIndex = 0
    }
    void this.updateComplete.then(() => this.focusTrigger(next))
  }

  private selectableItems(groupIndex: number): LarosOverlayMenuItem[] {
    return (this.menus[groupIndex]?.items ?? []).filter((item) => !item.separator)
  }

  private openGroup(index: number): void {
    const items = this.selectableItems(index)
    this.activeIndex = index
    this.openIndex = index
    this.highlightedIndex = items.length > 0 ? 0 : -1
  }

  private stepHighlight(index: number, delta: 1 | -1): void {
    const items = this.selectableItems(index)
    if (items.length === 0) {
      this.highlightedIndex = -1
      return
    }
    if (delta === -1 && this.highlightedIndex < 0) {
      this.highlightedIndex = items.length - 1
      return
    }
    this.highlightedIndex = (this.highlightedIndex + delta + items.length) % items.length
  }

  private jumpTrigger(target: number, keepOpen: boolean): void {
    this.activeIndex = target
    if (keepOpen) this.openIndex = target
    void this.updateComplete.then(() => this.focusTrigger(target))
  }

  private handleConfirmKey(index: number, isOpen: boolean): void {
    if (!isOpen) {
      this.openGroup(index)
      return
    }
    const current = this.selectableItems(index)[this.highlightedIndex]
    if (current) this.handleSelect(current)
  }

  private handleHorizontalKey(key: string, isOpen: boolean): boolean {
    if (key === 'ArrowRight' || key === 'ArrowLeft') {
      this.moveTrigger(key === 'ArrowRight' ? 1 : -1, isOpen)
      return true
    }
    if (key === 'Home' || key === 'End') {
      this.jumpTrigger(key === 'Home' ? 0 : Math.max(0, this.menus.length - 1), isOpen)
      return true
    }
    return false
  }

  private handleTriggerKeydown(event: KeyboardEvent, index: number): void {
    const isOpen = this.openIndex === index
    const key = event.key
    if (this.handleHorizontalKey(key, isOpen)) {
      event.preventDefault()
      return
    }
    if (key === 'ArrowDown') {
      event.preventDefault()
      if (isOpen) this.stepHighlight(index, 1)
      else this.openGroup(index)
      return
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      this.handleConfirmKey(index, isOpen)
      return
    }
    if (key === 'ArrowUp' && isOpen) {
      event.preventDefault()
      this.stepHighlight(index, -1)
      return
    }
    if (key === 'Escape' && isOpen) {
      event.preventDefault()
      this.openIndex = -1
      this.highlightedIndex = -1
    }
  }

  private handleSelect(item: LarosOverlayMenuItem): void {
    if (item.disabled || item.separator) return
    this.openIndex = -1
    this.highlightedIndex = -1
    this.emit<LarosMenuSelectDetail>('laros-menu-select', { value: item.value })
  }

  private toggleGroup(index: number): void {
    this.activeIndex = index
    if (this.openIndex === index) {
      this.openIndex = -1
      this.highlightedIndex = -1
    } else {
      this.openIndex = index
      this.highlightedIndex = -1
    }
  }

  override render(): TemplateResult {
    const groups = this.menus ?? []
    return html`
      <div class="lp-menubar" role="menubar" aria-orientation="horizontal">
        ${groups.map((group, index) => {
          const isOpen = this.openIndex === index
          const isActive = this.activeIndex === index
          const selectable = isOpen ? this.selectableItems(index) : []
          const activeItem =
            this.highlightedIndex >= 0 ? selectable[this.highlightedIndex] : undefined
          return html`
            <div class="lp-menubar-group">
              <button
                type="button"
                role="menuitem"
                data-menubar-trigger=${index}
                class=${cx('lp-menubar-trigger', isOpen && 'lp-menubar-trigger-open')}
                tabindex=${isActive ? 0 : -1}
                aria-haspopup="menu"
                aria-expanded=${isOpen ? 'true' : 'false'}
                @click=${() => this.toggleGroup(index)}
                @keydown=${(e: KeyboardEvent) => this.handleTriggerKeydown(e, index)}
                @mouseenter=${() => {
                  if (this.openIndex >= 0 && this.openIndex !== index) {
                    this.activeIndex = index
                    this.openIndex = index
                    this.highlightedIndex = -1
                  }
                }}
              >
                ${group.label}
              </button>
              ${
                isOpen
                  ? html`
                      <div class="lp-menu-content lp-menubar-popup" role="menu">
                        ${group.items.map((item) =>
                          item.separator
                            ? html`<hr class="lp-menu-separator" role="separator" />`
                            : html`
                                <button
                                  type="button"
                                  role="menuitem"
                                  class=${cx(
                                    'lp-menu-item lp-menubar-item',
                                    item.destructive && 'lp-menu-item-destructive',
                                    item.disabled && 'lp-menu-item-disabled',
                                    activeItem === item && 'lp-menu-item-highlighted',
                                  )}
                                  ?disabled=${Boolean(item.disabled)}
                                  @click=${() => this.handleSelect(item)}
                                >
                                  <span class="lp-menu-item-label">${item.label}</span>
                                  ${
                                    item.shortcut
                                      ? html`<kbd class="lp-menu-shortcut">${item.shortcut}</kbd>`
                                      : nothing
                                  }
                                </button>
                              `,
                        )}
                      </div>
                    `
                  : nothing
              }
            </div>
          `
        })}
      </div>
    `
  }
}
