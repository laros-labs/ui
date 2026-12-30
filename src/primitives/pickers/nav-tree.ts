/**
 * Navigation, questionnaire, and tree primitives:
 * `<laros-breadcrumb>`, `<laros-navigation-menu>`, `<laros-questionnaire>`, and `<laros-tree-view>`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps, type NormalizedPropTypes } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagNavigationMenu, zagTreeView } from '../zag.ts'
import type {
  LarosBreadcrumbItem,
  LarosNavMenuItem,
  LarosNavigateDetail,
  LarosQuestionnaireStep,
  LarosQuestionnaireSubmitDetail,
  LarosTreeExpandDetail,
  LarosTreeNode,
  LarosTreeSelectDetail,
} from './types.ts'

function buildTreeCollection(nodes: ReadonlyArray<LarosTreeNode> | undefined) {
  return zagTreeView.collection<LarosTreeNode>({
    nodeToValue: (node) => node.id,
    nodeToString: (node) => node.name,
    rootNode: {
      id: '__root__',
      name: '',
      children: nodes ? [...nodes] : [],
    },
  })
}

/** Accessible breadcrumb trail emitting `laros-navigate` on link clicks. */
export class LarosBreadcrumbElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    label: { type: String },
  }

  declare items: LarosBreadcrumbItem[]
  declare label: string

  constructor() {
    super()
    this.items = []
    this.label = 'Breadcrumb'
  }

  private handleClick(event: Event, item: LarosBreadcrumbItem, index: number): void {
    if (!item.href) return
    event.preventDefault()
    this.emit<LarosNavigateDetail>('laros-navigate', {
      href: item.href,
      label: item.label,
      index,
    })
  }

  override render(): TemplateResult {
    return html`
      <nav class="lp-breadcrumb" aria-label=${this.label}>
        <ol class="lp-breadcrumb-list">
          ${this.items.map((item, index) => {
            const isLast = index === this.items.length - 1
            const sep =
              index > 0
                ? html`<span class="lp-breadcrumb-sep" aria-hidden="true"
                    ><laros-icon name="caret-right" .size=${12}></laros-icon
                  ></span>`
                : nothing
            const body =
              isLast || !item.href
                ? html`<span class="lp-breadcrumb-current" aria-current=${isLast ? 'page' : nothing}
                    >${item.label}</span
                  >`
                : html`<a
                    class="lp-breadcrumb-link"
                    href="${item.href}"
                    @click=${(e: Event) => this.handleClick(e, item, index)}
                    >${item.label}</a
                  >`
            return html`<li class="lp-breadcrumb-item">${sep}${body}</li>`
          })}
        </ol>
      </nav>
    `
  }
}

