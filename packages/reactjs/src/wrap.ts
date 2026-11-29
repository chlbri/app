import type { AddSubscriber_F, Contract, State } from '@bemedev/app/types';
import { wrap as _wrap } from '@bemedev/hook-wrapper';
import type { UseStateOptions } from './types';
import { useState } from './useState';

export type Wrapper_FC = <const Ct extends Contract = Contract, T = State<Ct>>(
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> },
  options?: UseStateOptions<Ct, T>,
) => (props: { children: (data: T) => React.ReactNode }) => React.ReactNode;

export const wrap: Wrapper_FC = (...args) => {
  return _wrap(() => useState(...args));
};
