/**
 * Layout, scroll, resizable, carousel, sidebar, and direction primitives.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagCarousel, zagScrollArea, zagSplitter } from '../zag.ts'
import type { LarosOrientation } from './surfaces.ts'

export interface LarosResizablePanel {
  id: string
  label?: string
  content?: string
  minSize?: number
  maxSize?: number
  collapsible?: boolean
  collapsedSize?: number
}

export interface LarosResizeDetail {
  size: number[]
  resizeTriggerId: string | null
  layout: string
}

export interface LarosCarouselSlide {
  id?: string
  title?: string
  description?: string
  content?: string
}

export interface LarosSlideChangeDetail {
  page: number
  pageSnapPoint: number
}

export interface LarosSidebarItem {
  id: string
  label: string
  href?: string
  icon?: string
  active?: boolean
}

export interface LarosSidebarToggleDetail {
  open: boolean
}

export interface LarosSidebarNavigateDetail {
  id: string
  href?: string
  label: string
}

export interface LarosFooterLink {
  label: string
  href: string
  external?: boolean
  badge?: string
}

export interface LarosFooterSection {
  heading: string
  links: ReadonlyArray<LarosFooterLink>
}

export interface LarosFooterSocial {
  label: string
  href: string
  icon: string
  external?: boolean
}

function isExternalHref(href: string, explicit?: boolean): boolean {
  if (explicit !== undefined) return explicit
  return /^https?:\/\//i.test(href)
}

/** Scrollable container with styled scrollbar tracks backed by `@zag-js/scroll-area`. */
export class LarosScrollAreaElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    orientation: { type: String, reflect: true },
    maxHeight: { type: String, attribute: 'max-height' },
    body: { attribute: false },
  }

  declare orientation: LarosOrientation | 'both'
  declare maxHeight: string
  declare body: unknown

  private readonly zag: { readonly api: ReturnType<typeof zagScrollArea.connect> }

  constructor() {
    super()
    this.orientation = 'vertical'
    this.maxHeight = ''
    this.body = undefined
    this.zag = this.useZag(
      zagScrollArea.machine,
      () => ({ id: this.id || undefined }),
      (service, normalize) =>
        zagScrollArea.connect(service, normalize as Parameters<typeof zagScrollArea.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const showV = this.orientation === 'vertical' || this.orientation === 'both'
    const showH = this.orientation === 'horizontal' || this.orientation === 'both'
    const vpStyle = this.maxHeight ? `max-height: ${this.maxHeight}` : ''
    return html`
      <div
        ${spreadProps(api.getRootProps())}
        class=${cx('l-scroll-area', `l-scroll-area--${this.orientation}`)}
        data-slot="scroll-area"
      >
        <div
          ${spreadProps(api.getViewportProps())}
          class="l-scroll-viewport"
          style=${vpStyle}
          data-slot="scroll-viewport"
        >
          <div ${spreadProps(api.getContentProps())} class="l-scroll-content">
            ${this.body ?? nothing}
          </div>
        </div>
        ${
          showV
            ? html`<div
                ${spreadProps(api.getScrollbarProps({ orientation: 'vertical' }))}
                class="l-scrollbar l-scrollbar--vertical"
              >
                <div
                  ${spreadProps(api.getThumbProps({ orientation: 'vertical' }))}
                  class="l-scrollbar-thumb"
                ></div>
              </div>`
            : nothing
        }
        ${
          showH
            ? html`<div
                ${spreadProps(api.getScrollbarProps({ orientation: 'horizontal' }))}
                class="l-scrollbar l-scrollbar--horizontal"
              >
                <div
                  ${spreadProps(api.getThumbProps({ orientation: 'horizontal' }))}
                  class="l-scrollbar-thumb"
                ></div>
              </div>`
            : nothing
        }
      </div>
    `
  }
}

/** Resizable split-panel group powered by `@zag-js/splitter`. */
export class LarosResizableElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    panels: { attribute: false },
    orientation: { type: String, reflect: true },
    defaultSize: { attribute: false },
  }

  declare panels: LarosResizablePanel[]
  declare orientation: LarosOrientation
  declare defaultSize: number[]

  private readonly zag: { readonly api: ReturnType<typeof zagSplitter.connect> }

  constructor() {
    super()
    this.panels = []
    this.orientation = 'horizontal'
    this.defaultSize = []
    this.zag = this.useZag(
      zagSplitter.machine,
      () => ({
        id: this.id || undefined,
        orientation:
          this.orientation === 'vertical' ? ('vertical' as const) : ('horizontal' as const),
        panels: (Array.isArray(this.panels) ? this.panels : []).map((panel) => ({
          id: panel.id,
          minSize: panel.minSize,
          maxSize: panel.maxSize,
          collapsible: panel.collapsible,
          collapsedSize: panel.collapsedSize,
        })),
        defaultSize:
          Array.isArray(this.defaultSize) && this.defaultSize.length > 0
            ? this.defaultSize
            : undefined,
        onResize: (details) => {
          this.emit<LarosResizeDetail>('laros-resize', {
            size: details.size,
            resizeTriggerId: details.resizeTriggerId,
            layout: details.layout,
          })
        },
      }),
      (service, normalize) =>
        zagSplitter.connect(service, normalize as Parameters<typeof zagSplitter.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const list = Array.isArray(this.panels) ? this.panels : []
    return html`
      <div
        ${spreadProps(api.getRootProps())}
        class=${cx('l-resizable', `l-resizable--${this.orientation}`)}
        data-slot="resizable"
      >
        ${list.map((panel, index) => {
          const next = list[index + 1]
          const triggerId = next ? (`${panel.id}:${next.id}` as `${string}:${string}`) : null
          return html`
            <div
              ${spreadProps(api.getPanelProps({ id: panel.id }))}
              class="l-resizable-panel"
              data-slot="resizable-panel"
              data-panel-id=${panel.id}
            >
              ${panel.label ? html`<div class="l-resizable-label">${panel.label}</div>` : nothing}
              ${panel.content ? html`<div class="l-resizable-content">${panel.content}</div>` : nothing}
            </div>
            ${
              triggerId
                ? html`<div
                    ${spreadProps(api.getResizeTriggerProps({ id: triggerId }))}
                    class="l-resizable-handle"
                    data-slot="resizable-handle"
                  >
                    <div
                      ${spreadProps(api.getResizeTriggerIndicator({ id: triggerId }))}
                      class="l-resizable-indicator"
                    ></div>
                  </div>`
                : nothing
            }
          `
        })}
      </div>
    `
  }
}

/** Slide carousel backed by `@zag-js/carousel`. */
export class LarosCarouselElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    slides: { attribute: false },
    orientation: { type: String, reflect: true },
    loop: { type: Boolean, reflect: true },
  }

  declare slides: LarosCarouselSlide[]
  declare orientation: LarosOrientation
  declare loop: boolean

  private readonly zag: { readonly api: ReturnType<typeof zagCarousel.connect> }

  constructor() {
    super()
    this.slides = []
    this.orientation = 'horizontal'
    this.loop = false
    this.zag = this.useZag(
      zagCarousel.machine,
      () => ({
        id: this.id || undefined,
        slideCount: Array.isArray(this.slides) ? Math.max(1, this.slides.length) : 1,
        orientation:
          this.orientation === 'vertical' ? ('vertical' as const) : ('horizontal' as const),
        loop: this.loop,
        onPageChange: (details) => {
          this.emit<LarosSlideChangeDetail>('laros-slide-change', {
            page: details.page,
            pageSnapPoint: details.pageSnapPoint,
          })
        },
      }),
      (service, normalize) =>
        zagCarousel.connect(service, normalize as Parameters<typeof zagCarousel.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const list = Array.isArray(this.slides) ? this.slides : []
    const prevIcon = this.orientation === 'vertical' ? 'caret-up' : 'caret-left'
    const nextIcon = this.orientation === 'vertical' ? 'caret-down' : 'caret-right'
    return html`
      <div
        ${spreadProps(api.getRootProps())}
        class=${cx('l-carousel', `l-carousel--${this.orientation}`)}
        data-slot="carousel"
      >
        <div ${spreadProps(api.getControlProps())} class="l-carousel-controls">
          <button ${spreadProps(api.getPrevTriggerProps())} type="button" class="l-carousel-btn">
            <laros-icon name=${prevIcon} size="14"></laros-icon>
          </button>
          <span class="l-carousel-status tabular-nums">
            ${list.length > 0 ? `${api.page + 1} / ${list.length}` : '0 / 0'}
          </span>
          <button ${spreadProps(api.getNextTriggerProps())} type="button" class="l-carousel-btn">
            <laros-icon name=${nextIcon} size="14"></laros-icon>
          </button>
        </div>
        <div ${spreadProps(api.getItemGroupProps())} class="l-carousel-track">
          ${list.map(
            (slide, index) => html`
              <div
                ${spreadProps(api.getItemProps({ index }))}
                class="l-carousel-slide"
                data-slot="carousel-slide"
                data-active=${api.page === index ? 'true' : 'false'}
              >
                ${slide.title ? html`<div class="l-carousel-slide-title">${slide.title}</div>` : nothing}
                ${
                  slide.description
                    ? html`<p class="l-carousel-slide-desc">${slide.description}</p>`
                    : nothing
                }
                ${slide.content ? html`<div>${slide.content}</div>` : nothing}
              </div>
            `,
          )}
        </div>
        ${
          list.length > 1
            ? html`<div ${spreadProps(api.getIndicatorGroupProps())} class="l-carousel-indicators">
                ${list.map(
                  (_, index) =>
                    html`<button
                      ${spreadProps(api.getIndicatorProps({ index }))}
                      type="button"
                      class="l-carousel-indicator"
                    ></button>`,
                )}
              </div>`
            : nothing
        }
      </div>
    `
  }
}

/** Collapsible navigation sidebar emitting toggle and navigate events. */
export class LarosSidebarElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    open: { type: Boolean, reflect: true },
    collapsible: { type: Boolean, reflect: true },
    heading: { type: String },
    items: { attribute: false },
  }

  declare open: boolean
  declare collapsible: boolean
  declare heading: string
  declare items: LarosSidebarItem[]

  constructor() {
    super()
    this.open = true
    this.collapsible = true
    this.heading = ''
    this.items = []
  }

  private handleToggle(): void {
    this.open = !this.open
    this.emit<LarosSidebarToggleDetail>('laros-sidebar-toggle', { open: this.open })
  }

  private handleSelect(item: LarosSidebarItem): void {
    this.emit<LarosSidebarNavigateDetail>('laros-navigate', {
      id: item.id,
      href: item.href,
      label: item.label,
    })
  }

  override render(): TemplateResult {
    const list = Array.isArray(this.items) ? this.items : []
    return html`
      <aside
        class=${cx('l-sidebar', !this.open && 'l-sidebar--collapsed')}
        data-slot="sidebar"
        data-open=${this.open ? 'true' : 'false'}
      >
        <div class="l-sidebar-header">
          ${
            this.open && this.heading
              ? html`<span class="l-sidebar-heading">${this.heading}</span>`
              : nothing
          }
          ${
            this.collapsible
              ? html`<button
                  type="button"
                  class="l-sidebar-toggle"
                  aria-expanded=${this.open ? 'true' : 'false'}
                  aria-label=${this.open ? 'Collapse sidebar' : 'Expand sidebar'}
                  @click=${() => this.handleToggle()}
                >
                  <laros-icon
                    name=${this.open ? 'caret-left' : 'caret-right'}
                    size="14"
                  ></laros-icon>
                </button>`
              : nothing
          }
        </div>
        ${
          this.open
            ? html`<nav class="l-sidebar-nav" aria-label=${this.heading || 'Sidebar navigation'}>
                ${list.map((item) =>
                  item.href
                    ? html`<a
                        class=${cx('l-sidebar-item', item.active && 'l-sidebar-item--active')}
                        href=${item.href}
                        aria-current=${item.active ? 'page' : nothing}
                        @click=${() => this.handleSelect(item)}
                      >
                        ${item.icon ? html`<laros-icon name=${item.icon} size="14"></laros-icon>` : nothing}
                        <span>${item.label}</span>
                      </a>`
                    : html`<button
                        type="button"
                        class=${cx('l-sidebar-item', item.active && 'l-sidebar-item--active')}
                        aria-current=${item.active ? 'page' : nothing}
                        @click=${() => this.handleSelect(item)}
                      >
                        ${item.icon ? html`<laros-icon name=${item.icon} size="14"></laros-icon>` : nothing}
                        <span>${item.label}</span>
                      </button>`,
                )}
              </nav>`
            : nothing
        }
      </aside>
    `
  }
}

