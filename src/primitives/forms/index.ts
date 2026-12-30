/**
 * Form primitive custom elements and idempotent registration helper.
 */
import {
  LarosButtonElement,
  LarosButtonGroupElement,
  LarosToggleElement,
  LarosToggleGroupElement,
} from './buttons.ts'
import { LarosCheckboxElement, LarosRadioGroupElement, LarosSwitchElement } from './checks.ts'
import { LarosFieldElement, LarosLabelElement } from './fields.ts'
import {
  LarosInputElement,
  LarosInputGroupElement,
  LarosNativeSelectElement,
  LarosTextareaElement,
} from './inputs.ts'
import { LarosInputOtpElement, LarosNumberInputElement, LarosSliderElement } from './numbers.ts'

export {
  LarosButtonElement,
  LarosButtonGroupElement,
  LarosCheckboxElement,
  LarosFieldElement,
  LarosInputElement,
  LarosInputGroupElement,
  LarosInputOtpElement,
  LarosLabelElement,
  LarosNativeSelectElement,
  LarosNumberInputElement,
  LarosRadioGroupElement,
  LarosSliderElement,
  LarosSwitchElement,
  LarosTextareaElement,
  LarosToggleElement,
  LarosToggleGroupElement,
}

export type {
  LarosButtonSize,
  LarosButtonType,
  LarosButtonVariant,
  LarosFormOrientation,
  LarosToggleChangeDetail,
  LarosToggleGroupChangeDetail,
  LarosToggleGroupItem,
} from './buttons.ts'

export type {
  LarosCheckboxChangeDetail,
  LarosRadioChangeDetail,
  LarosRadioOption,
  LarosSwitchChangeDetail,
} from './checks.ts'

export type { LarosInputChangeDetail, LarosInputType, LarosNativeSelectOption } from './inputs.ts'

export type {
  LarosNumberChangeDetail,
  LarosOtpChangeDetail,
  LarosSliderChangeDetail,
} from './numbers.ts'

const FORM_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['laros-button', LarosButtonElement],
  ['laros-button-group', LarosButtonGroupElement],
  ['laros-toggle', LarosToggleElement],
  ['laros-toggle-group', LarosToggleGroupElement],
  ['laros-checkbox', LarosCheckboxElement],
  ['laros-switch', LarosSwitchElement],
  ['laros-radio-group', LarosRadioGroupElement],
  ['laros-input', LarosInputElement],
  ['laros-input-group', LarosInputGroupElement],
  ['laros-textarea', LarosTextareaElement],
  ['laros-label', LarosLabelElement],
  ['laros-field', LarosFieldElement],
  ['laros-native-select', LarosNativeSelectElement],
  ['laros-number-input', LarosNumberInputElement],
  ['laros-slider', LarosSliderElement],
  ['laros-input-otp', LarosInputOtpElement],
]

/** Registers all `@laros/ui/primitives` form custom elements once when `customElements` is available. */
export function registerLarosForms(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  for (const [tag, ctor] of FORM_ELEMENTS) {
    if (!registry.get(tag)) registry.define(tag, ctor)
  }
}
