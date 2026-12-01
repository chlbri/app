import { State } from '@bemedev/app-contract/internal';
import { Contract } from '@bemedev/app-contract/types';
import { nothing } from '@bemedev/app-plugins/internal';
import { AddSubscriber_F, Dequal_F, FnMapR } from '@bemedev/app/types';
import { useEffect } from 'react';

export type EffectOptions<Ct extends Contract> = {
  equals?: Dequal_F<State<Ct>>;
  firstTime?: boolean;
  hook?: () => any;
  fn?: FnMapR<Ct, void>;
};

export const effect = <const Ct extends Contract = Contract>(
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> },
  options?: EffectOptions<Ct>,
) => {
  const { equals, firstTime, hook, fn } = options ?? {};

  useEffect(() => {
    const { unsubscribe } = service.subscribe(fn ?? nothing, { equals, firstTime });
    return unsubscribe as any;
  }, [service, fn]);

  useEffect(() => {
    hook?.();
  }, [hook]);
};
