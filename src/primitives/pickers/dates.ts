/**
 * Date and tag input primitives: `<laros-calendar>`, `<laros-date-picker>`, and `<laros-tags-input>`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps, type NormalizedPropTypes } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagDatePicker, zagTagsInput } from '../zag.ts'
import type { LarosDateChangeDetail, LarosTagsChangeDetail } from './types.ts'

function parseIsoDate(raw: string | undefined): zagDatePicker.DateValue | undefined {
  if (!raw || typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  try {
    return zagDatePicker.parse(trimmed)
  } catch {
    return undefined
  }
}

function renderDateGrid(api: zagDatePicker.Api<NormalizedPropTypes>): TemplateResult {
  return html`
    <div class="lp-calendar-panel" ${spreadProps(api.getViewProps({ view: 'day' }))}>
      <div class="lp-calendar-header" ${spreadProps(api.getViewControlProps({ view: 'day' }))}>
        <button
          class="lp-icon-btn"
          type="button"
          aria-label="Previous month"
          ${spreadProps(api.getPrevTriggerProps({ view: 'day' }))}
        >
          <laros-icon name="caret-left" .size=${14}></laros-icon>
        </button>
        <span class="lp-calendar-title" ${spreadProps(api.getRangeTextProps())}>
          ${api.visibleRangeText.start}
        </span>
        <button
          class="lp-icon-btn"
          type="button"
          aria-label="Next month"
          ${spreadProps(api.getNextTriggerProps({ view: 'day' }))}
        >
          <laros-icon name="caret-right" .size=${14}></laros-icon>
        </button>
      </div>
      <table class="lp-calendar-grid" ${spreadProps(api.getTableProps({ view: 'day' }))}>
        <thead ${spreadProps(api.getTableHeadProps({ view: 'day' }))}>
          <tr ${spreadProps(api.getTableRowProps({ view: 'day' }))}>
            ${api.weekDays.map(
              (day) => html`
                <th class="lp-calendar-weekday" scope="col" aria-label=${day.long}>
                  ${day.narrow}
                </th>
              `,
            )}
          </tr>
        </thead>
        <tbody ${spreadProps(api.getTableBodyProps({ view: 'day' }))}>
          ${api.weeks.map(
            (week) => html`
              <tr ${spreadProps(api.getTableRowProps({ view: 'day' }))}>
                ${week.map((date) => {
                  const state = api.getDayTableCellState({ value: date })
                  return html`
                    <td
                      class="lp-calendar-cell"
                      ${spreadProps(api.getDayTableCellProps({ value: date }))}
                    >
                      <button
                        class=${cx(
                          'lp-calendar-day',
                          state.selected && 'lp-calendar-day--selected',
                          state.today && 'lp-calendar-day--today',
                          state.outsideRange && 'lp-calendar-day--outside',
                          state.disabled && 'lp-calendar-day--disabled',
                        )}
                        type="button"
                        ${spreadProps(api.getDayTableCellTriggerProps({ value: date }))}
                      >
                        ${date.day}
                      </button>
                    </td>
                  `
                })}
              </tr>
            `,
          )}
        </tbody>
      </table>
    </div>
  `
}

/** Inline calendar grid powered by `@zag-js/date-picker`. */
export class LarosCalendarElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { type: String },
    min: { type: String },
    max: { type: String },
    locale: { type: String },
  }

  declare value: string
  declare min: string
  declare max: string
  declare locale: string

  private readonly zag: { readonly api: zagDatePicker.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.value = ''
    this.min = ''
    this.max = ''
    this.locale = 'en-US'
    this.zag = this.useZag(
      zagDatePicker.machine,
      () => {
        const parsedValue = parseIsoDate(this.value)
        return {
          inline: true,
          open: true,
          value: parsedValue ? [parsedValue] : [],
          min: parseIsoDate(this.min),
          max: parseIsoDate(this.max),
          locale: this.locale || 'en-US',
          onValueChange: (details) => {
            const next = details.valueAsString[0] ?? ''
            this.value = next
            this.emit<LarosDateChangeDetail>('laros-date-change', { value: next })
          },
        }
      },
      (service, normalize) =>
        zagDatePicker.connect(
          service,
          normalize as unknown as Parameters<typeof zagDatePicker.connect>[1],
        ),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div class="lp-calendar" ${spreadProps(api.getRootProps())}>
        <div class="lp-calendar-inline" ${spreadProps(api.getContentProps())}>
          ${renderDateGrid(api)}
        </div>
      </div>
    `
  }
}

/** Date input trigger with popover calendar powered by `@zag-js/date-picker`. */
export class LarosDatePickerElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { type: String },
    min: { type: String },
    max: { type: String },
    locale: { type: String },
    placeholder: { type: String },
    disabled: { type: Boolean },
    label: { type: String },
  }

  declare value: string
  declare min: string
  declare max: string
  declare locale: string
  declare placeholder: string
  declare disabled: boolean
  declare label: string

  private readonly zag: { readonly api: zagDatePicker.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.value = ''
    this.min = ''
    this.max = ''
    this.locale = 'en-US'
    this.placeholder = 'YYYY-MM-DD'
    this.disabled = false
    this.label = ''
    this.zag = this.useZag(
      zagDatePicker.machine,
      () => {
        const parsedValue = parseIsoDate(this.value)
        return {
          value: parsedValue ? [parsedValue] : [],
          min: parseIsoDate(this.min),
          max: parseIsoDate(this.max),
          locale: this.locale || 'en-US',
          disabled: this.disabled,
          onValueChange: (details) => {
            const next = details.valueAsString[0] ?? ''
            this.value = next
            this.emit<LarosDateChangeDetail>('laros-date-change', { value: next })
          },
        }
      },
      (service, normalize) =>
        zagDatePicker.connect(
          service,
          normalize as unknown as Parameters<typeof zagDatePicker.connect>[1],
        ),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div class="lp-date-picker" ${spreadProps(api.getRootProps())}>
        ${
          this.label
            ? html`<label class="lp-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</label
              >`
            : nothing
        }
        <div class="lp-date-control" ${spreadProps(api.getControlProps())}>
          <input
            class="lp-date-input"
            placeholder=${this.placeholder}
            ${spreadProps(api.getInputProps())}
          />
          <button
            class="lp-icon-btn"
            type="button"
            aria-label="Open calendar"
            ${spreadProps(api.getTriggerProps())}
          >
            <laros-icon name="calendar" .size=${15}></laros-icon>
          </button>
        </div>
        <div class="lp-positioner" ${spreadProps(api.getPositionerProps())}>
          <div class="lp-date-popover" ${spreadProps(api.getContentProps())}>
            ${renderDateGrid(api)}
          </div>
        </div>
      </div>
    `
  }
}

