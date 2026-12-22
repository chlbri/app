import type { AddSubscriber_F, Contract, State } from '@bemedev/app/types';
import type { ReactNode } from 'react';

import type { WrapperOptionsWithHook, WrapperOptionsWithoutHook } from './types';
import { useState } from './useState';

/**
 * Shape of the service consumed by the render-prop helpers.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 */
type Service<Ct extends Contract> = {
  subscribe: AddSubscriber_F<Ct>;
  state: State<Ct>;
};

/**
 * Props accepted by {@linkcode Wrapper} when a custom hook is provided.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 * @template `R` - Return type of the custom hook.
 *
 * @property service - The service exposing its current state and subscription
 * handler.
 * @property children - Render function receiving the selected state and the
 * custom hook return value.
 *
 * @see -- type {@linkcode WrapperOptionsWithHook}
 */
export type WrapperPropsWithHook<
  Ct extends Contract = Contract,
  T = State<Ct>,
  R = any,
> = {
  service: Service<Ct>;
  children: (data: T, hookData: R) => ReactNode;
} & WrapperOptionsWithHook<Ct, T, R>;

/**
 * Props accepted by {@linkcode Wrapper} when no custom hook is provided.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @property service - The service exposing its current state and subscription
 * handler.
 * @property children - Render function receiving only the selected state.
 *
 * @see -- type {@linkcode WrapperOptionsWithoutHook}
 */
export type WrapperPropsWithoutHook<
  Ct extends Contract = Contract,
  T = State<Ct>,
> = {
  service: Service<Ct>;
  children: (data: T) => ReactNode;
} & WrapperOptionsWithoutHook<Ct, T>;

/**
 * Union of the two accepted shapes of {@linkcode Wrapper} props.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 * @template `R` - Return type of the custom hook.
 */
export type WrapperProps<Ct extends Contract = Contract, T = State<Ct>, R = any> =
  | WrapperPropsWithHook<Ct, T, R>
  | WrapperPropsWithoutHook<Ct, T>;

/**
 * Type of the {@linkcode Wrapper} component: a function component accepting
 * {@linkcode WrapperProps}.
 *
 * When a `hook` is provided, the `children` render function receives the hook
 * return value as second argument. Otherwise it only receives the selected
 * state.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 * @template `R` - Return type of the custom hook.
 */
export type WrapperComponent_FC = {
  /** With a custom hook: `children` receives `(data, hookData)`. */
  <const Ct extends Contract = Contract, T = State<Ct>, R = any>(
    props: WrapperPropsWithHook<Ct, T, R>,
  ): ReactNode;

  /** Without a custom hook: `children` only receives `(data)`. */
  <const Ct extends Contract = Contract, T = State<Ct>>(
    props: WrapperPropsWithoutHook<Ct, T>,
  ): ReactNode;
};

/**
 * Implementation of the {@linkcode Wrapper} render-prop component.
 *
 * @param props - Props containing the service, render function, optional hook and
 * selection options.
 *
 * @returns The rendered `children` output.
 */
const WrapperImpl = ({
  service,
  children,
  hook,
  ...options
}: WrapperProps<Contract, any, any>) => {
  const data = useState(service, options);
  const hookData = hook?.();
  return (children as any)(data, hookData);
};

/**
 * Render-prop component rendering its `children` with the selected state.
 *
 * The `hook` option, when provided, is executed inside the component and its
 * return value is forwarded as the second argument of `children`. Because the
 * hook runs inside the component, it can use any React hook without breaking
 * the rules of hooks.
 *
 * @param props - The service, the render function, the custom hook and the
 * optional selection options.
 * @param props.hook - A parameterless custom hook whose return value is
 * forwarded to the render function.
 *
 * @returns The rendered `children` output.
 *
 * @see -- type {@linkcode WrapperComponent_FC}
 */
export const Wrapper = WrapperImpl as WrapperComponent_FC;
