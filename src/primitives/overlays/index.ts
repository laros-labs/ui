/**
 * Overlay and disclosure primitive custom elements and idempotent registration helper.
 */
import {
  LarosAlertDialogElement,
  LarosDialogElement,
  LarosDrawerElement,
  LarosSheetElement,
} from './dialogs.ts'
import {
  LarosAccordionElement,
  LarosClipboardElement,
  LarosCollapsibleElement,
  LarosToasterElement,
  larosToast,
} from './disclosure.ts'
import { LarosContextMenuElement, LarosDropdownMenuElement, LarosMenubarElement } from './menus.ts'
import { LarosHoverCardElement, LarosPopoverElement, LarosTooltipElement } from './popovers.ts'

export {
  LarosAccordionElement,
  LarosAlertDialogElement,
  LarosClipboardElement,
  LarosCollapsibleElement,
  LarosContextMenuElement,
  LarosDialogElement,
  LarosDrawerElement,
  LarosDropdownMenuElement,
  LarosHoverCardElement,
  LarosMenubarElement,
  LarosPopoverElement,
  LarosSheetElement,
  LarosToasterElement,
  LarosTooltipElement,
  larosToast,
}

export type {
  LarosAccordionChangeDetail,
  LarosAccordionItem,
  LarosCopyDetail,
  LarosMenuSelectDetail,
  LarosMenubarGroup,
  LarosOpenChangeDetail,
  LarosOverlayMenuItem,
  LarosSheetSide,
  LarosToastOptions,
  LarosToastType,
  LarosTooltipPlacement,
} from './types.ts'

export const OVERLAY_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['laros-dialog', LarosDialogElement],
  ['laros-alert-dialog', LarosAlertDialogElement],
  ['laros-sheet', LarosSheetElement],
  ['laros-drawer', LarosDrawerElement],
  ['laros-popover', LarosPopoverElement],
  ['laros-hover-card', LarosHoverCardElement],
  ['laros-tooltip', LarosTooltipElement],
  ['laros-dropdown-menu', LarosDropdownMenuElement],
  ['laros-context-menu', LarosContextMenuElement],
  ['laros-menubar', LarosMenubarElement],
  ['laros-toaster', LarosToasterElement],
  ['laros-accordion', LarosAccordionElement],
  ['laros-collapsible', LarosCollapsibleElement],
  ['laros-clipboard', LarosClipboardElement],
]

/** Registers all `@laros/ui/primitives` overlay custom elements once when `customElements` is available. */
export function registerLarosOverlays(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  for (const [tag, ctor] of OVERLAY_ELEMENTS) {
    if (!registry.get(tag)) registry.define(tag, ctor)
  }
}
