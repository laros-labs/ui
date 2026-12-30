/**
 * `<laros-vault>` — Collapsible hierarchical vault switcher for the Laros shell sidebar.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'

export interface LarosVaultChild {
  readonly id: string
  readonly name: string
  readonly icons?: readonly string[]
}

export interface LarosVaultGroup {
  readonly id: string
  readonly name: string
  readonly color?: string
  readonly badge?: string
  readonly children: readonly LarosVaultChild[]
}

export interface LarosVaultSelectDetail {
  readonly vaultId: string | null
  readonly childId: string | null
}

export interface LarosVaultOpenChangeDetail {
  readonly open: boolean
}

function badgeGlyphOf(group: LarosVaultGroup): string {
  const raw = group.badge?.trim() || group.name.trim().slice(0, 1)
  return raw ? raw.toUpperCase() : 'V'
}

/** Hierarchical vault and child switcher with optional flat mode and collapsible groups. */
export class LarosVaultElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    groups: { attribute: false },
    selectedVaultId: { type: String, attribute: 'selected-vault-id' },
    selectedChildId: { type: String, attribute: 'selected-child-id' },
    showAllOption: { type: Boolean, attribute: 'show-all-option' },
    allLabel: { type: String, attribute: 'all-label' },
    open: { type: Boolean, reflect: true },
    flat: { type: Boolean, reflect: true },
  }

  declare groups: LarosVaultGroup[]
  declare selectedVaultId: string | null
  declare selectedChildId: string | null
  declare showAllOption: boolean
  declare allLabel: string
  declare open: boolean
  declare flat: boolean

  private readonly collapsedGroupIds = new Set<string>()

  constructor() {
    super()
    this.groups = []
    this.selectedVaultId = null
    this.selectedChildId = null
    this.showAllOption = true
    this.allLabel = 'All Vaults'
    this.open = false
    this.flat = false
  }

  private toggleOpen(): void {
    const next = !this.open
    this.open = next
    this.emit<LarosVaultOpenChangeDetail>('laros-vault-open-change', { open: next })
  }

  private toggleGroup(groupId: string): void {
    if (this.collapsedGroupIds.has(groupId)) {
      this.collapsedGroupIds.delete(groupId)
    } else {
      this.collapsedGroupIds.add(groupId)
    }
    this.requestUpdate()
  }

  private select(vaultId: string | null, childId: string | null): void {
    this.selectedVaultId = vaultId
    this.selectedChildId = childId
    this.emit<LarosVaultSelectDetail>('laros-vault-select', { vaultId, childId })
    this.open = false
    this.emit<LarosVaultOpenChangeDetail>('laros-vault-open-change', { open: false })
  }

  private renderBadge(group: LarosVaultGroup): TemplateResult {
    const bg = group.color || 'var(--color-work-fill)'
    return html`<span class="l-vault-badge" style=${`background: ${bg}`} aria-hidden="true"
      >${badgeGlyphOf(group)}</span
    >`
  }

  private renderChild(group: LarosVaultGroup, child: LarosVaultChild): TemplateResult {
    const active = this.selectedVaultId === group.id && this.selectedChildId === child.id
    const icons = child.icons ?? []
    return html`
      <button
        type="button"
        class=${cx('l-vault-row', 'l-vault-child', this.flat && 'l-vault-child--flat')}
        aria-current=${active ? 'true' : nothing}
        @click=${() => this.select(group.id, child.id)}
      >
        <span class="l-vault-row-label">${child.name}</span>
        ${
          icons.length > 0
            ? html`<span class="l-vault-icons" aria-hidden="true"
                >${icons.map((name) => html`<laros-icon name=${name} size="15"></laros-icon>`)}</span
              >`
            : nothing
        }
      </button>
    `
  }

  private renderGroup(group: LarosVaultGroup): TemplateResult {
    if (this.flat) {
      return html`${group.children.map((child) => this.renderChild(group, child))}`
    }

    const active = this.selectedVaultId === group.id && !this.selectedChildId
    if (group.children.length === 0) {
      return html`
        <button
          type="button"
          class="l-vault-row"
          aria-current=${active ? 'true' : nothing}
          @click=${() => this.select(group.id, null)}
        >
          ${this.renderBadge(group)}
          <span class="l-vault-row-label">${group.name}</span>
        </button>
      `
    }

    const expanded = !this.collapsedGroupIds.has(group.id)
    return html`
      <div class="l-vault-group">
        <div class="l-vault-parent">
          <button
            type="button"
            class="l-vault-toggle"
            aria-expanded=${String(expanded)}
            aria-label=${`Toggle ${group.name}`}
            @click=${() => this.toggleGroup(group.id)}
          >
            <laros-icon name=${expanded ? 'caret-down' : 'caret-right'} size="14"></laros-icon>
          </button>
          <button
            type="button"
            class="l-vault-row l-vault-parent-select"
            aria-current=${active ? 'true' : nothing}
            @click=${() => this.select(group.id, null)}
          >
            ${this.renderBadge(group)}
            <span class="l-vault-row-label">${group.name}</span>
          </button>
        </div>
        ${expanded ? group.children.map((child) => this.renderChild(group, child)) : nothing}
      </div>
    `
  }

  private renderMenu(): TemplateResult | typeof nothing {
    if (!this.open) return nothing
    return html`
      <div class="l-vault-menu">
        ${
          this.showAllOption && !this.flat
            ? html`
                <button
                  type="button"
                  class="l-vault-row"
                  aria-current=${this.selectedVaultId === null ? 'true' : nothing}
                  @click=${() => this.select(null, null)}
                >
                  <laros-icon name="squares-four" size="15"></laros-icon>
                  <span class="l-vault-row-label">${this.allLabel}</span>
                </button>
              `
            : nothing
        }
        ${this.groups.map((group) => this.renderGroup(group))}
      </div>
    `
  }

  override render(): TemplateResult {
    const activeGroup = this.selectedVaultId
      ? (this.groups.find((g) => g.id === this.selectedVaultId) ?? null)
      : null
    const activeChild =
      activeGroup && this.selectedChildId
        ? (activeGroup.children.find((c) => c.id === this.selectedChildId) ?? null)
        : null

    const kicker = activeGroup ? activeGroup.name : 'Scope'
    const title = activeChild
      ? activeChild.name
      : activeGroup
        ? `All of ${activeGroup.name}`
        : this.allLabel

    return html`
      <div class="l-vault">
        <button
          type="button"
          class="l-vault-trigger"
          aria-expanded=${String(this.open)}
          aria-label="Switch vault"
          @click=${() => this.toggleOpen()}
        >
          ${
            activeGroup
              ? this.renderBadge(activeGroup)
              : html`<span class="l-vault-all-icon" aria-hidden="true"
                  ><laros-icon name="squares-four" size="17"></laros-icon
                ></span>`
          }
          <span class="l-vault-label">
            <span class="l-vault-kicker">${kicker}</span>
            <span class="l-vault-title">${title}</span>
          </span>
          <laros-icon
            class="l-vault-caret"
            name=${this.open ? 'caret-up' : 'caret-down'}
            size="15"
          ></laros-icon>
        </button>
        ${this.renderMenu()}
      </div>
    `
  }
}