/** Text direction wrapper reflecting `ltr` or `rtl` on the host element. */
export class LarosDirectionElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    dir: { type: String, reflect: true },
  }

  declare dir: 'ltr' | 'rtl'

  constructor() {
    super()
    this.dir = 'ltr'
  }

  override render(): TemplateResult {
    const resolved = this.dir === 'rtl' ? 'rtl' : 'ltr'
    return html`<div class="l-direction" data-slot="direction" dir=${resolved}></div>`
  }
}

/** Structured site footer with brand block, link sections, legal links, socials, and copyright bar. */
export class LarosFooterElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    brand: { type: String },
    brandHref: { type: String, attribute: 'brand-href' },
    tagline: { type: String },
    copyright: { type: String },
    showStamp: { type: Boolean, attribute: 'show-stamp', reflect: true },
    sections: { attribute: false },
    legal: { attribute: false },
    socials: { attribute: false },
  }

  declare brand: string
  declare brandHref: string
  declare tagline: string
  declare copyright: string
  declare showStamp: boolean
  declare sections: ReadonlyArray<LarosFooterSection>
  declare legal: ReadonlyArray<LarosFooterLink>
  declare socials: ReadonlyArray<LarosFooterSocial>

  constructor() {
    super()
    this.brand = ''
    this.brandHref = '/'
    this.tagline = ''
    this.copyright = ''
    this.showStamp = false
    this.sections = []
    this.legal = []
    this.socials = []
  }

  private renderLink(link: LarosFooterLink, className: string): TemplateResult {
    const external = isExternalHref(link.href, link.external)
    return html`<a
      class=${className}
      href=${link.href}
      target=${external ? '_blank' : nothing}
      rel=${external ? 'noopener noreferrer' : nothing}
    >
      <span>${link.label}</span>
      ${link.badge ? html`<span class="l-footer-badge">${link.badge}</span>` : nothing}
    </a>`
  }

  override render(): TemplateResult {
    const sectionList = Array.isArray(this.sections) ? this.sections : []
    const legalList = Array.isArray(this.legal) ? this.legal : []
    const socialList = Array.isArray(this.socials) ? this.socials : []
    const hasBrand = Boolean(this.brand || this.showStamp || this.tagline)
    const hasMain = hasBrand || sectionList.length > 0
    const hasBottom = Boolean(this.copyright || legalList.length > 0 || socialList.length > 0)

    return html`
      <footer class="l-footer" data-slot="footer">
        <div class="l-footer-inner">
          ${
            hasMain
              ? html`<div class="l-footer-main">
                  ${
                    hasBrand
                      ? html`<div class="l-footer-brand-col">
                          ${
                            this.brand || this.showStamp
                              ? html`<a class="l-footer-brand" href=${this.brandHref || '/'}>
                                  ${
                                    this.showStamp
                                      ? html`<laros-stamp
                                          product=${this.product}
                                          size="20"
                                        ></laros-stamp>`
                                      : nothing
                                  }
                                  ${
                                    this.brand
                                      ? html`<span class="l-footer-brand-name">${this.brand}</span>`
                                      : nothing
                                  }
                                </a>`
                              : nothing
                          }
                          ${
                            this.tagline
                              ? html`<p class="l-footer-tagline">${this.tagline}</p>`
                              : nothing
                          }
                        </div>`
                      : nothing
                  }
                  ${
                    sectionList.length > 0
                      ? html`<div class="l-footer-sections">
                          ${sectionList.map(
                            (section) => html`<nav
                              class="l-footer-section"
                              aria-label=${section.heading}
                            >
                              <h2 class="l-footer-heading">${section.heading}</h2>
                              <ul class="l-footer-links">
                                ${(Array.isArray(section.links) ? section.links : []).map(
                                  (link: LarosFooterLink) =>
                                    html`<li>${this.renderLink(link, 'l-footer-link')}</li>`,
                                )}
                              </ul>
                            </nav>`,
                          )}
                        </div>`
                      : nothing
                  }
                </div>`
              : nothing
          }
          ${
            hasBottom
              ? html`<div class=${cx('l-footer-bottom', !hasMain && 'l-footer-bottom--solo')}>
                  <div class="l-footer-meta">
                    ${
                      this.copyright
                        ? html`<span class="l-footer-copyright">${this.copyright}</span>`
                        : nothing
                    }
                    ${
                      legalList.length > 0
                        ? html`<nav class="l-footer-legal" aria-label="Legal">
                            ${legalList.map((link) => this.renderLink(link, 'l-footer-legal-link'))}
                          </nav>`
                        : nothing
                    }
                  </div>
                  ${
                    socialList.length > 0
                      ? html`<div class="l-footer-socials">
                          ${socialList.map((social) => {
                            const external = isExternalHref(social.href, social.external)
                            return html`<a
                              class="l-footer-social"
                              href=${social.href}
                              aria-label=${social.label}
                              title=${social.label}
                              target=${external ? '_blank' : nothing}
                              rel=${external ? 'noopener noreferrer' : nothing}
                            >
                              <laros-icon name=${social.icon} size="16"></laros-icon>
                            </a>`
                          })}
                        </div>`
                      : nothing
                  }
                </div>`
              : nothing
          }
        </div>
      </footer>
    `
  }
}
