import { State } from '@bemedev/app-contract/internal';
import { Contract } from '@bemedev/app-contract/types';
import { AddSubscriber_F, Dequal_F, FnMapR } from '@bemedev/app/types';
import { useEffect } from 'react';

/**
 * Options configuring the {@linkcode effect} hook.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 *
 * @property equals - Optional equality comparator of type {@linkcode Dequal_F}
 * used to skip unchanged states.
 * @property firstTime - When `true`, the callback runs immediately with the
 * current state.
 * @property hook - Optional parameterless custom hook executed when its
 * reference changes.
 * @property fn - Optional state callback of type {@linkcode FnMapR} invoked on
 * each accepted state.
 */
export type EffectOptions<Ct extends Contract> = {
  equals?: Dequal_F<State<Ct>>;
  firstTime?: boolean;
  hook?: () => any;
  fn?: FnMapR<Ct, void>;
};

/**
 * Subscribes a callback to a service through React effects.
 *
 * The `fn` option is subscribed once per `service`/`fn` pair, forwarding the
 * `equals` and `firstTime` options to the subscription. The `hook` option runs
 * on every change of its reference. Both effects clean up their subscription
 * when the component unmounts.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 *
 * @param service - The service containing state and subscribe method.
 * @param service.subscribe - Subscription handler function of type
 * {@linkcode AddSubscriber_F}.
 * @param service.state - Current state derived from the contract.
 * @param options - Optional configuration of type {@linkcode EffectOptions}.
 * @param options.equals - Optional equality comparator used by the
 * subscription.
 * @param options.firstTime - When `true`, the callback runs immediately with
 * the current state.
 * @param options.hook - Optional parameterless custom hook executed when its
 * reference changes.
 * @param options.fn - Optional state callback invoked on each accepted state.
 *
 * @returns Nothing.
 */
export const effect = <const Ct extends Contract = Contract>(
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> },
  options?: EffectOptions<Ct>,
) => {
  const { equals, firstTime, hook, fn } = options ?? {};

  useEffect(() => {
    if (fn) {
      const { unsubscribe } = service.subscribe(fn, { equals, firstTime });
      return unsubscribe as any;
    }
  }, [service, fn]);

  useEffect(() => {
    hook?.();
  }, [hook]);
};
