/**
 * Display, layout, and AI/agent primitive custom elements and idempotent registration helper.
 */
import {
  LarosBubbleElement,
  LarosItemElement,
  LarosMarkerElement,
  LarosMessageElement,
  LarosMessageScrollerElement,
  LarosTraceElement,
} from './agent.ts'
import {
  LarosCodeBlockElement,
  LarosKbdElement,
  LarosProgressElement,
  LarosSkeletonElement,
  LarosSpinnerElement,
  LarosTypographyElement,
} from './feedback.ts'
import { LarosChartElement } from './chart.ts'
import { LarosHeatmapElement, LarosStatElement, LarosStatGridElement } from './stats.ts'
import { LAROS_TEXTURES, LarosTextureElement } from './texture.ts'
import {
  LarosCarouselElement,
  LarosDirectionElement,
  LarosFooterElement,
  LarosResizableElement,
  LarosScrollAreaElement,
  LarosSidebarElement,
} from './layout.ts'
import {
  LarosAlertElement,
  LarosAspectRatioElement,
  LarosAvatarElement,
  LarosAvatarGroupElement,
  LarosBadgeElement,
  LarosCardElement,
  LarosSeparatorElement,
} from './surfaces.ts'

export {
  LarosAlertElement,
  LarosAspectRatioElement,
  LarosAvatarElement,
  LarosAvatarGroupElement,
  LarosBadgeElement,
  LarosBubbleElement,
  LarosCardElement,
  LarosCarouselElement,
  LarosChartElement,
  LarosCodeBlockElement,
  LarosDirectionElement,
  LarosFooterElement,
  LarosHeatmapElement,
  LarosItemElement,
  LarosKbdElement,
  LarosMarkerElement,
  LarosMessageElement,
  LarosMessageScrollerElement,
  LarosProgressElement,
  LarosResizableElement,
  LarosScrollAreaElement,
  LarosSeparatorElement,
  LarosSidebarElement,
  LarosSkeletonElement,
  LarosSpinnerElement,
  LarosStatElement,
  LAROS_TEXTURES,
  LarosStatGridElement,
  LarosTextureElement,
  LarosTraceElement,
  LarosTypographyElement,
}

export type {
  LarosAlertVariant,
  LarosAvatarItem,
  LarosAvatarSize,
  LarosBadgeVariant,
  LarosCardVariant,
  LarosOrientation,
} from './surfaces.ts'
export type { LarosSpinnerSize, LarosTypographyVariant } from './feedback.ts'
export type {
  LarosChartCurve,
  LarosChartDatum,
  LarosChartKind,
  LarosChartRangeChangeDetail,
  LarosChartRangeOption,
  LarosChartSeries,
} from './chart.ts'
export type {
  LarosHeatmapCell,
  LarosHeatmapSelectDetail,
  LarosStatGridGap,
  LarosStatTone,
  LarosStatTrend,
} from './stats.ts'
export type {
  LarosTextureDensity,
  LarosTextureKind,
  LarosTextureSpec,
  LarosTextureTone,
} from './texture.ts'
export type {
  LarosCarouselSlide,
  LarosFooterLink,
  LarosFooterSection,
  LarosFooterSocial,
  LarosSidebarNavigateDetail,
  LarosResizablePanel,
  LarosResizeDetail,
  LarosSidebarItem,
  LarosSidebarToggleDetail,
  LarosSlideChangeDetail,
} from './layout.ts'
export type {
  LarosBubbleVariant,
  LarosMarkerVariant,
  LarosMessageItem,
  LarosMessageRole,
  LarosMessageStatus,
  LarosTraceStatus,
  LarosTraceStep,
} from './agent.ts'

const DISPLAY_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['laros-card', LarosCardElement],
  ['laros-alert', LarosAlertElement],
  ['laros-badge', LarosBadgeElement],
  ['laros-avatar', LarosAvatarElement],
  ['laros-avatar-group', LarosAvatarGroupElement],
  ['laros-aspect-ratio', LarosAspectRatioElement],
  ['laros-separator', LarosSeparatorElement],
  ['laros-skeleton', LarosSkeletonElement],
  ['laros-spinner', LarosSpinnerElement],
  ['laros-progress', LarosProgressElement],
  ['laros-kbd', LarosKbdElement],
  ['laros-typography', LarosTypographyElement],
  ['laros-code-block', LarosCodeBlockElement],
  ['laros-scroll-area', LarosScrollAreaElement],
  ['laros-resizable', LarosResizableElement],
  ['laros-carousel', LarosCarouselElement],
  ['laros-chart', LarosChartElement],
  ['laros-stat', LarosStatElement],
  ['laros-stat-grid', LarosStatGridElement],
  ['laros-heatmap', LarosHeatmapElement],
  ['laros-texture', LarosTextureElement],
  ['laros-sidebar', LarosSidebarElement],
  ['laros-footer', LarosFooterElement],
  ['laros-direction', LarosDirectionElement],
  ['laros-item', LarosItemElement],
  ['laros-marker', LarosMarkerElement],
  ['laros-message', LarosMessageElement],
  ['laros-bubble', LarosBubbleElement],
  ['laros-message-scroller', LarosMessageScrollerElement],
  ['laros-trace', LarosTraceElement],
]

/** Registers all `@laros/ui/primitives` display custom elements once when `customElements` is available. */
export function registerLarosDisplay(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  for (const [tag, ctor] of DISPLAY_ELEMENTS) {
    if (!registry.get(tag)) registry.define(tag, ctor)
  }
}
