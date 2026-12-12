import type { Contract } from '@bemedev/app-contract';

import { buildHelpers } from './internal';
import type { CreateOptionsWith } from './types';

export type {
  AsyncOptionsHelpers,
  CreateOptionsWith,
  LegacyOptions,
  OptionsHelper,
  OptionsHelpers,
  SyncOptionsHelpers,
} from './types';

export * from '@bemedev/app-contract';

/**
 * Curried `createOptions` signature.
 *
 * The returned function accepts an options callback and produces the machine
 * options object, typed with the contract option surface. Plugins are part of
 * the machine options, not of this callable.
 *
 * @example
 * ```ts
 * const options = createOptions(contract)(({ assign }) => ({
 *   actions: { increment: assign('count', ({ context }) => context.count + 1) },
 * }));
 * ```
 */
export type CreateOptions_F = <const C extends Contract>(
  contract: C,
) => CreateOptionsWith<C>;

/**
 * Creates machine options from a contract, without a machine instance.
 *
 * The returned function receives the same helpers as
 * `machine.createOptions` and produces the contract options object.
 *
 * @example
 * ```ts
 * import { createContract } from '@bemedev/app-contract';
 * import { createOptions } from '@bemedev/app-options';
 *
 * const contract = createContract(
 *   {
 *     initial: 'idle',
 *     states: { idle: { on: { INC: '/idle' } } },
 *   },
 *   { context: type({ count: 'number' }), sync: true },
 * );
 *
 * const options = createOptions(contract)(({ assign }) => ({
 *   actions: {
 *     increment: assign('count', ({ context }) => context.count + 1),
 *   },
 * }));
 * ```
 *
 * @see -- type {@linkcode CreateOptions_F}
 */
export const createOptions: CreateOptions_F = ((contract: Contract) => {
  const legacyOptions = Object.freeze({ _legacy: Object.freeze({}) }) as any;

  return (helper: (options: any, legacy: any) => any) =>
    helper(buildHelpers({ contract }), legacyOptions);
}) as CreateOptions_F;
