/**
 * Minimal pure SVG path and compact number formatting helpers for sparklines and KPI stats.
 */

export type LarosChartCurve = 'linear' | 'step' | 'monotone'

interface LarosChartPoint {
  x: number
  y: number
}

function fmtCoord(n: number): string {
  return n.toFixed(1)
}

function buildSimpleSegments(points: ReadonlyArray<LarosChartPoint>, stepped: boolean): string {
  return points
    .slice(1)
    .map((p) =>
      stepped ? ` H ${fmtCoord(p.x)} V ${fmtCoord(p.y)}` : ` L ${fmtCoord(p.x)} ${fmtCoord(p.y)}`,
    )
    .join('')
}

function computeTangents(dx: ReadonlyArray<number>, slopes: ReadonlyArray<number>): number[] {
  const n = slopes.length + 1
  const tangents: number[] = []
  tangents.push(slopes[0] ?? 0)
  for (let i = 1; i < n - 1; i += 1) {
    const m0 = slopes[i - 1] ?? 0
    const m1 = slopes[i] ?? 0
    if (m0 * m1 <= 0) {
      tangents.push(0)
    } else {
      const h0 = dx[i - 1] ?? 1
      const h1 = dx[i] ?? 1
      tangents.push((3 * (h0 + h1)) / ((2 * h1 + h0) / m0 + (h1 + 2 * h0) / m1))
    }
  }
  tangents.push(slopes[slopes.length - 1] ?? 0)
  return tangents
}

function clampMonotoneTangents(slopes: ReadonlyArray<number>, tangents: number[]): void {
  for (let i = 0; i < slopes.length; i += 1) {
    const m = slopes[i] ?? 0
    if (m === 0) {
      tangents[i] = 0
      tangents[i + 1] = 0
      continue
    }
    const a = (tangents[i] ?? 0) / m
    const b = (tangents[i + 1] ?? 0) / m
    const h = a * a + b * b
    if (h > 9) {
      const t = 3 / Math.sqrt(h)
      tangents[i] = t * a * m
      tangents[i + 1] = t * b * m
    }
  }
}

function buildMonotoneSegments(points: ReadonlyArray<LarosChartPoint>): string {
  const dx: number[] = []
  const slopes: number[] = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i]!
    const p1 = points[i + 1]!
    const stepX = p1.x - p0.x
    dx.push(stepX)
    slopes.push(stepX !== 0 ? (p1.y - p0.y) / stepX : 0)
  }

  const tangents = computeTangents(dx, slopes)
  clampMonotoneTangents(slopes, tangents)

  let out = ''
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i]!
    const p1 = points[i + 1]!
    const step = (dx[i] ?? 0) / 3
    const cp1x = p0.x + step
    const cp1y = p0.y + (tangents[i] ?? 0) * step
    const cp2x = p1.x - step
    const cp2y = p1.y - (tangents[i + 1] ?? 0) * step
    out += ` C ${fmtCoord(cp1x)} ${fmtCoord(cp1y)} ${fmtCoord(cp2x)} ${fmtCoord(cp2y)} ${fmtCoord(p1.x)} ${fmtCoord(p1.y)}`
  }
  return out
}

/** Builds an SVG path `d` string from ordered points using linear, step, or monotone cubic segments. */
export function buildLinePath(
  points: ReadonlyArray<LarosChartPoint>,
  curve: LarosChartCurve = 'monotone',
): string {
  if (points.length === 0) return ''
  const first = points[0]!
  const head = `M ${fmtCoord(first.x)} ${fmtCoord(first.y)}`
  if (points.length === 1) return head
  if (curve === 'linear' || points.length === 2) return head + buildSimpleSegments(points, false)
  if (curve === 'step') return head + buildSimpleSegments(points, true)
  return head + buildMonotoneSegments(points)
}

function trimZero(s: string): string {
  return s.endsWith('.0') ? s.slice(0, -2) : s
}

/** Formats a numeric tick or readout value compactly with an optional unit suffix. */
export function formatCompactNumber(value: number, unit = ''): string {
  if (!Number.isFinite(value)) return `0${unit}`
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  let body: string
  if (abs >= 1_000_000_000) body = `${trimZero((abs / 1_000_000_000).toFixed(1))}B`
  else if (abs >= 1_000_000) body = `${trimZero((abs / 1_000_000).toFixed(1))}M`
  else if (abs >= 1_000) body = `${trimZero((abs / 1_000).toFixed(1))}k`
  else if (Number.isInteger(abs)) body = String(abs)
  else body = trimZero(abs.toFixed(1))
  return `${sign}${body}${unit}`
}