/** Horizontal navigation menu with optional nested link panels powered by `@zag-js/navigation-menu`. */
export class LarosNavigationMenuElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    label: { type: String },
  }

  declare items: LarosNavMenuItem[]
  declare label: string

  private readonly zag: { readonly api: zagNavigationMenu.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.items = []
    this.label = 'Primary navigation'
    this.zag = this.useZag(
      zagNavigationMenu.machine,
      () => ({ orientation: 'horizontal' as const }),
      (service, normalize) =>
        zagNavigationMenu.connect(
          service,
          normalize as unknown as Parameters<typeof zagNavigationMenu.connect>[1],
        ),
    )
  }

  private handleNavigate(event: Event, href: string, label: string): void {
    event.preventDefault()
    this.emit<LarosNavigateDetail>('laros-navigate', { href, label })
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <nav class="lp-nav-menu" aria-label=${this.label} ${spreadProps(api.getRootProps())}>
        <ul class="lp-nav-list" ${spreadProps(api.getListProps())}>
          ${this.items.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0)
            return html`
              <li class="lp-nav-item" ${spreadProps(api.getItemProps({ value: item.id }))}>
                ${
                  hasChildren
                    ? html`
                        <button
                          class="lp-nav-trigger"
                          type="button"
                          ${spreadProps(api.getTriggerProps({ value: item.id }))}
                        >
                          <span>${item.label}</span>
                          <laros-icon name="caret-down" .size=${12}></laros-icon>
                        </button>
                        <div
                          class="lp-nav-content"
                          ${spreadProps(api.getContentProps({ value: item.id }))}
                        >
                          ${item.children!.map(
                            (child) => html`
                              <a
                                class="lp-nav-child-link"
                                href=${child.href}
                                ${spreadProps(api.getLinkProps({ value: item.id }))}
                                @click=${(event: Event) => this.handleNavigate(event, child.href, child.label)}
                              >
                                <span class="lp-nav-child-label">${child.label}</span>
                                ${
                                  child.description
                                    ? html`<span class="lp-nav-child-desc"
                                        >${child.description}</span
                                      >`
                                    : nothing
                                }
                              </a>
                            `,
                          )}
                        </div>
                      `
                    : html`
                        <a
                          class="lp-nav-link"
                          href=${item.href ?? '#'}
                          ${spreadProps(api.getLinkProps({ value: item.id }))}
                          @click=${(event: Event) => this.handleNavigate(event, item.href ?? '#', item.label)}
                        >
                          ${item.label}
                        </a>
                      `
                }
              </li>
            `
          })}
        </ul>
      </nav>
    `
  }
}

/** Multi-step choice or text prompt with Back, Next, and Submit actions. */
export class LarosQuestionnaireElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    steps: { attribute: false },
    answers: { attribute: false },
    stepIndex: { type: Number },
  }

  declare steps: LarosQuestionnaireStep[]
  declare answers: Record<string, string>
  declare stepIndex: number

  constructor() {
    super()
    this.steps = []
    this.answers = {}
    this.stepIndex = 0
  }

  private setAnswer(stepId: string, value: string): void {
    this.answers = { ...this.answers, [stepId]: value }
  }

  private currentStep(): LarosQuestionnaireStep | undefined {
    const clamped = Math.max(0, Math.min(this.stepIndex, Math.max(0, this.steps.length - 1)))
    return this.steps[clamped]
  }

  private canAdvance(step: LarosQuestionnaireStep): boolean {
    if (!step.required) return true
    return Boolean((this.answers[step.id] ?? '').trim())
  }

  private handleBack(): void {
    if (this.stepIndex > 0) this.stepIndex -= 1
  }

  private handleNext(): void {
    const step = this.currentStep()
    if (!step || !this.canAdvance(step)) return
    if (this.stepIndex < this.steps.length - 1) {
      this.stepIndex += 1
      return
    }
    this.emit<LarosQuestionnaireSubmitDetail>('laros-questionnaire-submit', {
      answers: { ...this.answers },
    })
  }

  override render(): TemplateResult {
    const total = this.steps.length
    const clamped = total > 0 ? Math.max(0, Math.min(this.stepIndex, total - 1)) : 0
    const step = this.steps[clamped]
    if (!step) return html`<div class="lp-questionnaire lp-empty">No steps.</div>`
    const currentValue = this.answers[step.id] ?? ''
    const isLast = clamped === total - 1
    const canProceed = this.canAdvance(step)
    return html`
      <div class="lp-questionnaire">
        <div class="lp-q-indicator">Step ${clamped + 1} of ${total}</div>
        <div class="lp-q-prompt">${step.prompt}</div>
        <div class="lp-q-body">
          ${
            (step.kind ?? step.type) === 'choice'
              ? html`
                  <div class="lp-q-options" role="radiogroup" aria-label=${step.prompt}>
                    ${(step.options ?? []).map((opt) => {
                      const selected = currentValue === opt.value
                      return html`
                        <label class=${cx('lp-q-option', selected && 'lp-q-option--selected')}>
                          <input
                            type="radio"
                            name=${`q-${step.id}`}
                            .value=${opt.value}
                            .checked=${selected}
                            @change=${() => this.setAnswer(step.id, opt.value)}
                          />
                          <span>${opt.label}</span>
                        </label>
                      `
                    })}
                  </div>
                `
              : html`
                  <input
                    class="lp-q-text"
                    type="text"
                    placeholder=${step.placeholder ?? 'Your answer…'}
                    .value=${currentValue}
                    @input=${(event: Event) =>
                      this.setAnswer(step.id, (event.target as HTMLInputElement).value)}
                  />
                `
          }
        </div>
        <div class="lp-q-actions">
          <button
            class="lp-btn"
            type="button"
            ?disabled=${clamped === 0}
            @click=${() => this.handleBack()}
          >
            Back
          </button>
          <button
            class="lp-btn lp-btn--primary"
            type="button"
            ?disabled=${!canProceed}
            @click=${() => this.handleNext()}
          >
            ${isLast ? 'Submit' : 'Next'}
          </button>
        </div>
      </div>
    `
  }
}

/** Hierarchical tree view powered by `@zag-js/tree-view`. */
export class LarosTreeViewElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    nodes: { attribute: false },
    expandedIds: { attribute: false },
    selectedIds: { attribute: false },
    label: { type: String },
  }

  declare nodes: LarosTreeNode[]
  declare expandedIds: string[]
  declare selectedIds: string[]
  declare label: string

  private cachedNodes: LarosTreeNode[] | undefined
  private cachedCollection = buildTreeCollection([])

  private readonly zag: { readonly api: zagTreeView.Api<NormalizedPropTypes, LarosTreeNode> }

  constructor() {
    super()
    this.nodes = []
    this.expandedIds = []
    this.selectedIds = []
    this.label = 'Tree'
    this.zag = this.useZag(
      zagTreeView.machine,
      () => ({
        collection: this.currentCollection(),
        expandedValue: this.expandedIds,
        selectedValue: this.selectedIds,
        onExpandedChange: (details) => {
          this.expandedIds = details.expandedValue
          this.emit<LarosTreeExpandDetail>('laros-tree-expand', {
            expandedIds: details.expandedValue,
          })
        },
        onSelectionChange: (details) => {
          this.selectedIds = details.selectedValue
          this.emit<LarosTreeSelectDetail>('laros-tree-select', {
            selectedIds: details.selectedValue,
          })
        },
      }),
      (service, normalize) =>
        zagTreeView.connect<NormalizedPropTypes, LarosTreeNode>(
          service,
          normalize as unknown as Parameters<
            typeof zagTreeView.connect<NormalizedPropTypes, LarosTreeNode>
          >[1],
        ),
    )
  }

  private currentCollection() {
    if (this.cachedNodes !== this.nodes) {
      this.cachedNodes = this.nodes
      this.cachedCollection = buildTreeCollection(this.nodes)
    }
    return this.cachedCollection
  }

  private renderStaticNode(node: LarosTreeNode, indexPath: number[]): TemplateResult {
    const expanded = this.expandedIds.includes(node.id)
    const selected = this.selectedIds.includes(node.id)
    if (node.children && node.children.length > 0) {
      return html`<div
        class="lp-tree-branch"
        role="treeitem"
        aria-expanded=${expanded ? 'true' : 'false'}
      >
        <div class="lp-tree-row">
          <span class=${cx('lp-tree-caret', expanded && 'lp-tree-caret--open')}
            ><laros-icon name="caret-right" .size=${12}></laros-icon
          ></span>
          <laros-icon name=${expanded ? 'folder-open' : 'folder'} .size=${14}></laros-icon>
          <span class="lp-tree-label">${node.name}</span>
        </div>
        <div class="lp-tree-children" ?hidden=${!expanded} role="group">
          ${node.children.map((child, idx) => this.renderStaticNode(child, [...indexPath, idx]))}
        </div>
      </div>`
    }
    return html`<div
      class=${cx('lp-tree-item', selected && 'lp-tree-item--selected')}
      role="treeitem"
      aria-selected=${selected ? 'true' : 'false'}
    >
      <laros-icon name="file" .size=${14}></laros-icon
      ><span class="lp-tree-label">${node.name}</span>
    </div>`
  }

  private renderNode(
    api: zagTreeView.Api<NormalizedPropTypes, LarosTreeNode>,
    node: LarosTreeNode,
    indexPath: number[],
  ): TemplateResult {
    if (!this.isConnected) return this.renderStaticNode(node, indexPath)
    const nodeProps = { node, indexPath }
    const state = api.getNodeState(nodeProps)
    if (node.children && node.children.length > 0) {
      return html`
        <div class="lp-tree-branch" ${spreadProps(api.getBranchProps(nodeProps))}>
          <div class="lp-tree-row" ${spreadProps(api.getBranchControlProps(nodeProps))}>
            <span
              class=${cx('lp-tree-caret', state.expanded && 'lp-tree-caret--open')}
              ${spreadProps(api.getBranchIndicatorProps(nodeProps))}
            >
              <laros-icon name="caret-right" .size=${12}></laros-icon>
            </span>
            <laros-icon name=${state.expanded ? 'folder-open' : 'folder'} .size=${14}></laros-icon>
            <span class="lp-tree-label" ${spreadProps(api.getBranchTextProps(nodeProps))}>
              ${node.name}
            </span>
          </div>
          <div class="lp-tree-children" ${spreadProps(api.getBranchContentProps(nodeProps))}>
            ${node.children!.map((child, idx) => this.renderNode(api, child, [...indexPath, idx]))}
          </div>
        </div>
      `
    }
    return html`
      <div
        class=${cx('lp-tree-item', state.selected && 'lp-tree-item--selected')}
        ${spreadProps(api.getItemProps(nodeProps))}
      >
        <laros-icon name="file" .size=${14}></laros-icon>
        <span class="lp-tree-label" ${spreadProps(api.getItemTextProps(nodeProps))}>
          ${node.name}
        </span>
      </div>
    `
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const nodes = Array.isArray(this.nodes) ? this.nodes : []
    return html`
      <div class="lp-tree" ${spreadProps(api.getRootProps())}>
        ${
          this.label
            ? html`<label class="lp-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</label
              >`
            : nothing
        }
        <div class="lp-tree-list" ${spreadProps(api.getTreeProps())}>
          ${nodes.map((node, idx) => this.renderNode(api, node, [idx]))}
        </div>
      </div>
    `
  }
}
