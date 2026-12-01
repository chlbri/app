import type { Contract, State } from '@bemedev/app-contract';
import type { StateValue } from '@bemedev/app-contract/bemedev';
import { expandFn } from '@bemedev/app/bemedev';
import type { AddSubscriber_F } from '@bemedev/app/types';
import { decomposeSV, deepEqual, identity } from '@bemedev/app/utils';
import { useSync } from '@bemedev/react-sync';
import { useCallback } from 'react';

/**
 * React hook that creates reactive helpers for checking active state hierarchy.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 *
 * @param service - Service object containing `subscribe` and `state`.
 * @param service.subscribe - Subscription handler function of type {@linkcode AddSubscriber_F}.
 * @param service.state - Current state derived from the contract.
 *
 * @returns Object helper with `or` and `and` methods to check state hierarchy.
 *
 * @see {@linkcode decomposeSV}, {@linkcode useSync}, {@linkcode expandFn}, {@linkcode deepEqual}, {@linkcode identity}
 */
export function useIsInside<const Ct extends Contract = Contract>(service: {
  subscribe: AddSubscriber_F<Ct>;
  state: State<Ct>;
}) {
  const selector1 = (value: StateValue) => {
    return decomposeSV(value);
  };

  const dispatch = (matcher: 'some' | 'every') => {
    return (...states: string[]) => {
      const selector = () =>
        states[matcher](state => selector1(service.state.value).includes(state));
      return useSync(
        listener => {
          const { unsubscribe } = service.subscribe(listener, {
            equals: (first, next) => deepEqual(first.value, next.value),
            firstTime: true,
          });

          return unsubscribe;
        },
        selector,
        selector,
        identity,
      );
    };
  };

  const or = useCallback(dispatch('some'), [service]);
  const and = useCallback(dispatch('every'), [service]);
  const out = expandFn(and, { or, and });
  return out;
}
