/**
 * Domain-free OS window chrome custom elements and idempotent registration helper.
 */
import { LarosDeskElement } from './desk.ts'
import { LarosIconElement, iconEntryOf, registerIcons, setIconResolver } from './icon.ts'
import { LarosMenuElement } from './menu.ts'
import { LarosRecallPaletteElement } from './recall-palette.ts'
import { LarosSegmentedElement } from './segmented.ts'
import { LarosStampElement } from './stamp.ts'
import { LarosTableElement } from './table.ts'
import { LarosTabsElement } from './tabs.ts'
import { LarosWindowElement } from './window.ts'

export {
  LarosDeskElement,
  LarosIconElement,
  LarosMenuElement,
  LarosRecallPaletteElement,
  LarosSegmentedElement,
  LarosStampElement,
  LarosTableElement,
  LarosTabsElement,
  LarosWindowElement,
  iconEntryOf,
  registerIcons,
  setIconResolver,
}

export type {
  LarosIconEntry,
  LarosMenuItem,
  LarosPaletteItem,
  LarosSegmentedItem,
  LarosTabItem,
  LarosTableColumn,
  LarosTableRow,
} from './types.ts'

const CHROME_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['laros-desk', LarosDeskElement],
  ['laros-window', LarosWindowElement],
  ['laros-stamp', LarosStampElement],
  ['laros-icon', LarosIconElement],
  ['laros-tabs', LarosTabsElement],
  ['laros-menu', LarosMenuElement],
  ['laros-segmented', LarosSegmentedElement],
  ['laros-recall-palette', LarosRecallPaletteElement],
  ['laros-table', LarosTableElement],
]

/** Registers all `@laros/ui/chrome` custom elements once when `customElements` is available. */
export function registerLarosChrome(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  for (const [tag, ctor] of CHROME_ELEMENTS) {
    if (!registry.get(tag)) registry.define(tag, ctor)
  }
}
