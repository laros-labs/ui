/**
 * Surface, status, avatar, aspect-ratio, and separator primitives for `@laros/ui/primitives`.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { spreadProps } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagAvatar } from '../zag.ts'

export type LarosCardVariant = 'default' | 'muted' | 'ruled'
export type LarosAlertVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive'
export type LarosBadgeVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'destructive'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
export type LarosAvatarSize = 'sm' | 'nav' | 'md' | 'lg'
type LarosAvatarVariant = 'default' | 'solid'
type LarosAvatarShape = 'circle' | 'square'
export type LarosOrientation = 'horizontal' | 'vertical'

export interface LarosAvatarItem {
  src?: string
  alt?: string
  fallback: string
}

const ALERT_ICON: Readonly<Record<LarosAlertVariant, string>> = {
  default: 'warning-circle',
  info: 'warning-circle',
  success: 'check-circle',
  warning: 'warning-circle',
  destructive: 'warning-circle',
}

function parseRatio(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return '16 / 9'
  const slash = trimmed.split('/')
  if (slash.length === 2) {
    const w = Number(slash[0])
    const h = Number(slash[1])
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) return `${w} / ${h}`
  }
  const single = Number(trimmed)
  if (Number.isFinite(single) && single > 0) return `${single}`
  return '16 / 9'
}

/** Framed surface card with optional heading, description, body content, and footer. */
export class LarosCardElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    heading: { type: String },
    description: { type: String },
    footer: { type: String },
    variant: { type: String, reflect: true },
    body: { attribute: false },
  }

  declare heading: string
  declare description: string
  declare footer: string
  declare variant: LarosCardVariant
  declare body: unknown

  constructor() {
    super()
    this.heading = ''
    this.description = ''
    this.footer = ''
    this.variant = 'default'
    this.body = undefined
  }

  override render(): TemplateResult {
    const hasHeader = this.heading.length > 0 || this.description.length > 0
    return html`
      <article class=${cx('l-card', `l-card--${this.variant}`)} data-slot="card">
        ${
          hasHeader
            ? html`
                <header class="l-card-header" data-slot="card-header">
                  ${this.heading ? html`<h3 class="l-card-heading">${this.heading}</h3>` : nothing}
                  ${
                    this.description
                      ? html`<p class="l-card-description">${this.description}</p>`
                      : nothing
                  }
                </header>
              `
            : nothing
        }
        ${
          this.body !== undefined
            ? html`<div class="l-card-body" data-slot="card-body">${this.body}</div>`
            : nothing
        }
        ${
          this.footer
            ? html`<footer class="l-card-footer" data-slot="card-footer">${this.footer}</footer>`
            : nothing
        }
      </article>
    `
  }
}

/** Inline alert banner with semantic role and variant accent border. */
export class LarosAlertElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    variant: { type: String, reflect: true },
    title: { type: String },
    description: { type: String },
    role: { type: String, reflect: true },
  }

  declare variant: LarosAlertVariant
  declare title: string
  declare description: string
  declare role: string

  constructor() {
    super()
    this.variant = 'default'
    this.title = ''
    this.description = ''
    this.role = 'status'
  }

  override render(): TemplateResult {
    const effectiveRole =
      this.role ||
      (this.variant === 'warning' || this.variant === 'destructive' ? 'alert' : 'status')
    const iconName = ALERT_ICON[this.variant] ?? 'warning-circle'
    return html`
      <div
        class=${cx('l-alert', `l-alert--${this.variant}`)}
        role=${effectiveRole}
        data-slot="alert"
        data-variant=${this.variant}
      >
        <span class="l-alert-icon" aria-hidden="true">
          <laros-icon name=${iconName} size="16"></laros-icon>
        </span>
        <div class="l-alert-body">
          ${this.title ? html`<div class="l-alert-title">${this.title}</div>` : nothing}
          ${
            this.description
              ? html`<div class="l-alert-description">${this.description}</div>`
              : nothing
          }
        </div>
      </div>
    `
  }
}

/** Compact rectangular status badge with 0–4px radius and tabular numeral support. */
export class LarosBadgeElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    variant: { type: String, reflect: true },
    label: { type: String },
  }

  declare variant: LarosBadgeVariant
  declare label: string

  constructor() {
    super()
    this.variant = 'default'
    this.label = ''
  }

  override render(): TemplateResult {
    return html`
      <span
        class=${cx('l-badge', `l-badge--${this.variant}`)}
        data-slot="badge"
        data-variant=${this.variant}
      >
        ${this.label}
      </span>
    `
  }
}

