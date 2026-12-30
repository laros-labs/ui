/**
 * Framework-free Lit 3 ReactiveController bridge for `@zag-js/core` v1 state machines
 * and a Light-DOM `spreadProps` directive with deterministic unique IDs.
 */
import {
  createScope,
  findTransition,
  getExitEnterStates,
  hasTag,
  MachineStatus,
  matchesState,
  resolveStateValue,
  type ActionsOrFn,
  type Bindable,
  type BindableContext,
  type BindableFn,
  type BindableParams,
  type BindableRefs,
  type ComputedFn,
  type EffectsOrFn,
  type EventObject,
  type Machine,
  type MachineSchema,
  type Params,
  type PropFn,
  type Scope,
  type Service,
  type Transition,
  type ValueOrFn,
} from '@zag-js/core'
import type { ReactiveController, ReactiveControllerHost } from 'lit'
import { normalizeProps, type NormalizePropsFn, type PropBag } from './spread.ts'

export { normalizeProps, spreadProps, type NormalizedPropTypes } from './spread.ts'

let idCounter = 0

/** Returns a deterministic, document-unique DOM element ID. */
export function nextZagId(prefix = 'laros'): string {
  idCounter += 1
  return `${prefix}-${idCounter}`
}

type CleanupFn = () => void
type TrackEntry = { deps: Array<() => unknown>; prev: unknown[]; fn: VoidFunction }

function toValue<V>(next: ValueOrFn<V>, current: V): V {
  return typeof next === 'function' ? (next as (prev: V) => V)(current) : next
}

function callList<T extends MachineSchema, K extends string>(
  source: ActionsOrFn<T> | EffectsOrFn<T> | undefined,
  params: Params<T>,
): K[] {
  if (!source) return []
  return (typeof source === 'function' ? (source(params) ?? []) : source) as K[]
}

function createBindable<V>(getSpec: () => BindableParams<V>, onNotify: () => void): Bindable<V> {
  const initialSpec = getSpec()
  const ref: { current: V } = {
    current: (initialSpec.value !== undefined ? initialSpec.value : initialSpec.defaultValue) as V,
  }
  const get = (): V => {
    const spec = getSpec()
    return (spec.value !== undefined ? spec.value : ref.current) as V
  }
  const hash = (value: V): string => {
    const spec = getSpec()
    return spec.hash ? spec.hash(value) : String(value)
  }
  const invoke = (nextValue: V, prevValue: V): void => {
    getSpec().onChange?.(nextValue, prevValue)
  }
  const set = (value: ValueOrFn<V>): void => {
    const spec = getSpec()
    const prev = get()
    const next = toValue(value, prev)
    const equal = spec.isEqual ? spec.isEqual(next, prev) : Object.is(next, prev)
    if (equal) return
    if (spec.value === undefined) ref.current = next
    invoke(next, prev)
    onNotify()
  }
  return { initial: initialSpec.defaultValue, ref, get, set, invoke, hash }
}

/**
 * Lit `ReactiveController` that runs a `@zag-js/core` v1 `Machine` for a host element
 * and requests Lit updates whenever state or bindable context changes.
 */
export class ZagController<T extends MachineSchema, Api = undefined> implements ReactiveController {
  readonly id: string
  readonly service: Service<T>

  private readonly host: ReactiveControllerHost & HTMLElement
  private readonly machine: Machine<T>
  private readonly getExternalProps: () => Partial<NonNullable<T['props']>>
  private readonly connectFn?: (service: Service<T>, normalize: NormalizePropsFn) => Api
  private readonly cleanups = new Set<CleanupFn>()
  private readonly effectCleanups = new Map<string, CleanupFn[]>()
  private readonly tracks: TrackEntry[] = []
  private readonly bindableMap = new Map<string, Bindable<unknown>>()
  private readonly refStore = new Map<string, unknown>()
  private status: MachineStatus = MachineStatus.NotStarted
  private currentEvent: EventObject = { type: '' }
  private previousEvent: EventObject = { type: '' }
  private resolvedProps: PropBag
  private readonly scope: Scope

  constructor(
    host: ReactiveControllerHost & HTMLElement,
    machine: Machine<T>,
    getProps: () => Partial<NonNullable<T['props']>>,
    connect?: (service: Service<T>, normalize: NormalizePropsFn) => Api,
  ) {
    this.host = host
    this.machine = machine
    this.getExternalProps = getProps
    this.connectFn = connect
    const initial = getProps()
    this.id = typeof initial.id === 'string' && initial.id.length > 0 ? initial.id : nextZagId()
    this.scope = createScope({
      id: this.id,
      ids: initial.ids,
      getRootNode: () => {
        const root = host.getRootNode()
        return root instanceof Document || root instanceof ShadowRoot ? root : document
      },
    })
    this.resolvedProps = this.computeProps(initial)
    this.service = this.buildService()
    host.addController(this)
  }

