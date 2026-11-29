import type { Fn } from '@bemedev/app-contract/bemedev';
import type { AddSubscriber_F, Contract, State } from '@bemedev/app/types';
import { Wrapper as _Wrapper } from '@bemedev/hook-wrapper';
import type { ReactNode } from 'react';
import type { UseStateOptions } from './types';
import { useState } from './useState';

export type WrapperProps<Ct extends Contract = Contract, T = State<Ct>> = {
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> };
  children: Fn<[T], ReactNode>;
} & UseStateOptions<Ct, T>;

export type WrapperComponent_FC = <
  const Ct extends Contract = Contract,
  T = State<Ct>,
>(
  props: WrapperProps<Ct, T>,
) => ReactNode;

export const Wrapper: WrapperComponent_FC = ({ service, children, ...options }) => {
  const hook = () => useState(service, options);
  return _Wrapper({ hook, children });
};
