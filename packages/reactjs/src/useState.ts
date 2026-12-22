import type { Contract, State } from '@bemedev/app-contract';
import { identity } from '@bemedev/app-contract/bemedev';
import type { AddSubscriber_F, SubscriberOptions } from '@bemedev/app/types';
import { deepEqual } from '@bemedev/app/utils';
import { useSync } from '@bemedev/react-sync';
import { useCallback } from 'react';

import type { UseStateOptions } from './types';

/**
 * A hook that creates a React state from a service with a subscribe function.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @param service - The service containing state and subscribe method.
 * @param service.subscribe - Subscription handler function of type {@linkcode AddSubscriber_F}.
 * @param service.state - Current state derived from the contract.
 * @param options - Optional configuration options of type {@linkcode UseStateOptions}.
 * @param options.selector - Optional selector function projecting the state into a sub-state.
 * @param options.equals - Optional equality comparator for the selected state.
 * @param options.stateEquals - Optional equality comparator for the machine state before selection.
 * @param options.throttle - Optional maximum call interval in milliseconds.
 * @param options.debounce - Optional inactivity delay in milliseconds.
 *
 * @returns The selected state of type `T`.
 *
 * @see {@linkcode useSync}, {@linkcode deepEqual}, {@linkcode identity}
 */
export function useState<const Ct extends Contract = Contract, T = State<Ct>>(
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> },
  options?: UseStateOptions<Ct, T>,
): T {
  const {
    selector = identity,
    equals = deepEqual,
    stateEquals = deepEqual,
    throttle,
    debounce,
  } = options ?? {};
  const _selector = () => selector(service.state);

  const subscribe = useCallback(
    (listener: any) => {
      const subscribeOptions = {
        equals: stateEquals,
        ...(throttle !== undefined ? { throttle } : {}),
        ...(debounce !== undefined ? { debounce } : {}),
      } as SubscriberOptions<Ct>;
      const { unsubscribe } = service.subscribe(listener, subscribeOptions);

      return unsubscribe;
    },
    [service, selector, equals, stateEquals, throttle, debounce],
  );

  return useSync(subscribe, _selector, _selector, identity as any, equals);
}
