/**
 * Shared internal types for `@laros/ui/chrome` components.
 */
import type { LarosProduct } from '../theme/index.ts'

export interface LarosTabItem {
  readonly id: string
  readonly label: string
  readonly icon?: string
  readonly separatorBefore?: boolean
  readonly panel?: string
  readonly disabled?: boolean
}

export interface LarosMenuItem {
  readonly id: string
  readonly label: string
  readonly shortcut?: string
  readonly disabled?: boolean
}

export interface LarosSegmentedItem {
  readonly value: string
  readonly label: string
  readonly icon?: string
  readonly disabled?: boolean
}

export interface LarosPaletteItem {
  readonly id: string
  readonly label: string
  readonly product?: LarosProduct
  readonly meta?: string
  readonly disabled?: boolean
  readonly alwaysShow?: boolean
}

export interface LarosTableColumn {
  readonly key: string
  readonly label: string
  readonly numeric?: boolean
}

export type LarosTableRow = Readonly<Record<string, string | number | boolean | null | undefined>>

export interface LarosIconEntry {
  readonly viewBox: string
  readonly paths: readonly string[]
}
