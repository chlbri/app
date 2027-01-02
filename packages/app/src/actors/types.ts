import type {
  _FinallyConfig,
  ActorConfig,
  ChildConfig,
  EmitterConfig,
  FinallyConfig,
  FinallyConfigArray,
  PromiseConfig,
} from '@bemedev/app-contract';

import type {
  NoExtraKeysTransitionConfig,
  NoExtraKeysTransitionConfigSoA,
} from '#transitions';

export type {
  _FinallyConfig,
  ActorConfig,
  ChildConfig,
  EmitterConfig,
  FinallyConfig,
  FinallyConfigArray,
  PromiseConfig,
} from '@bemedev/app-contract';

/**
 * Internal utility type to enforce no extra keys on finally transition configuration objects.
 *
 * @template `T` - Transition target or configuration type.
 */
type _NoExtraKeysFinallyConfig<T> = T extends string
  ? T
  : T extends _FinallyConfig
    ? NoExtraKeysTransitionConfig<T> &
        Record<Exclude<keyof T, 'guards' | 'actions'>, never>
    : never;

/**
 * Enforces no extra keys on read-only tuple of completion configurations.
 *
 * @template | {@linkcode _FinallyConfig} `T` - Read-only array of completion configs.
 */
export type NoExtraKeysFinallyConfigArray<
  T extends ReadonlyArray<_FinallyConfig | string>,
> = T extends readonly [
  infer H extends _FinallyConfig | string,
  ...infer Rest extends ReadonlyArray<_FinallyConfig | string>,
]
  ? readonly [_NoExtraKeysFinallyConfig<H>, ...NoExtraKeysFinallyConfigArray<Rest>]
  : [];

/**
 * Enforces no extra keys on completion configurations.
 *
 * @template | {@linkcode FinallyConfig} `T` - Finally configuration type.
 */
export type NoExtraKeysFinallyConfig<T extends FinallyConfig> =
  T extends FinallyConfigArray
    ? NoExtraKeysFinallyConfigArray<T>
    : _NoExtraKeysFinallyConfig<T>;

/**
 * Enforces no extra keys on emitter actor configurations.
 *
 * @template | {@linkcode EmitterConfig} `T` - Input emitter config.
 */
export type NoExtraKeysEmitterConfig<T extends EmitterConfig> = {
  readonly next: NoExtraKeysTransitionConfigSoA<T['next']>;
  readonly error?: NoExtraKeysTransitionConfigSoA<T['error']>;
  readonly complete?: NoExtraKeysFinallyConfig<NonNullable<T['complete']>>;
};

/**
 * Helper extracting source identifier `src` from an actor configuration.
 *
 * @template `T` - Actor with `src` property.
 */
export type ExtractSrcFromActor<T extends { src: string }> = T['src'];

/**
 * Enforces no extra keys on child actor configurations.
 *
 * @template | {@linkcode ChildConfig} `T` - Child config type.
 */
export type NoExtraKeysChildConfig<T extends ChildConfig> = T & {
  [key1 in Extract<keyof T, 'on'>]: {
    [key2 in keyof T[key1]]?: NoExtraKeysTransitionConfigSoA<T[key1][key2]>;
  };
};

/**
 * Enforces no extra keys on a single activity map entry.
 *
 * @template `T` - Activity map type.
 */
export type NoExtraKeysActivityMap<T> = T extends string
  ? T
  : T extends object
    ? T & Record<Exclude<keyof T, 'guards' | 'actions'>, never>
    : T;

/**
 * Enforces no extra keys on an activity configuration, single or list.
 *
 * @template `T` - Activity array or map type.
 */
export type NoExtraKeysActivityArray<T> = T extends readonly unknown[]
  ? { readonly [K in keyof T]: NoExtraKeysActivityMap<T[K]> }
  : NoExtraKeysActivityMap<T>;

/**
 * Enforces no extra keys on promise actor configurations.
 *
 * @template | {@linkcode PromiseConfig} `T` - Promise config type.
 */
export type NoExtraKeysPromiseConfig<T extends PromiseConfig> = {
  readonly then?: NoExtraKeysTransitionConfigSoA<T['then']>;
  readonly catch?: NoExtraKeysTransitionConfigSoA<T['catch']>;
  readonly finally?: 'finally' extends keyof T
    ? NoExtraKeysActivityArray<NonNullable<T['finally']>>
    : never;
};

/**
 * Enforces no extra keys on any actor configuration (emitter, child or
 * promise).
 *
 * @template `T` - Input actor config type.
 */
export type NoExtraKeysActorConfig<T> = T extends EmitterConfig
  ? NoExtraKeysEmitterConfig<T>
  : T extends ChildConfig
    ? NoExtraKeysChildConfig<T>
    : T extends PromiseConfig
      ? NoExtraKeysPromiseConfig<T>
      : ActorConfig;
