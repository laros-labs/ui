/**
 * Shared decorator-free Light-DOM `LitElement` base class for `@laros/ui/primitives`.
 */
import type { Machine, MachineSchema, Service } from '@zag-js/core'
import { LitElement } from 'lit'
import { ZagController, type NormalizedPropTypes } from '../a11y/index.ts'
import type { LarosProduct } from '../theme/index.ts'

export type ZagNormalizeFn = {
  [K in keyof NormalizedPropTypes]: (props: object) => NormalizedPropTypes[K]
}

/** Joins truthy CSS class name tokens with a single space. */
export function cx(...parts: ReadonlyArray<string | false | null | undefined>): string {
  let out = ''
  for (const part of parts) {
    if (!part) continue
    out = out ? `${out} ${part}` : part
  }
  return out
}

/** Decorator-free Light-DOM base element with typed event dispatch and Zag controller wiring. */
export class LarosPrimitiveElement extends LitElement {
  static override properties = {
    product: { type: String, reflect: true },
  }

  declare product: LarosProduct

  constructor() {
    super()
    this.product = 'core'
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  protected emit<D>(name: string, detail: D): boolean {
    return this.dispatchEvent(
      new CustomEvent<D>(name, {
        detail,
        bubbles: true,
        composed: true,
      }),
    )
  }

  protected useZag<T extends MachineSchema, Api>(
    machine: Machine<T>,
    getProps: () => Partial<NonNullable<T['props']>>,
    connect: (service: Service<T>, normalize: ZagNormalizeFn) => Api,
  ): ZagController<T, Api> {
    return new ZagController(
      this,
      machine,
      getProps,
      connect as (service: Service<T>, normalize: unknown) => Api,
    )
  }
}
