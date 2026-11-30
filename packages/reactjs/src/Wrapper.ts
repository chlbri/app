import type { Fn } from '@bemedev/app-contract/bemedev';
import type { AddSubscriber_F, Contract, State } from '@bemedev/app/types';
import { Wrapper as _Wrapper } from '@bemedev/hook-wrapper';
import type { ReactNode } from 'react';
import type { UseStateOptions } from './types';
import { useState } from './useState';

/**
 * Props accepted by the component returned by {@linkcode Wrapper}.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @property service - The service exposing its current state and subscription
 * handler.
 * @property children - Render function receiving the selected state.
 *
 * @see -- interface {@linkcode UseStateOptions}
 */
export type WrapperProps<Ct extends Contract = Contract, T = State<Ct>> = {
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> };
  children: Fn<[T], ReactNode>;
} & UseStateOptions<Ct, T>;

/**
 * Type of the {@linkcode Wrapper} component: a function component accepting
 * {@linkcode WrapperProps}.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 */
export type WrapperComponent_FC = <
  const Ct extends Contract = Contract,
  T = State<Ct>,
>(
  props: WrapperProps<Ct, T>,
) => ReactNode;

/**
 * Render-prop component rendering its `children` with the selected state.
 *
 * @param props - The service, the render function and the optional selection
 * options.
 *
 * @returns The rendered `children` output.
 *
 * @see -- type {@linkcode WrapperComponent_FC}
 */
export const Wrapper: WrapperComponent_FC = ({ service, children, ...options }) => {
  const hook = () => useState(service, options);
  return _Wrapper({ hook, children });
};
