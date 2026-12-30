/**
 * Prop normalizer and Light-DOM `spreadProps` Lit directive for `@zag-js/*` widget connectors.
 */
import { Directive, directive, PartType, type ElementPart, type PartInfo } from 'lit/directive.js'

export type PropBag = Record<string, unknown>

const identity = (props: object): PropBag => props as PropBag

const styleNormalizer = Object.assign(identity, {} as Record<string, string | number | undefined>)

/** Identity prop normalizer matching `@zag-js/*` connector `normalizeProps` expectations. */
export const normalizeProps = {
  element: identity,
  button: identity,
  input: identity,
  label: identity,
  img: identity,
  output: identity,
  select: identity,
  textarea: identity,
  svg: identity,
  path: identity,
  rect: identity,
  circle: identity,
  style: styleNormalizer,
}

export type NormalizePropsFn = typeof normalizeProps
export type NormalizedPropTypes = { [K in keyof typeof normalizeProps]: PropBag }

const PROP_TO_ATTR: Readonly<Record<string, string>> = {
  className: 'class',
  htmlFor: 'for',
  tabIndex: 'tabindex',
  readOnly: 'readonly',
  autoComplete: 'autocomplete',
  autoFocus: 'autofocus',
  autoCapitalize: 'autocapitalize',
  autoCorrect: 'autocorrect',
  spellCheck: 'spellcheck',
  colSpan: 'colspan',
  rowSpan: 'rowspan',
  contentEditable: 'contenteditable',
}

const EVENT_ALIASES: Readonly<Record<string, string>> = {
  doubleclick: 'dblclick',
}

const NON_TEXT_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'file',
  'hidden',
  'button',
  'submit',
  'reset',
  'image',
])

const isEventKey = (key: string): boolean =>
  key.length > 2 && key.startsWith('on') && key.charCodeAt(2) >= 65 && key.charCodeAt(2) <= 90

function isTextLikeInput(el: Element): el is HTMLInputElement | HTMLTextAreaElement {
  if (typeof HTMLTextAreaElement !== 'undefined' && el instanceof HTMLTextAreaElement) return true
  if (typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT_TYPES.has(el.type)
  }
  return false
}

function eventNameOf(key: string, el: Element): string {
  const raw = key.slice(2).toLowerCase()
  if (raw === 'change' && isTextLikeInput(el)) return 'input'
  return EVENT_ALIASES[raw] ?? raw
}

function toCssProp(prop: string): string {
  return prop.startsWith('--') ? prop : prop.replaceAll(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`)
}

function applyStyleValue(el: HTMLElement, value: unknown, prev: unknown): void {
  if (typeof value === 'string') {
    el.setAttribute('style', value)
    return
  }
  if (!value || typeof value !== 'object') {
    el.removeAttribute('style')
    return
  }
  const nextObj = value as Record<string, unknown>
  if (prev && typeof prev === 'object') {
    for (const prop of Object.keys(prev as Record<string, unknown>)) {
      if (!(prop in nextObj)) el.style.removeProperty(toCssProp(prop))
    }
  }
  for (const [prop, val] of Object.entries(nextObj)) {
    const cssProp = toCssProp(prop)
    if (val === undefined || val === null || val === false) el.style.removeProperty(cssProp)
    else el.style.setProperty(cssProp, String(val))
  }
}

function removeSingleProp(el: Element, key: string, prev: unknown): void {
  if (isEventKey(key) && typeof prev === 'function') {
    el.removeEventListener(eventNameOf(key, el), prev as EventListener)
    return
  }
  if (key === 'style') {
    el.removeAttribute('style')
    return
  }
  if (
    key === 'defaultValue' &&
    ((typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement) ||
      (typeof HTMLTextAreaElement !== 'undefined' && el instanceof HTMLTextAreaElement))
  ) {
    el.defaultValue = ''
    el.value = ''
    return
  }
  el.removeAttribute(PROP_TO_ATTR[key] ?? key)
}

function applyEventProp(el: Element, key: string, value: unknown, prev: unknown): void {
  const name = eventNameOf(key, el)
  if (typeof prev === 'function') el.removeEventListener(name, prev as EventListener)
  if (typeof value === 'function') el.addEventListener(name, value as EventListener)
}

function applyAttributeValue(el: Element, attr: string, value: unknown): void {
  if (value === undefined || value === null || value === false) {
    el.removeAttribute(attr)
    return
  }
  if (value === true) {
    el.setAttribute(attr, attr.startsWith('aria-') || attr.startsWith('data-') ? 'true' : '')
    return
  }
  el.setAttribute(attr, String(value))
}

function isInputOrTextarea(el: Element): el is HTMLInputElement | HTMLTextAreaElement {
  return (
    (typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement) ||
    (typeof HTMLTextAreaElement !== 'undefined' && el instanceof HTMLTextAreaElement)
  )
}

function applySingleProp(el: Element, key: string, value: unknown, prev: unknown): void {
  if (isEventKey(key)) {
    applyEventProp(el, key, value, prev)
    return
  }
  if (key === 'style') {
    applyStyleValue(el as HTMLElement, value, prev)
    return
  }
  if (isInputOrTextarea(el) && (key === 'value' || key === 'defaultValue')) {
    const nextStr = value === undefined || value === null ? '' : String(value)
    if (key === 'defaultValue') el.defaultValue = nextStr
    if (el.value !== nextStr) el.value = nextStr
    return
  }
  if (
    typeof HTMLInputElement !== 'undefined' &&
    el instanceof HTMLInputElement &&
    key === 'checked'
  ) {
    el.checked = Boolean(value)
    return
  }
  applyAttributeValue(el, PROP_TO_ATTR[key] ?? key, value)
}

const appliedPropsMap = new WeakMap<Element, PropBag>()

function syncElementProps(el: Element, next: PropBag): void {
  const isFirstSync = !appliedPropsMap.has(el)
  const prev = appliedPropsMap.get(el) ?? {}
  for (const key of Object.keys(prev)) {
    if (!(key in next)) removeSingleProp(el, key, prev[key])
  }
  for (const [key, value] of Object.entries(next)) {
    if (isFirstSync || prev[key] !== value || (key === 'value' && isInputOrTextarea(el))) {
      applySingleProp(el, key, value, prev[key])
    }
  }
  appliedPropsMap.set(el, { ...next })
}

class SpreadPropsDirective extends Directive {
  constructor(partInfo: PartInfo) {
    super(partInfo)
    if (partInfo.type !== PartType.ELEMENT) {
      throw new Error('spreadProps() can only be used in element attribute position')
    }
  }

  override render(_props: PropBag): undefined {
    return undefined
  }

  override update(part: ElementPart, [props]: [PropBag]): undefined {
    syncElementProps(part.element, props)
    return undefined
  }
}

/** Lit element directive that applies Zag prop bags (attrs, properties, listeners) onto Light-DOM nodes. */
export const spreadProps = directive(SpreadPropsDirective)