  /** Connected Zag widget API computed from the current service snapshot. */
  get api(): Api {
    if (!this.connectFn) throw new Error('ZagController was created without a connect function')
    return this.connectFn(this.service, normalizeProps)
  }

  private computeProps(raw: Partial<NonNullable<T['props']>>): PropBag {
    const withDefaults = { ...raw, id: this.id } as Partial<NonNullable<T['props']>>
    return (
      this.machine.props
        ? this.machine.props({ props: withDefaults, scope: this.scope })
        : withDefaults
    ) as PropBag
  }

  private readonly prop: PropFn<T> = (key) =>
    this.resolvedProps[String(key)] as NonNullable<T['props']>[typeof key]

  private readonly contextApi: BindableContext<T> = {
    get: (key) => {
      const entry = this.bindableMap.get(String(key))
      return entry?.get() as NonNullable<T['context']>[typeof key]
    },
    set: (key, value) => {
      const entry = this.bindableMap.get(String(key))
      entry?.set(value as ValueOrFn<unknown>)
    },
    initial: (key) => {
      const entry = this.bindableMap.get(String(key))
      return entry?.initial as NonNullable<T['context']>[typeof key]
    },
    hash: (key) => {
      const entry = this.bindableMap.get(String(key))
      return entry ? entry.hash(entry.get()) : ''
    },
  }

  private readonly refsApi: BindableRefs<T> = {
    get: (key) => this.refStore.get(String(key)) as NonNullable<T['refs']>[typeof key],
    set: (key, value) => {
      this.refStore.set(String(key), value)
    },
  }

  private readonly notify = (): void => {
    if (this.status === MachineStatus.Started) {
      this.runTracks()
      this.host.requestUpdate()
    }
  }

  private readonly stateRef: { current: T['state'] } = { current: '' as T['state'] }

  private readonly stateBindable: Bindable<T['state']> & {
    matches: (...values: Array<T['state']>) => boolean
    hasTag: (tag: T['tag']) => boolean
  } = (() => {
    const stateRef = this.stateRef
    const matches = (...values: Array<T['state']>): boolean =>
      values.some(
        (candidate) => candidate !== undefined && matchesState(stateRef.current, candidate),
      )
    const checkTag = (tag: T['tag']): boolean => hasTag(this.machine, stateRef.current, tag)
    return {
      initial: undefined,
      ref: stateRef,
      get: () => stateRef.current,
      set: (next: ValueOrFn<T['state']>) => {
        const resolved = toValue(next, stateRef.current)
        if (Object.is(resolved, stateRef.current)) return
        stateRef.current = resolved
        this.notify()
      },
      invoke: () => undefined,
      hash: (v) => String(v),
      matches,
      hasTag: checkTag,
    }
  })()

  private readonly computed: ComputedFn<T> = (key) => {
    const fn = this.machine.computed?.[key]
    if (!fn) return undefined as NonNullable<T['computed']>[typeof key]
    return fn({
      context: this.contextApi,
      event: this.eventProxy(),
      prop: this.prop,
      refs: this.refsApi,
      scope: this.scope,
      computed: this.computed,
    })
  }

  private eventProxy(): Params<T>['event'] {
    return Object.assign({}, this.currentEvent, {
      current: () => this.currentEvent,
      previous: () => this.previousEvent,
    }) as Params<T>['event']
  }

  private buildParams(): Params<T> {
    const params: Params<T> = {
      prop: this.prop,
      context: this.contextApi,
      refs: this.refsApi,
      computed: this.computed,
      scope: this.scope,
      state: this.stateBindable,
      event: this.eventProxy(),
      send: (event) => this.send(event as EventObject),
      flush: (fn) => fn(),
      track: (deps, fn) => {
        this.tracks.push({ deps, prev: deps.map((dep) => dep()), fn })
      },
      guard: (keyOrFn) => {
        if (typeof keyOrFn === 'function') return keyOrFn(params)
        const impl = this.machine.implementations?.guards?.[keyOrFn]
        return impl ? impl(params) : false
      },
      action: (actions) => {
        for (const name of actions ?? []) {
          this.machine.implementations?.actions?.[name]?.(params)
        }
      },
      choose: (transitions) => {
        const list = Array.isArray(transitions) ? transitions : transitions ? [transitions] : []
        return list.find((tr) => !tr.guard || params.guard(tr.guard)) as Transition<T> | undefined
      },
    }
    return params
  }

