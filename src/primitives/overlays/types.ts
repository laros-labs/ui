/**
 * Shared option, item, and event detail types for `@laros/ui/primitives` overlays and disclosure.
 */
import type { zagCore } from '../zag.ts'

export type ZagSchemaOf<M> = M extends zagCore.Machine<infer S> ? S : never

export interface LarosOpenChangeDetail {
  open: boolean
}

export interface LarosOverlayMenuItem {
  value: string
  label: string
  disabled?: boolean
  destructive?: boolean
  separator?: boolean
  shortcut?: string
}

export interface LarosMenuSelectDetail {
  value: string
}

export interface LarosMenubarGroup {
  id: string
  label: string
  items: LarosOverlayMenuItem[]
}

export type LarosSheetSide = 'right' | 'left' | 'top' | 'bottom'

export type LarosTooltipPlacement =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end'

export type LarosToastType = 'info' | 'success' | 'warning' | 'error'

export interface LarosToastOptions {
  id?: string
  title: string
  description?: string
  type?: LarosToastType
  duration?: number
}

export interface LarosAccordionItem {
  value: string
  trigger: string
  content: string
  disabled?: boolean
}

export interface LarosAccordionChangeDetail {
  value: string[]
}

export interface LarosCopyDetail {
  value: string
  copied: boolean
}