/** Circular (or square) avatar backed by `@zag-js/avatar` for image/fallback transitions. */
export class LarosAvatarElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    src: { type: String },
    alt: { type: String },
    fallback: { type: String },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    variant: { type: String, reflect: true },
  }

  declare src: string
  declare alt: string
  declare fallback: string
  declare size: LarosAvatarSize
  declare shape: LarosAvatarShape
  declare variant: LarosAvatarVariant

  private readonly zag: { readonly api: ReturnType<typeof zagAvatar.connect> }

  constructor() {
    super()
    this.src = ''
    this.alt = ''
    this.fallback = ''
    this.size = 'md'
    this.shape = 'circle'
    this.variant = 'default'
    this.zag = this.useZag(
      zagAvatar.machine,
      () => ({ id: this.id || undefined }),
      (service, normalize) =>
        zagAvatar.connect(service, normalize as Parameters<typeof zagAvatar.connect>[1]),
    )
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('src') && changed.get('src') !== undefined) {
      if (this.src) this.zag.api.setSrc(this.src)
      else this.zag.api.setError()
    }
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const initials = (this.fallback || this.alt || '?').slice(0, 2).toUpperCase()
    return html`
      <span
        ${spreadProps(api.getRootProps())}
        class=${cx(
          'l-avatar',
          `l-avatar--${this.size}`,
          `l-avatar--${this.shape}`,
          this.variant === 'solid' && 'l-avatar--solid',
        )}
        data-slot="avatar"
        data-size=${this.size}
        data-shape=${this.shape}
        data-variant=${this.variant}
      >
        <span
          ${spreadProps(api.getFallbackProps())}
          class="l-avatar-fallback"
          data-slot="avatar-fallback"
          >${initials}</span
        >
        ${
          this.src
            ? html`<img
                ${spreadProps(api.getImageProps())}
                class="l-avatar-image"
                data-slot="avatar-image"
                src=${this.src}
                alt=${this.alt}
              />`
            : nothing
        }
      </span>
    `
  }
}

/** Horizontal group of avatars with overflow counter badge. */
export class LarosAvatarGroupElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    max: { type: Number },
  }

  declare items: LarosAvatarItem[]
  declare max: number

  constructor() {
    super()
    this.items = []
    this.max = 4
  }

  override render(): TemplateResult {
    const list = Array.isArray(this.items) ? this.items : []
    const limit = Number.isFinite(this.max) && this.max > 0 ? Math.floor(this.max) : list.length
    const visible = list.slice(0, limit)
    const overflow = list.length - visible.length
    return html`
      <div class="l-avatar-group" data-slot="avatar-group" role="group">
        ${visible.map(
          (item) => html`
            <laros-avatar
              .src=${item.src ?? ''}
              .alt=${item.alt ?? ''}
              .fallback=${item.fallback}
              shape="circle"
              size="sm"
            ></laros-avatar>
          `,
        )}
        ${
          overflow > 0
            ? html`<span class="l-avatar-overflow tabular-nums" data-slot="avatar-overflow"
                >+${overflow}</span
              >`
            : nothing
        }
      </div>
    `
  }
}

/** Container enforcing a CSS `aspect-ratio` frame. */
export class LarosAspectRatioElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    ratio: { type: String },
  }

  declare ratio: string

  constructor() {
    super()
    this.ratio = '16/9'
  }

  override render(): TemplateResult {
    const aspect = parseRatio(this.ratio)
    return html`
      <div class="l-aspect-ratio" data-slot="aspect-ratio" style=${`aspect-ratio: ${aspect}`}></div>
    `
  }
}

/** Hairline rule separating content horizontally or vertically. */
export class LarosSeparatorElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    orientation: { type: String, reflect: true },
    decorative: { type: Boolean, reflect: true },
  }

  declare orientation: LarosOrientation
  declare decorative: boolean

  constructor() {
    super()
    this.orientation = 'horizontal'
    this.decorative = false
  }

  override render(): TemplateResult {
    const orient = this.orientation === 'vertical' ? 'vertical' : 'horizontal'
    return html`
      <div
        class=${cx('l-separator', `l-separator--${orient}`)}
        data-slot="separator"
        data-orientation=${orient}
        role=${this.decorative ? 'none' : 'separator'}
        aria-orientation=${this.decorative ? nothing : orient}
        aria-hidden=${this.decorative ? 'true' : nothing}
      ></div>
    `
  }
}
