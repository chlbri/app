import type { Contract, ContractEventType, State } from '@bemedev/app-contract';
import { expandFn, type NOmit } from '@bemedev/app-contract/bemedev';
import type { AddSubscriber_F } from '@bemedev/app/types';
import type { ReactNode } from 'react';
import type { UseStateOptions } from './types';
import { useCan } from './useCan';
import { useIsInside } from './useIsInside';
import { useState } from './useState';
import { wrap as _wrap } from './wrap';
import type { WrapperProps } from './Wrapper';
import { Wrapper } from './Wrapper';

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
  const wrap = expandFn(
    <T = State<Ct>>(
      selector: (state: State<Ct>) => T,
      options?: NOmit<UseStateOptions<Ct, T>, 'selector'>,
    ) => {
      return _wrap(service, { ...options, selector });
    },
    {
      noParams: <T = State<Ct>>(
        selector: (state: State<Ct>) => T,
        children: (data: T) => ReactNode,
        options?: NOmit<UseStateOptions<Ct, T>, 'selector'>,
      ) => {
        return () => _wrap(service, { ...options, selector })({ children });
      },
    },
  );

  return {
    can: useCan(service),
    isInside: useIsInside(service),
    wrap,

    // TODO : Create hooks.effect for useEffect */
    state: <T = State<Ct>>(options?: UseStateOptions<Ct, T>) => {
      return useState(service, options);
    },

    Wrapper: <T = State<Ct>>(args: NOmit<WrapperProps<Ct, T>, 'service'>) => {
      return Wrapper({ ...args, service });
    },
  };
}

/**
 * Alias for function {@linkcode useService}.
 */
export const createHooks = useService;
