/**
 * Pure streaming HTML document serializer with strict CSP hygiene (`script-src 'self'`).
 * Zero VM execution, zero `eval`, and rejects any inline `<script>` body or unsafe script URL.
 */
import type { LarosProduct, LarosTheme } from '../theme/index.ts'

export interface RenderDocumentOptions {
  readonly title: string
  readonly lang?: string
  readonly theme?: LarosTheme
  readonly product?: LarosProduct
  readonly stylesheets?: readonly string[]
  readonly scripts?: readonly string[]
  readonly body: string | Iterable<string> | AsyncIterable<string>
  readonly meta?: Readonly<Record<string, string>>
  readonly rejectInlineScripts?: boolean
}

const ENCODER = new TextEncoder()
const INLINE_SCRIPT_ERR = "Inline <script> elements are forbidden under script-src 'self'"
const SAFE_PATH_RE = /^(?:\/(?![/\\])|\.\/|\.\.\/)/
const SRC_ATTR_RE = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i
const SCRIPT_CLOSE_RE = /<\/script[\t\n\f\r ]*>/i

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function hasUnsafeUrlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code <= 0x20 || code === 0x7f || code === 0x5c) return true
  }
  return /\s/.test(value)
}

function assertSafeAssetUrl(url: string, label: string): string {
  const trimmed = url.trim()
  if (!SAFE_PATH_RE.test(trimmed) || hasUnsafeUrlChars(trimmed)) {
    throw new Error(`Unsafe ${label} URL "${url}": only relative or same-origin paths are allowed`)
  }
  return escapeHtml(trimmed)
}

function findTagEnd(input: string, start: number): number {
  let quote: string | undefined
  for (let i = start; i < input.length; i += 1) {
    const ch = input[i]
    if (quote) {
      if (ch === quote) quote = undefined
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '>') return i
  }
  return -1
}

function isScriptBoundary(ch: string): boolean {
  return (
    ch === '>' ||
    ch === '/' ||
    ch === ' ' ||
    ch === '\t' ||
    ch === '\n' ||
    ch === '\r' ||
    ch === '\f'
  )
}

function processScriptTag(attrs: string, body: string, rejectInline: boolean): string {
  const srcMatch = SRC_ATTR_RE.exec(attrs)
  if (!srcMatch || body.trim().length > 0) {
    if (rejectInline) throw new Error(INLINE_SCRIPT_ERR)
    return ''
  }
  const rawSrc = srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? ''
  if (rejectInline) {
    assertSafeAssetUrl(rawSrc, 'script')
  } else if (!SAFE_PATH_RE.test(rawSrc.trim()) || hasUnsafeUrlChars(rawSrc.trim())) {
    return ''
  }
  const cleanAttrs = attrs.trimEnd().endsWith('/') ? attrs.trimEnd().slice(0, -1) : attrs
  return `<script${cleanAttrs}></script>`
}

type OutsideStep =
  | { kind: 'wait'; out: string; rest: string }
  | { kind: 'emit'; out: string; rest: string }
  | { kind: 'self-close'; out: string; rest: string; attrs: string }
  | { kind: 'enter-script'; out: string; rest: string; attrs: string }

function stepOutsideScript(pending: string): OutsideStep {
  const lt = pending.indexOf('<')
  if (lt === -1) return { kind: 'emit', out: pending, rest: '' }
  const out = lt > 0 ? pending.slice(0, lt) : ''
  const afterLt = pending.slice(lt)
  const lowerPrefix = afterLt.slice(0, 7).toLowerCase()

  if (afterLt.length < 7) {
    return '<script'.startsWith(lowerPrefix)
      ? { kind: 'wait', out, rest: afterLt }
      : { kind: 'emit', out: `${out}<`, rest: afterLt.slice(1) }
  }
  if (lowerPrefix !== '<script') {
    return { kind: 'emit', out: `${out}<`, rest: afterLt.slice(1) }
  }
  if (afterLt.length === 7) return { kind: 'wait', out, rest: afterLt }
  if (!isScriptBoundary(afterLt[7] ?? '')) {
    return { kind: 'emit', out: `${out}${afterLt.slice(0, 7)}`, rest: afterLt.slice(7) }
  }

  const gt = findTagEnd(afterLt, 7)
  if (gt === -1) return { kind: 'wait', out, rest: afterLt }
  const attrs = afterLt.slice(7, gt)
  const rest = afterLt.slice(gt + 1)
  return attrs.trimEnd().endsWith('/')
    ? { kind: 'self-close', out, rest, attrs }
    : { kind: 'enter-script', out, rest, attrs }
}

