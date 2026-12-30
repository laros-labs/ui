/**
 * Picker and navigation primitive custom elements and idempotent registration helper.
 */
import { LarosCalendarElement, LarosDatePickerElement, LarosTagsInputElement } from './dates.ts'
import {
  LarosAttachmentElement,
  LarosDataTableElement,
  LarosPaginationElement,
} from './files-data.ts'
import {
  LarosBreadcrumbElement,
  LarosNavigationMenuElement,
  LarosQuestionnaireElement,
  LarosTreeViewElement,
} from './nav-tree.ts'
import { LarosComboboxElement, LarosCommandElement, LarosSelectElement } from './selects.ts'

export {
  LarosAttachmentElement,
  LarosBreadcrumbElement,
  LarosCalendarElement,
  LarosComboboxElement,
  LarosCommandElement,
  LarosDataTableElement,
  LarosDatePickerElement,
  LarosNavigationMenuElement,
  LarosPaginationElement,
  LarosQuestionnaireElement,
  LarosSelectElement,
  LarosTagsInputElement,
  LarosTreeViewElement,
}

export type {
  LarosBreadcrumbItem,
  LarosComboboxChangeDetail,
  LarosCommandItem,
  LarosCommandSelectDetail,
  LarosDataColumn,
  LarosDataRow,
  LarosDateChangeDetail,
  LarosFilesChangeDetail,
  LarosNavMenuChild,
  LarosNavMenuItem,
  LarosNavigateDetail,
  LarosPageChangeDetail,
  LarosQueryChangeDetail,
  LarosQuestionnaireOption,
  LarosQuestionnaireStep,
  LarosQuestionnaireSubmitDetail,
  LarosRowSelectDetail,
  LarosSelectChangeDetail,
  LarosSelectItem,
  LarosSortChangeDetail,
  LarosSortDir,
  LarosTagsChangeDetail,
  LarosTreeExpandDetail,
  LarosTreeNode,
  LarosTreeSelectDetail,
} from './types.ts'

const PICKER_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['laros-select', LarosSelectElement],
  ['laros-combobox', LarosComboboxElement],
  ['laros-command', LarosCommandElement],
  ['laros-calendar', LarosCalendarElement],
  ['laros-date-picker', LarosDatePickerElement],
  ['laros-tags-input', LarosTagsInputElement],
  ['laros-attachment', LarosAttachmentElement],
  ['laros-data-table', LarosDataTableElement],
  ['laros-pagination', LarosPaginationElement],
  ['laros-breadcrumb', LarosBreadcrumbElement],
  ['laros-navigation-menu', LarosNavigationMenuElement],
  ['laros-questionnaire', LarosQuestionnaireElement],
  ['laros-tree-view', LarosTreeViewElement],
]

/** Registers all `@laros/ui/primitives` picker custom elements once when `customElements` is available. */
export function registerLarosPickers(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  for (const [tag, ctor] of PICKER_ELEMENTS) {
    if (!registry.get(tag)) registry.define(tag, ctor)
  }
}