  private buildService(): Service<T> {
    const bindableFn = Object.assign(
      <K>(getSpec: () => BindableParams<K>) => createBindable(getSpec, this.notify),
      {
        cleanup: (fn: VoidFunction) => {
          this.cleanups.add(fn)
        },
        ref: <R>(defaultValue: R) => {
          let current = defaultValue
          return {
            get: () => current,
            set: (next: R) => {
              current = next
            },
          }
        },
      },
    ) as BindableFn

    const initialState = this.machine.initialState({ prop: this.prop })
    this.stateBindable.initial = initialState
    this.stateRef.current = initialState

    if (this.machine.context) {
      const ctx = this.machine.context({
        prop: this.prop,
        bindable: bindableFn,
        scope: this.scope,
        getContext: () => this.contextApi,
        getComputed: () => this.computed,
        getRefs: () => this.refsApi,
        getEvent: () => this.eventProxy(),
        flush: (fn) => fn(),
      })
      for (const [key, value] of Object.entries(ctx)) {
        this.bindableMap.set(key, value as Bindable<unknown>)
      }
    }

    if (this.machine.refs) {
      const refs = this.machine.refs({ prop: this.prop, context: this.contextApi })
      if (refs) {
        for (const [key, value] of Object.entries(refs)) {
          this.refStore.set(key, value)
        }
      }
    }

    return {
      getStatus: () => this.status,
      state: this.stateBindable,
      context: this.contextApi,
      send: (event) => this.send(event as EventObject),
      prop: this.prop,
      scope: this.scope,
      computed: this.computed,
      refs: this.refsApi,
      event: this.eventProxy(),
    }
  }

  private runEffects(key: string, source: EffectsOrFn<T> | undefined): void {
    const params = this.buildParams()
    const names = callList<T, string>(source, params)
    const disposers: CleanupFn[] = []
    const effects = this.machine.implementations?.effects as
      | Record<string, ((p: Params<T>) => void | VoidFunction) | undefined>
      | undefined
    for (const name of names) {
      const cleanup = effects?.[name]?.(params)
      if (typeof cleanup === 'function') disposers.push(cleanup)
    }
    if (disposers.length > 0) this.effectCleanups.set(key, disposers)
  }

  private stopEffects(key: string): void {
    const disposers = this.effectCleanups.get(key)
    if (!disposers) return
    for (const dispose of disposers) dispose()
    this.effectCleanups.delete(key)
  }

  private runTracks(): void {
    for (const entry of this.tracks) {
      const next = entry.deps.map((dep) => dep())
      const changed = next.some((val, index) => !Object.is(val, entry.prev[index]))
      if (!changed) continue
      entry.prev = next
      entry.fn()
    }
  }

  private applyTransition(transition: Transition<T>, source: string | undefined): void {
    const params = this.buildParams()
    const prevState = this.stateBindable.get()
    const nextState = transition.target
      ? resolveStateValue(this.machine, transition.target, source)
      : prevState
    const changed = nextState !== prevState || Boolean(transition.reenter)

    if (!changed) {
      params.action(transition.actions ?? [])
      return
    }

    const { exiting, entering } = getExitEnterStates(
      this.machine,
      prevState,
      nextState,
      transition.reenter,
    )
    for (const node of exiting) {
      this.stopEffects(`state:${node.path}`)
      params.action(callList(node.state.exit, params))
    }
    this.stateBindable.set(nextState)
    params.action(transition.actions ?? [])
    for (const node of entering) {
      params.action(callList(node.state.entry, params))
      this.runEffects(`state:${node.path}`, node.state.effects)
    }
  }

  /** Sends an event to the underlying Zag machine. */
  send(event: EventObject): void {
    if (this.status !== MachineStatus.Started) return
    this.previousEvent = this.currentEvent
    this.currentEvent = event
    const match = findTransition(this.machine, this.stateBindable.get(), event.type)
    const list = Array.isArray(match.transitions)
      ? match.transitions
      : match.transitions
        ? [match.transitions]
        : []
    const params = this.buildParams()
    const chosen = list.find((tr) => !tr.guard || params.guard(tr.guard))
    if (chosen) this.applyTransition(chosen, match.source)
    this.runTracks()
  }

  hostConnected(): void {
    if (this.status === MachineStatus.Started) return
    this.status = MachineStatus.Started
    this.tracks.length = 0
    this.resolvedProps = this.computeProps(this.getExternalProps())
    const params = this.buildParams()
    this.machine.watch?.(params)
    params.action(callList(this.machine.entry, params))
    this.runEffects('root', this.machine.effects)
    const { entering } = getExitEnterStates(this.machine, undefined, this.stateBindable.get())
    for (const node of entering) {
      params.action(callList(node.state.entry, params))
      this.runEffects(`state:${node.path}`, node.state.effects)
    }
    this.host.requestUpdate()
  }

  hostUpdate(): void {
    if (this.status !== MachineStatus.Started) return
    this.resolvedProps = this.computeProps(this.getExternalProps())
    this.runTracks()
  }

  hostDisconnected(): void {
    if (this.status !== MachineStatus.Started) return
    this.status = MachineStatus.Stopped
    for (const key of [...this.effectCleanups.keys()]) this.stopEffects(key)
    for (const cleanup of this.cleanups) cleanup()
    this.cleanups.clear()
    this.tracks.length = 0
  }
}