function createScriptSanitizer(rejectInline: boolean): {
  push: (chunk: string) => string
  flush: () => string
} {
  let pending = ''
  let inScript = false
  let scriptAttrs = ''
  let scriptBody = ''

  const drain = (): string => {
    let out = ''
    while (pending.length > 0) {
      if (inScript) {
        const closeMatch = SCRIPT_CLOSE_RE.exec(pending)
        if (!closeMatch) break
        scriptBody += pending.slice(0, closeMatch.index)
        pending = pending.slice(closeMatch.index + closeMatch[0].length)
        out += processScriptTag(scriptAttrs, scriptBody, rejectInline)
        inScript = false
        scriptAttrs = ''
        scriptBody = ''
        continue
      }

      const step = stepOutsideScript(pending)
      out += step.out
      pending = step.rest
      if (step.kind === 'wait') break
      if (step.kind === 'self-close') out += processScriptTag(step.attrs, '', rejectInline)
      if (step.kind === 'enter-script') {
        inScript = true
        scriptAttrs = step.attrs
        scriptBody = ''
      }
    }
    return out
  }

  return {
    push(chunk: string): string {
      pending += chunk
      return drain()
    },
    flush(): string {
      if (inScript) {
        inScript = false
        scriptAttrs = ''
        scriptBody = ''
        if (rejectInline) throw new Error(INLINE_SCRIPT_ERR)
        return ''
      }
      if (pending.length > 0) {
        const lower = pending.toLowerCase()
        const isPartialScriptOpen =
          (lower.startsWith('<script') &&
            (lower.length === 7 || isScriptBoundary(lower[7] ?? ''))) ||
          (lower.length < 7 && '<script'.startsWith(lower))
        if (isPartialScriptOpen) {
          pending = ''
          if (rejectInline) throw new Error(INLINE_SCRIPT_ERR)
          return ''
        }
      }
      const rest = pending
      pending = ''
      return rest
    },
  }
}

function renderHead(options: RenderDocumentOptions): string {
  const metaTags = Object.entries(options.meta ?? {}).map(
    ([name, content]) => `<meta name="${escapeHtml(name)}" content="${escapeHtml(content)}">`,
  )
  const styleTags = (options.stylesheets ?? []).map(
    (href) => `<link rel="stylesheet" href="${assertSafeAssetUrl(href, 'stylesheet')}">`,
  )
  const scriptTags = (options.scripts ?? []).map(
    (src) => `<script type="module" src="${assertSafeAssetUrl(src, 'script')}"></script>`,
  )
  const lang = escapeHtml(options.lang ?? 'en')
  const themeAttr = options.theme ? ` data-theme="${escapeHtml(options.theme)}"` : ''
  const productAttr = options.product ? ` data-product="${escapeHtml(options.product)}"` : ''
  return [
    '<!doctype html>',
    `<html lang="${lang}"${themeAttr}${productAttr}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(options.title)}</title>`,
    ...metaTags,
    ...styleTags,
    ...scriptTags,
    '</head>',
    '<body>',
  ].join('\n')
}

async function* bodyChunksOf(body: RenderDocumentOptions['body']): AsyncGenerator<string> {
  if (typeof body === 'string') {
    yield body
    return
  }
  if (Symbol.asyncIterator in body) {
    for await (const chunk of body) yield chunk
    return
  }
  for (const chunk of body) yield chunk
}

/** Streams a complete HTML5 document without inline scripts, safe for `script-src 'self'`. */
export function renderDocumentStream(options: RenderDocumentOptions): ReadableStream<Uint8Array> {
  const sanitizer = createScriptSanitizer(options.rejectInlineScripts ?? true)
  const head = renderHead(options)
  const iterator = bodyChunksOf(options.body)

  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(ENCODER.encode(`${head}\n`))
    },
    async pull(controller) {
      try {
        while (true) {
          const next = await iterator.next()
          if (next.done) {
            const tail = sanitizer.flush()
            if (tail.length > 0) controller.enqueue(ENCODER.encode(tail))
            controller.enqueue(ENCODER.encode('\n</body>\n</html>\n'))
            controller.close()
            return
          }
          const safe = sanitizer.push(next.value)
          if (safe.length > 0) {
            controller.enqueue(ENCODER.encode(safe))
            return
          }
        }
      } catch (error) {
        controller.error(error)
      }
    },
  })
}
