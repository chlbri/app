import type { Contract, ContractEventTypeOf, State } from '@bemedev/app-contract';
import { expandFn, type NOmit } from '@bemedev/app-contract/bemedev';
import type { AddSubscriber_F } from '@bemedev/app/types';
import { type ReactNode } from 'react';

import { effect as _effect, type EffectOptions } from './effect';
import type { UseStateOptions } from './types';
import { useCan } from './useCan';
import { useIsInside } from './useIsInside';
import { useState } from './useState';
import { wrap as _wrap } from './wrap';
import type { WrapperPropsWithHook, WrapperPropsWithoutHook } from './Wrapper';
import { Wrapper as _Wrapper } from './Wrapper';

/**
 * Type of the `Wrapper` helper returned by {@linkcode useService}.
 *
 * When a `hook` is provided, the render function receives the hook return
 * value as second argument. Otherwise it only receives the selected state.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 */
/**
 * Distributes `Omit` over union types so mutually exclusive option unions keep
 * their constraints.
 *
 * @template `T` - Type to omit from.
 * @template `K` - Keys to omit.
 */
type DistributeOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

type ServiceWrapper<Ct extends Contract> = {
  /** With a custom hook: `children` receives `(data, hookData)`. */
  <T = State<Ct>, R = any>(
    args: NOmit<WrapperPropsWithHook<Ct, T, R>, 'service'>,
  ): ReactNode;

  /** Without a custom hook: `children` only receives `(data)`. */
  <T = State<Ct>>(args: NOmit<WrapperPropsWithoutHook<Ct, T>, 'service'>): ReactNode;
};

/**
 * React hook that binds state management, event checking, and hierarchy querying for a service.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 *
 * @param service - Service instance containing `subscribe`, `state`, and `canEvents`.
 * @param service.subscribe - Subscription handler function of type {@linkcode AddSubscriber_F}.
 * @param service.state - Current state derived from -- type {@linkcode Contract}.
 * @param service.canEvents - Method to check event execution capability.
 *
 * @returns Service hooks object containing `state`, `can`, `isInside`, `effect`,
 * `wrap` and `Wrapper`.
 *
 * @see {@linkcode useState}, {@linkcode useCan}, {@linkcode useIsInside}, -- type {@linkcode UseStateOptions}
 */
export function useService<const Ct extends Contract = Contract>(service: {
  subscribe: AddSubscriber_F<Ct>;
  state: State<Ct>;
  canEvents: (...events: ContractEventTypeOf<Ct>[]) => boolean;
}) {
  const Wrapper: ServiceWrapper<Ct> = (args: any) => {
    return _Wrapper({ ...args, service });
  };

  const wrap = <T = State<Ct>>(
    selector: (state: State<Ct>) => T,
    options?: DistributeOmit<UseStateOptions<Ct, T>, 'selector'>,
  ) => {
    return _wrap(service, { ...options, selector } as UseStateOptions<Ct, T>);
  };

  const state = <T = State<Ct>>(options?: UseStateOptions<Ct, T>) => {
    return useState(service, options);
  };

  const noParams = <T = State<Ct>>(
    selector: (state: State<Ct>) => T,
    children: (data: T) => ReactNode,
    options?: DistributeOmit<UseStateOptions<Ct, T>, 'selector'>,
  ) => {
    return () =>
      _wrap(service, { ...options, selector } as UseStateOptions<Ct, T>)({
        children,
      });
  };

  return {
    can: useCan(service),
    isInside: useIsInside(service),
    Wrapper,
    state,
    effect: <T = State<Ct>>(
      selector: (state: State<Ct>) => T,
      fn: (value: T) => void,
      options?: EffectOptions<Ct, T>,
    ) => _effect(service, selector, fn, options),
    wrap: expandFn(wrap, { noParams }),
  };
}

/**
 * Alias for function {@linkcode useService}.
 */
export const createHooks = useService;
