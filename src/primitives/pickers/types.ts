/**
 * Shared item, column, step, tree node, and event detail types for `@laros/ui/primitives/pickers`.
 */
import type { zagFileUpload } from '../zag.ts'

export interface LarosSelectItem {
  value: string
  label: string
  disabled?: boolean
  group?: string
}

export interface LarosCommandItem {
  id: string
  label: string
  group?: string
  shortcut?: string
  icon?: string
  disabled?: boolean
}

export interface LarosSelectChangeDetail {
  value: string
  item: LarosSelectItem | undefined
}

export interface LarosComboboxChangeDetail {
  value: string
  item: LarosSelectItem | undefined
}

export interface LarosQueryChangeDetail {
  query: string
}

export interface LarosCommandSelectDetail {
  id: string
  item: LarosCommandItem
}

export interface LarosDateChangeDetail {
  value: string
}

export interface LarosTagsChangeDetail {
  value: string[]
}

export interface LarosFilesChangeDetail {
  acceptedFiles: File[]
  rejectedFiles: zagFileUpload.FileRejection[]
}

export interface LarosDataColumn {
  key: string
  label: string
  sortable?: boolean
  numeric?: boolean
}

export interface LarosDataRow {
  id: string
  [key: string]: unknown
}

export type LarosSortDir = 'asc' | 'desc' | ''

export interface LarosSortChangeDetail {
  key: string
  dir: 'asc' | 'desc'
}

export interface LarosRowSelectDetail {
  selectedIds: string[]
  rows: LarosDataRow[]
}

export interface LarosPageChangeDetail {
  page: number
  pageSize: number
}

export interface LarosBreadcrumbItem {
  label: string
  href?: string
}

export interface LarosNavMenuChild {
  label: string
  href: string
  description?: string
}

export interface LarosNavMenuItem {
  id: string
  label: string
  href?: string
  children?: LarosNavMenuChild[]
}

export interface LarosNavigateDetail {
  href: string
  label: string
  index?: number
}

export interface LarosQuestionnaireOption {
  value: string
  label: string
}

export interface LarosQuestionnaireStep {
  id: string
  prompt: string
  kind?: 'choice' | 'text'
  type?: 'choice' | 'text'
  options?: LarosQuestionnaireOption[]
  placeholder?: string
  required?: boolean
}

export interface LarosQuestionnaireSubmitDetail {
  answers: Record<string, string>
}

export interface LarosTreeNode {
  id: string
  name: string
  children?: LarosTreeNode[]
  disabled?: boolean
}

export interface LarosTreeSelectDetail {
  selectedIds: string[]
}

export interface LarosTreeExpandDetail {
  expandedIds: string[]
}
