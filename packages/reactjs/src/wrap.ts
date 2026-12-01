import type { AddSubscriber_F, Contract, State } from '@bemedev/app/types';
import { wrap as _wrap } from '@bemedev/hook-wrapper';

import type { UseStateOptions } from './types';
import { useState } from './useState';

/**
 * Type of the {@linkcode wrap} helper: a factory building a render-prop
 * component from a service and optional selection options.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @see -- interface {@linkcode UseStateOptions}
 */
export type Wrapper_FC = <const Ct extends Contract = Contract, T = State<Ct>>(
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> },
  options?: UseStateOptions<Ct, T>,
) => (props: { children: (data: T) => React.ReactNode }) => React.ReactNode;

/**
 * Builds a render-prop component bound to a service and state selection.
 *
 * The returned component receives a `children` function called with the
 * selected state, mirroring the standalone {@linkcode useState} hook.
 *
 * @param args - The service and the optional selection options.
 *
 * @returns A component accepting a `children` render function.
 *
 * @see -- type {@linkcode Wrapper_FC}
 */
export const wrap: Wrapper_FC = (...args) => {
  return _wrap(() => useState(...args));
};
