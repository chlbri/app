import type { Contract, ContractEventType, State } from '@bemedev/app-contract';
import { expandFn, type NOmit } from '@bemedev/app-contract/bemedev';
import type { AddSubscriber_F } from '@bemedev/app/types';
import { useCallback, type ReactNode } from 'react';

import { effect as _effect, EffectOptions } from './effect';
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
 * @param service.state - Current state derived from the contract.
 * @param service.canEvents - Method to check event execution capability.
 *
 * @returns Service hooks object containing `state`, `can`, `isInside`, `wrap`
 * and `Wrapper`.
 *
 * @see {@linkcode useState}, {@linkcode useCan}, {@linkcode useIsInside}, -- type {@linkcode UseStateOptions}
 */
export function useService<const Ct extends Contract = Contract>(service: {
  subscribe: AddSubscriber_F<Ct>;
  state: State<Ct>;
  canEvents: (...events: ContractEventType<Ct>[]) => boolean;
}) {
  const Wrapper: ServiceWrapper<Ct> = (args: any) => {
    return _Wrapper({ ...args, service });
  };

  const wrap = <T = State<Ct>>(
    selector: (state: State<Ct>) => T,
    options?: NOmit<UseStateOptions<Ct, T>, 'selector'>,
  ) => {
    return _wrap(service, { ...options, selector });
  };

  const state = <T = State<Ct>>(options?: UseStateOptions<Ct, T>) => {
    return useState(service, options);
  };

  const noParams = <T = State<Ct>>(
    selector: (state: State<Ct>) => T,
    children: (data: T) => ReactNode,
    options?: NOmit<UseStateOptions<Ct, T>, 'selector'>,
  ) => {
    return () => _wrap(service, { ...options, selector })({ children });
  };

  return {
    can: useCan(service),
    isInside: useIsInside(service),
    Wrapper,
    state: useCallback<typeof state>(state, [service]),

    effect: useCallback(
      (options?: EffectOptions<Ct>) => _effect(service, options),
      [service],
    ),

    wrap: expandFn(useCallback<typeof wrap>(wrap, [service]), {
      noParams: useCallback<typeof noParams>(noParams, [service]),
    }),
  };
}

/**
 * Alias for function {@linkcode useService}.
 */
export const createHooks = useService;
