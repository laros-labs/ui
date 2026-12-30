/**
 * Checkbox, switch, and radio-group Light-DOM form primitives powered by `@zag-js/*`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagCheckbox, zagRadioGroup, zagSwitch } from '../zag.ts'
import type { LarosFormOrientation } from './buttons.ts'

export interface LarosCheckboxChangeDetail {
  checked: boolean
  indeterminate: boolean
}

export interface LarosSwitchChangeDetail {
  checked: boolean
}

export interface LarosRadioOption {
  value: string
  label: string
  disabled?: boolean
  description?: string
}

export interface LarosRadioChangeDetail {
  value: string | null
}

/** Accessible checkbox with checked and indeterminate states powered by `@zag-js/checkbox`. */
export class LarosCheckboxElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    checked: { type: Boolean, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    label: { type: String },
    tone: { type: String, reflect: true },
    name: { type: String },
    value: { type: String },
  }

  declare checked: boolean
  declare indeterminate: boolean
  declare disabled: boolean
  declare invalid: boolean
  declare required: boolean
  declare readOnly: boolean
  declare label: string
  declare tone: 'default' | 'accent'
  declare name: string
  declare value: string

  private readonly zag: { readonly api: ReturnType<typeof zagCheckbox.connect> }

  constructor() {
    super()
    this.checked = false
    this.indeterminate = false
    this.disabled = false
    this.invalid = false
    this.required = false
    this.readOnly = false
    this.label = ''
    this.tone = 'default'
    this.name = ''
    this.value = 'on'
    this.zag = this.useZag(
      zagCheckbox.machine,
      () => ({
        checked: (this.indeterminate ? 'indeterminate' : this.checked) as zagCheckbox.CheckedState,
        disabled: this.disabled,
        invalid: this.invalid,
        required: this.required,
        readOnly: this.readOnly,
        name: this.name || undefined,
        value: this.value || undefined,
        onCheckedChange: (details: { checked: zagCheckbox.CheckedState }) => {
          const isIndeterminate = details.checked === 'indeterminate'
          const isChecked = details.checked === true
          this.indeterminate = isIndeterminate
          this.checked = isChecked
          this.emit<LarosCheckboxChangeDetail>('laros-checkbox-change', {
            checked: isChecked,
            indeterminate: isIndeterminate,
          })
        },
      }),
      (service, normalize) =>
        zagCheckbox.connect(service, normalize as Parameters<typeof zagCheckbox.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <label class="l-checkbox" ${spreadProps(api.getRootProps())}>
        <input ${spreadProps(api.getHiddenInputProps())} />
        <span
          class=${cx(
            'l-checkbox-control',
            this.tone === 'accent' && 'l-control--accent',
            api.checked && 'is-checked',
            api.indeterminate && 'is-indeterminate',
          )}
          ${spreadProps(api.getControlProps())}
        >
          <span class="l-checkbox-indicator" ${spreadProps(api.getIndicatorProps())}>
            ${
              api.indeterminate
                ? html`<laros-icon name="minus" size=${12}></laros-icon>`
                : api.checked
                  ? html`<laros-icon name="check" size=${12}></laros-icon>`
                  : nothing
            }
          </span>
        </span>
        ${
          this.label
            ? html`<span class="l-checkbox-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</span
              >`
            : nothing
        }
      </label>
    `
  }
}

/** Accessible binary switch powered by `@zag-js/switch`. */
export class LarosSwitchElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    label: { type: String },
    tone: { type: String, reflect: true },
    name: { type: String },
    value: { type: String },
  }

  declare checked: boolean
  declare disabled: boolean
  declare invalid: boolean
  declare required: boolean
  declare readOnly: boolean
  declare label: string
  declare tone: 'default' | 'accent'
  declare name: string
  declare value: string

  private readonly zag: { readonly api: ReturnType<typeof zagSwitch.connect> }

  constructor() {
    super()
    this.checked = false
    this.disabled = false
    this.invalid = false
    this.required = false
    this.readOnly = false
    this.label = ''
    this.tone = 'default'
    this.name = ''
    this.value = 'on'
    this.zag = this.useZag(
      zagSwitch.machine,
      () => ({
        checked: this.checked,
        disabled: this.disabled,
        invalid: this.invalid,
        required: this.required,
        readOnly: this.readOnly,
        name: this.name || undefined,
        value: this.value || undefined,
        onCheckedChange: (details: { checked: boolean }) => {
          this.checked = details.checked
          this.emit<LarosSwitchChangeDetail>('laros-switch-change', {
            checked: details.checked,
          })
        },
      }),
      (service, normalize) =>
        zagSwitch.connect(service, normalize as Parameters<typeof zagSwitch.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <label class="l-switch" ${spreadProps(api.getRootProps())}>
        <input ${spreadProps(api.getHiddenInputProps())} />
        <span
          class=${cx(
            'l-switch-control',
            this.tone === 'accent' && 'l-control--accent',
            api.checked && 'is-checked',
          )}
          ${spreadProps(api.getControlProps())}
        >
          <span class="l-switch-thumb" ${spreadProps(api.getThumbProps())}></span>
        </span>
        ${
          this.label
            ? html`<span class="l-switch-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</span
              >`
            : nothing
        }
      </label>
    `
  }
}

/** Accessible radio button group powered by `@zag-js/radio-group`. */
export class LarosRadioGroupElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    value: { type: String, reflect: true },
    orientation: { type: String, reflect: true },
    label: { type: String },
    name: { type: String },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
  }

  declare items: LarosRadioOption[]
  declare value: string
  declare orientation: LarosFormOrientation
  declare label: string
  declare name: string
  declare disabled: boolean
  declare invalid: boolean
  declare required: boolean
  declare readOnly: boolean

  private readonly zag: { readonly api: ReturnType<typeof zagRadioGroup.connect> }

  constructor() {
    super()
    this.items = []
    this.value = ''
    this.orientation = 'vertical'
    this.label = ''
    this.name = ''
    this.disabled = false
    this.invalid = false
    this.required = false
    this.readOnly = false
    this.zag = this.useZag(
      zagRadioGroup.machine,
      () => ({
        value: this.value || null,
        orientation: this.orientation,
        name: this.name || undefined,
        disabled: this.disabled,
        invalid: this.invalid,
        required: this.required,
        readOnly: this.readOnly,
        onValueChange: (details: { value: string | null }) => {
          this.value = details.value ?? ''
          this.emit<LarosRadioChangeDetail>('laros-radio-change', {
            value: details.value,
          })
        },
      }),
      (service, normalize) =>
        zagRadioGroup.connect(service, normalize as Parameters<typeof zagRadioGroup.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div
        class=${cx('l-radio-group', `l-radio-group--${this.orientation}`)}
        ${spreadProps(api.getRootProps())}
      >
        ${
          this.label
            ? html`<span class="l-radio-group-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</span
              >`
            : nothing
        }
        <div class="l-radio-group-items">
          ${this.items.map((item) => {
            const itemProps = {
              value: item.value,
              disabled: Boolean(this.disabled || item.disabled),
            }
            const state = api.getItemState(itemProps)
            return html`
              <label class="l-radio" ${spreadProps(api.getItemProps(itemProps))}>
                <input ${spreadProps(api.getItemHiddenInputProps(itemProps))} />
                <span
                  class=${cx('l-radio-control', state.checked && 'is-checked')}
                  ${spreadProps(api.getItemControlProps(itemProps))}
                >
                  ${state.checked ? html`<span class="l-radio-dot"></span>` : nothing}
                </span>
                <span class="l-radio-copy">
                  <span class="l-radio-text" ${spreadProps(api.getItemTextProps(itemProps))}>
                    ${item.label}
                  </span>
                  ${
                    item.description
                      ? html`<span class="l-radio-description">${item.description}</span>`
                      : nothing
                  }
                </span>
              </label>
            `
          })}
        </div>
      </div>
    `
  }
}
