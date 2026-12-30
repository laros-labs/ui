/**
 * Barrel for `@laros/ui/primitives` — base element, Zag machines, and all primitive shards.
 */
import { registerLarosDisplay } from './display/index.ts'
import { registerLarosForms } from './forms/index.ts'
import { registerLarosOverlays } from './overlays/index.ts'
import { registerLarosPickers } from './pickers/index.ts'

export * from './base.ts'
export * from './zag.ts'
export * from './forms/index.ts'
export * from './pickers/index.ts'
export * from './overlays/index.ts'
export * from './display/index.ts'

/** Registers all `@laros/ui/primitives` custom elements once when `customElements` is available. */
export function registerLarosPrimitives(
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): void {
  if (!registry) return
  registerLarosForms(registry)
  registerLarosPickers(registry)
  registerLarosOverlays(registry)
  registerLarosDisplay(registry)
}
