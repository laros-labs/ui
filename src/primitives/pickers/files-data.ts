/**
 * File upload, tabular data, and pagination primitives:
 * `<laros-attachment>`, `<laros-data-table>`, and `<laros-pagination>`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps, type NormalizedPropTypes } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagFileUpload, zagPagination } from '../zag.ts'
import type {
  LarosDataColumn,
  LarosDataRow,
  LarosFilesChangeDetail,
  LarosPageChangeDetail,
  LarosRowSelectDetail,
  LarosSortChangeDetail,
  LarosSortDir,
} from './types.ts'

function normalizeAccept(
  raw: string | string[] | Record<string, string[]> | undefined,
): zagFileUpload.Props['accept'] {
  if (!raw) return undefined
  if (typeof raw === 'string') {
    const parts = raw
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
    return parts.length > 0 ? (parts as zagFileUpload.FileMimeType[]) : undefined
  }
  return raw as zagFileUpload.Props['accept']
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  const strA = a === null || a === undefined ? '' : String(a)
  const strB = b === null || b === undefined ? '' : String(b)
  return strA.localeCompare(strB, undefined, { numeric: true, sensitivity: 'base' })
}

/** Dropzone and file list powered by `@zag-js/file-upload`. */
export class LarosAttachmentElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    accept: { type: String },
    multiple: { type: Boolean },
    maxFiles: { type: Number },
    maxFileSize: { type: Number },
    disabled: { type: Boolean },
    label: { type: String },
  }

  declare accept: string
  declare multiple: boolean
  declare maxFiles: number
  declare maxFileSize: number | undefined
  declare disabled: boolean
  declare label: string

  private readonly zag: { readonly api: zagFileUpload.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.accept = ''
    this.multiple = false
    this.maxFiles = 10
    this.maxFileSize = undefined
    this.disabled = false
    this.label = 'Attachments'
    this.zag = this.useZag(
      zagFileUpload.machine,
      () => ({
        accept: normalizeAccept(this.accept),
        allowDrop: !this.disabled,
        maxFiles: this.multiple ? this.maxFiles : 1,
        maxFileSize: this.maxFileSize,
        disabled: this.disabled,
        onFileChange: (details) => {
          this.emit<LarosFilesChangeDetail>('laros-files-change', {
            acceptedFiles: details.acceptedFiles,
            rejectedFiles: details.rejectedFiles,
          })
        },
      }),
      (service, normalize) =>
        zagFileUpload.connect(
          service,
          normalize as unknown as Parameters<typeof zagFileUpload.connect>[1],
        ),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div class="lp-attachment" ${spreadProps(api.getRootProps())}>
        <label class="lp-label" ${spreadProps(api.getLabelProps())}>${this.label}</label>
        <div
          class=${cx('lp-dropzone', api.dragging && 'lp-dropzone--dragging')}
          ${spreadProps(api.getDropzoneProps())}
        >
          <laros-icon name="upload" .size=${18}></laros-icon>
          <span class="lp-dropzone-text">Drop files here or</span>
          <button class="lp-btn" type="button" ${spreadProps(api.getTriggerProps())}>
            Choose files
          </button>
        </div>
        <input ${spreadProps(api.getHiddenInputProps())} />
        ${
          api.acceptedFiles.length > 0
            ? html`
                <ul
                  class="lp-file-list"
                  ${spreadProps(api.getItemGroupProps({ type: 'accepted' }))}
                >
                  ${api.acceptedFiles.map(
                    (file) => html`
                      <li
                        class="lp-file-item"
                        ${spreadProps(api.getItemProps({ file, type: 'accepted' }))}
                      >
                        <laros-icon name="paperclip" .size=${14}></laros-icon>
                        <span
                          class="lp-file-name"
                          ${spreadProps(api.getItemNameProps({ file, type: 'accepted' }))}
                        >
                          ${file.name}
                        </span>
                        <span
                          class="lp-file-size"
                          ${spreadProps(api.getItemSizeTextProps({ file, type: 'accepted' }))}
                        >
                          ${api.getFileSize(file)}
                        </span>
                        <button
                          class="lp-icon-btn"
                          type="button"
                          aria-label=${`Remove ${file.name}`}
                          ${spreadProps(api.getItemDeleteTriggerProps({ file, type: 'accepted' }))}
                        >
                          <laros-icon name="x" .size=${12}></laros-icon>
                        </button>
                      </li>
                    `,
                  )}
                </ul>
              `
            : nothing
        }
      </div>
    `
  }
}

/** Sortable, filterable, selectable data table with tabular numeric cells. */
export class LarosDataTableElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    columns: { attribute: false },
    rows: { attribute: false },
    sortKey: { type: String },
    sortDir: { type: String },
    filter: { type: String },
    selectedIds: { attribute: false },
    selectable: { type: Boolean },
    emptyText: { type: String },
  }

  declare columns: LarosDataColumn[]
  declare rows: LarosDataRow[]
  declare sortKey: string
  declare sortDir: LarosSortDir
  declare filter: string
  declare selectedIds: string[]
  declare selectable: boolean
  declare emptyText: string

  constructor() {
    super()
    this.columns = []
    this.rows = []
    this.sortKey = ''
    this.sortDir = ''
    this.filter = ''
    this.selectedIds = []
    this.selectable = true
    this.emptyText = 'No rows.'
  }

  private visibleRows(): LarosDataRow[] {
    const needle = this.filter.trim().toLowerCase()
    const filtered = needle
      ? this.rows.filter((row) =>
          this.columns.some((col) => {
            const val = row[col.key]
            return val !== null && val !== undefined && String(val).toLowerCase().includes(needle)
          }),
        )
      : [...this.rows]
    if (!this.sortKey || !this.sortDir) return filtered
    const factor = this.sortDir === 'desc' ? -1 : 1
    return filtered.sort((a, b) => compareValues(a[this.sortKey], b[this.sortKey]) * factor)
  }

  private toggleSort(key: string): void {
    const nextDir: 'asc' | 'desc' = this.sortKey === key && this.sortDir === 'asc' ? 'desc' : 'asc'
    this.sortKey = key
    this.sortDir = nextDir
    this.emit<LarosSortChangeDetail>('laros-sort-change', { key, dir: nextDir })
  }

  private emitSelection(nextIds: string[]): void {
    this.selectedIds = nextIds
    const idSet = new Set(nextIds)
    const rows = this.rows.filter((row) => idSet.has(row.id))
    this.emit<LarosRowSelectDetail>('laros-row-select', { selectedIds: nextIds, rows })
  }

  private toggleRow(id: string): void {
    const set = new Set(this.selectedIds)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    this.emitSelection([...set])
  }

  private toggleAll(visible: LarosDataRow[]): void {
    const allSelected =
      visible.length > 0 && visible.every((row) => this.selectedIds.includes(row.id))
    if (allSelected) {
      const visibleSet = new Set(visible.map((row) => row.id))
      this.emitSelection(this.selectedIds.filter((id) => !visibleSet.has(id)))
      return
    }
    const merged = new Set([...this.selectedIds, ...visible.map((row) => row.id)])
    this.emitSelection([...merged])
  }

  override render(): TemplateResult {
    const visible = this.visibleRows()
    const selectedSet = new Set(this.selectedIds)
    const allSelected = visible.length > 0 && visible.every((row) => selectedSet.has(row.id))
    const colCount = this.columns.length + (this.selectable ? 1 : 0)
    return html`
      <div class="lp-data-table-wrap">
        <table class="lp-data-table">
          <thead>
            <tr>
              ${
                this.selectable
                  ? html`
                      <th class="lp-data-check-col" scope="col">
                        <input
                          type="checkbox"
                          aria-label="Select all rows"
                          .checked=${allSelected}
                          @change=${() => this.toggleAll(visible)}
                        />
                      </th>
                    `
                  : nothing
              }
              ${this.columns.map((col) => {
                const sorted = this.sortKey === col.key ? this.sortDir : ''
                const ariaSort =
                  sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'
                const sortable = col.sortable !== false
                return html`
                  <th
                    class=${cx(col.numeric && 'lp-numeric')}
                    scope="col"
                    aria-sort=${sortable ? ariaSort : nothing}
                  >
                    ${
                      sortable
                        ? html`
                            <button
                              class="lp-sort-btn"
                              type="button"
                              @click=${() => this.toggleSort(col.key)}
                            >
                              <span>${col.label}</span>
                              <laros-icon
                                name=${sorted === 'asc' ? 'caret-up' : sorted === 'desc' ? 'caret-down' : 'caret-up-down'}
                                .size=${12}
                              ></laros-icon>
                            </button>
                          `
                        : col.label
                    }
                  </th>
                `
              })}
            </tr>
          </thead>
          <tbody>
            ${
              visible.length === 0
                ? html`<tr>
                    <td class="lp-empty" colspan=${colCount}>${this.emptyText}</td>
                  </tr>`
                : visible.map((row) => {
                    const selected = selectedSet.has(row.id)
                    return html`
                      <tr class=${cx(selected && 'lp-row--selected')} data-row-id=${row.id}>
                        ${
                          this.selectable
                            ? html`
                                <td class="lp-data-check-col">
                                  <input
                                    type="checkbox"
                                    aria-label=${`Select row ${row.id}`}
                                    .checked=${selected}
                                    @change=${() => this.toggleRow(row.id)}
                                  />
                                </td>
                              `
                            : nothing
                        }
                        ${this.columns.map(
                          (col) => html`
                            <td class=${cx(col.numeric && 'lp-numeric')}>
                              ${row[col.key] === undefined || row[col.key] === null ? '' : String(row[col.key])}
                            </td>
                          `,
                        )}
                      </tr>
                    `
                  })
            }
          </tbody>
        </table>
      </div>
    `
  }
}

/** Accessible pagination bar powered by `@zag-js/pagination`. */
export class LarosPaginationElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    count: { type: Number },
    pageSize: { type: Number },
    page: { type: Number },
    siblingCount: { type: Number },
  }

  declare count: number
  declare pageSize: number
  declare page: number
  declare siblingCount: number

  private readonly zag: { readonly api: zagPagination.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.count = 0
    this.pageSize = 10
    this.page = 1
    this.siblingCount = 1
    this.zag = this.useZag(
      zagPagination.machine,
      () => ({
        count: this.count,
        pageSize: this.pageSize,
        page: this.page,
        siblingCount: this.siblingCount,
        onPageChange: (details) => {
          this.page = details.page
          this.emit<LarosPageChangeDetail>('laros-page-change', {
            page: details.page,
            pageSize: details.pageSize,
          })
        },
      }),
      (service, normalize) =>
        zagPagination.connect(
          service,
          normalize as unknown as Parameters<typeof zagPagination.connect>[1],
        ),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const totalPages = Math.max(1, Math.ceil(Math.max(0, this.count) / Math.max(1, this.pageSize)))
    const activePage = Math.max(1, Math.min(this.page || 1, totalPages))
    const pages = this.isConnected
      ? api.pages
      : Array.from({ length: totalPages }, (_, i) => ({ type: 'page' as const, value: i + 1 }))
    return html`
      <nav class="lp-pagination" aria-label="Pagination" ${spreadProps(api.getRootProps())}>
        <button
          class="lp-page-btn"
          type="button"
          aria-label="Previous page"
          ${spreadProps(api.getPrevTriggerProps())}
        >
          <laros-icon name="caret-left" .size=${14}></laros-icon>
        </button>
        ${pages.map((entry, index) =>
          entry.type === 'ellipsis'
            ? html`<span class="lp-page-ellipsis" ${spreadProps(api.getEllipsisProps({ index }))}
                >…</span
              >`
            : html`
                <button
                  class=${cx(
                    'lp-page-btn',
                    entry.value === (this.isConnected ? api.page : activePage) &&
                      'lp-page-btn--active',
                  )}
                  type="button"
                  ${spreadProps(api.getItemProps(entry))}
                >
                  ${entry.value}
                </button>
              `,
        )}
        <button
          class="lp-page-btn"
          type="button"
          aria-label="Next page"
          ${spreadProps(api.getNextTriggerProps())}
        >
          <laros-icon name="caret-right" .size=${14}></laros-icon>
        </button>
      </nav>
    `
  }
}
