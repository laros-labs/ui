/**
 * Maps Laros DESIGN.md CSS custom properties into a flat, zero-shadow Apache ECharts theme object.
 */

export interface LarosEChartsThemeTokens {
  window: string
  item: string
  ink: string
  body: string
  muted: string
  rule: string
  ruleStrong: string
  accent: string
  fontMono: string
  fontDisplay: string
  palette: string[]
}

const LIGHT_FALLBACKS: LarosEChartsThemeTokens = {
  window: '#FAF9F6',
  item: '#F1EFEA',
  ink: '#171614',
  body: '#3C3934',
  muted: '#6D685F',
  rule: '#DEDAD2',
  ruleStrong: '#C5C0B5',
  accent: '#1E3A5F',
  fontMono: '"IBM Plex Mono", ui-monospace, monospace',
  fontDisplay: '"IBM Plex Sans", system-ui, sans-serif',
  palette: ['#1E3A5F', '#4F46E5', '#0D9488', '#8B5CF6', '#D97706', '#2B6E68'],
}

function readToken(styles: CSSStyleDeclaration | null, name: string, fallback: string): string {
  const val = styles?.getPropertyValue(name)?.trim()
  return val && val.length > 0 ? val : fallback
}

/** Reads active DESIGN.md tokens from `host` (or light fallbacks during SSR). */
export function readLarosChartTokens(host?: Element | null): LarosEChartsThemeTokens {
  const canRead =
    typeof globalThis.getComputedStyle === 'function' && typeof document !== 'undefined'
  const target = host ?? (canRead ? document.documentElement : null)
  const styles = canRead && target ? globalThis.getComputedStyle(target) : null

  return {
    window: readToken(styles, '--window', LIGHT_FALLBACKS.window),
    item: readToken(styles, '--item', LIGHT_FALLBACKS.item),
    ink: readToken(styles, '--ink', LIGHT_FALLBACKS.ink),
    body: readToken(styles, '--body', LIGHT_FALLBACKS.body),
    muted: readToken(styles, '--muted', LIGHT_FALLBACKS.muted),
    rule: readToken(styles, '--rule', LIGHT_FALLBACKS.rule),
    ruleStrong: readToken(styles, '--rule-strong', LIGHT_FALLBACKS.ruleStrong),
    accent: readToken(styles, '--accent', LIGHT_FALLBACKS.accent),
    fontMono: readToken(styles, '--font-mono', LIGHT_FALLBACKS.fontMono),
    fontDisplay: readToken(styles, '--font-display', LIGHT_FALLBACKS.fontDisplay),
    palette: [
      readToken(styles, '--color-core', LIGHT_FALLBACKS.palette[0]!),
      readToken(styles, '--color-work', LIGHT_FALLBACKS.palette[1]!),
      readToken(styles, '--color-metior', LIGHT_FALLBACKS.palette[2]!),
      readToken(styles, '--color-canon', LIGHT_FALLBACKS.palette[3]!),
      readToken(styles, '--color-diary', LIGHT_FALLBACKS.palette[4]!),
      readToken(styles, '--color-celo', LIGHT_FALLBACKS.palette[5]!),
    ],
  }
}

/** Builds a flat, zero-gradient, zero-shadow Apache ECharts theme from DESIGN.md tokens. */
export function buildLarosEChartsTheme(host?: Element | null): Record<string, unknown> {
  const t = readLarosChartTokens(host)
  const labelStyle = { color: t.muted, fontFamily: t.fontMono, fontSize: 11, margin: 10 }

  return {
    color: t.palette,
    backgroundColor: 'transparent',
    textStyle: {
      color: t.ink,
      fontFamily: t.fontMono,
      fontSize: 11,
    },
    title: {
      textStyle: { color: t.ink, fontFamily: t.fontDisplay, fontSize: 14, fontWeight: 600 },
      subtextStyle: { color: t.muted, fontFamily: t.fontDisplay, fontSize: 12 },
    },
    legend: {
      top: 0,
      right: 4,
      itemGap: 16,
      icon: 'rect',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: t.muted, fontFamily: t.fontMono, fontSize: 11 },
    },
    line: {
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2 },
    },
    bar: {
      barMaxWidth: 28,
      itemStyle: { borderRadius: [2, 2, 0, 0] },
    },
    tooltip: {
      backgroundColor: t.window,
      borderColor: t.ruleStrong,
      borderWidth: 1,
      borderRadius: 3,
      padding: [6, 10],
      textStyle: { color: t.ink, fontFamily: t.fontMono, fontSize: 11 },
      extraCssText: 'box-shadow: none;',
      axisPointer: {
        lineStyle: { color: t.ruleStrong, type: 'dashed', width: 1 },
        crossStyle: { color: t.ruleStrong, type: 'dashed', width: 1 },
        shadowStyle: { color: 'rgba(128, 128, 128, 0.08)' },
      },
    },
    dataZoom: {
      backgroundColor: t.item,
      borderColor: t.rule,
      fillerColor: 'rgba(128, 128, 128, 0.14)',
      dataBackground: {
        lineStyle: { color: t.ruleStrong, width: 1 },
        areaStyle: { color: t.rule, opacity: 0.35 },
      },
      selectedDataBackground: {
        lineStyle: { color: t.accent, width: 1 },
        areaStyle: { color: t.accent, opacity: 0.14 },
      },
      handleStyle: { color: t.window, borderColor: t.ruleStrong, borderWidth: 1 },
      moveHandleSize: 4,
      moveHandleStyle: { color: t.ruleStrong },
      emphasis: {
        handleStyle: { borderColor: t.ink },
        moveHandleStyle: { color: t.ink },
      },
      textStyle: { color: t.muted, fontFamily: t.fontMono, fontSize: 10 },
    },
    categoryAxis: {
      axisLine: { show: true, lineStyle: { color: t.rule } },
      axisTick: { show: false },
      axisLabel: labelStyle,
      splitLine: { show: false },
      splitArea: { show: false },
    },
    valueAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: labelStyle,
      splitLine: { show: true, lineStyle: { color: t.rule, width: 1 } },
      splitArea: { show: false },
    },
    timeAxis: {
      axisLine: { show: true, lineStyle: { color: t.rule } },
      axisTick: { show: false },
      axisLabel: labelStyle,
      splitLine: { show: false },
      splitArea: { show: false },
    },
    logAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: labelStyle,
      splitLine: { show: true, lineStyle: { color: t.rule, width: 1 } },
      splitArea: { show: false },
    },
    grid: { top: 36, right: 16, bottom: 24, left: 12, containLabel: true },
  }
}