/** Multi-value tags input powered by `@zag-js/tags-input`. */
export class LarosTagsInputElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { attribute: false },
    placeholder: { type: String },
    disabled: { type: Boolean },
    max: { type: Number },
    label: { type: String },
  }

  declare value: string[]
  declare placeholder: string
  declare disabled: boolean
  declare max: number | undefined
  declare label: string

  private readonly zag: { readonly api: zagTagsInput.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.value = []
    this.placeholder = 'Add tag…'
    this.disabled = false
    this.max = undefined
    this.label = ''
    this.zag = this.useZag(
      zagTagsInput.machine,
      () => ({
        value: this.value,
        disabled: this.disabled,
        max: this.max,
        onValueChange: (details) => {
          this.value = details.value
          this.emit<LarosTagsChangeDetail>('laros-tags-change', { value: details.value })
        },
      }),
      (service, normalize) =>
        zagTagsInput.connect(
          service,
          normalize as unknown as Parameters<typeof zagTagsInput.connect>[1],
        ),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const tags = this.isConnected ? api.value : this.value
    return html`
      <div class="lp-tags" ${spreadProps(api.getRootProps())}>
        ${
          this.label
            ? html`<label class="lp-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</label
              >`
            : nothing
        }
        <div class="lp-tags-control" ${spreadProps(api.getControlProps())}>
          ${tags.map((tag, index) => {
            const itemProps = { index, value: tag }
            const state = api.getItemState(itemProps)
            return html`
              <span class="lp-tag-item" ${spreadProps(api.getItemProps(itemProps))}>
                <span
                  class="lp-tag-preview"
                  ?hidden=${state.editing}
                  ${spreadProps(api.getItemPreviewProps(itemProps))}
                >
                  <span ${spreadProps(api.getItemTextProps(itemProps))}>${tag}</span>
                  <button
                    class="lp-tag-remove"
                    type="button"
                    aria-label=${`Remove ${tag}`}
                    ${spreadProps(api.getItemDeleteTriggerProps(itemProps))}
                  >
                    <laros-icon name="x" .size=${12}></laros-icon>
                  </button>
                </span>
                <input
                  class="lp-tag-edit"
                  ?hidden=${!state.editing}
                  ${spreadProps(api.getItemInputProps(itemProps))}
                />
              </span>
            `
          })}
          <input
            class="lp-tags-input"
            placeholder=${this.placeholder}
            ${spreadProps(api.getInputProps())}
          />
        </div>
        <input type="hidden" ${spreadProps(api.getHiddenInputProps())} />
      </div>
    `
  }
}
