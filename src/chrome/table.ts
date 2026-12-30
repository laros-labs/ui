/**
 * `<laros-table>` — Hairline-divided tabular data table with `tabular-nums` numeric columns.
 */
import { LitElement, html, nothing, type TemplateResult } from 'lit'
import type { LarosTableColumn, LarosTableRow } from './types.ts'

export class LarosTableElement extends LitElement {
  static override properties = {
    columns: { attribute: false },
    rows: { attribute: false },
    caption: { type: String },
    emptyText: { type: String, attribute: 'empty-text' },
  }

  declare columns: readonly LarosTableColumn[]
  declare rows: readonly LarosTableRow[]
  declare caption: string
  declare emptyText: string

  constructor() {
    super()
    this.columns = []
    this.rows = []
    this.caption = ''
    this.emptyText = 'No rows'
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    return html`
      <div class="l-table-wrap">
        <table class="l-table">
          ${
            this.caption
              ? html`<caption>
                  ${this.caption}
                </caption>`
              : nothing
          }
          <thead>
            <tr>
              ${this.columns.map(
                (col) => html`
                  <th scope="col" data-numeric=${col.numeric ? 'true' : 'false'}>${col.label}</th>
                `,
              )}
            </tr>
          </thead>
          <tbody>
            ${
              this.rows.length === 0
                ? html`<tr>
                    <td colspan=${Math.max(1, this.columns.length)}>${this.emptyText}</td>
                  </tr>`
                : this.rows.map(
                    (row) => html`
                      <tr
                        data-row-id=${row.id !== undefined ? String(row.id) : nothing}
                        style=${row.id !== undefined ? 'cursor:pointer' : nothing}
                        @click=${() =>
                          this.dispatchEvent(
                            new CustomEvent('laros-row-click', {
                              detail: { row },
                              bubbles: true,
                              composed: true,
                            }),
                          )}
                      >
                        ${this.columns.map((col) => {
                          const cell = row[col.key]
                          const display = cell === undefined || cell === null ? '' : String(cell)
                          return html`<td data-numeric=${col.numeric ? 'true' : 'false'}>
                            ${display}
                          </td>`
                        })}
                      </tr>
                    `,
                  )
            }
          </tbody>
        </table>
      </div>
    `
  }
}
