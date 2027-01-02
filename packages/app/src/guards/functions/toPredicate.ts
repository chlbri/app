import type { PredicateS3 } from '@bemedev/app-contract';
import type { Contract } from '@bemedev/app-options';
import { isDefined } from '@bemedev/app-options/bemedev';
import { isString } from '@bemedev/app-options/internal';
import { reduceFnMap } from '@bemedev/app-options/plugins/internal';
import {
  default as recursive,
  type GuardDefUnion,
} from '@bemedev/boolean-recursive';

import { GUARD_TYPE } from '#constants';
import type { GuardConfig, PredicateMap } from '#guards';
import type { StateExtended } from '#states';

/**
 * Signature for guard recursive parser function.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 *
 * @param guard - Guard configuration.
 * @param guards - Predicate map.
 * @param events - Machine events list.
 */
export type _ToPredicateF = <Ct extends Contract = Contract>(
  guard: GuardConfig,
  guards: PredicateMap<Ct> | undefined,
  ...events: string[]
) => { func?: GuardDefUnion<[StateExtended<Ct>]> | undefined; errors: string[] };

/**
 * Internal helper for converting guard configurations into boolean-recursive
 * definitions.
 */
export type _ToPredicate = _ToPredicateF;

/**
 * Signature for converting guard config into executable sync predicate.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 *
 * @param guard - Guard configuration.
 * @param guards - Predicate map.
 * @param events - Machine events list.
 */
export type ToPredicate_F = <Ct extends Contract = Contract>(
  guard: GuardConfig,
  guards: PredicateMap<Ct> | undefined,
  ...events: string[]
) => { predicate?: PredicateS3<Ct> | undefined; errors: string[] };

/**
 * Combined type for guard predicate converters.
 *
 * @see {@linkcode ToPredicate_F}
 */
export type ToPredicate = ToPredicate_F;

/**
 * Internal implementation to convert a guard configuration into a predicate
 * structure.
 *
 * @param guard - Guard configuration.
 * @param _guards - Map of predicates.
 * @param events - List of event names.
 *
 * @returns Object containing optional predicate function and accumulated error
 * strings.
 */
const _toPredicateFn: _ToPredicateF = (guard, _guards, ...events) => {
  const errors: string[] = [];

  if (isString(guard)) {
    const fn = _guards?.[guard];
    if (typeof fn === 'boolean') return { func: () => fn, errors };
    const func = fn ? reduceFnMap(fn, ...events) : undefined;
    if (!func) errors.push(`Predicate (${guard}) is not defined`);
    return { func: func as any, errors };
  }

  const makeArray = (guards: GuardConfig[]) => {
    return guards
      .map(guard => _toPredicate(guard, _guards, ...events))
      .filter(({ errors: errors1 }) => {
        errors.push(...errors1);
        return true;
      })
      .map(({ func }) => func)
      .filter(isDefined);
  };

  if (GUARD_TYPE.and in guard) {
    const and = makeArray(guard.and);
    const check = and.length < 1;
    if (check) return { errors };

    return { func: { and }, errors };
  }

  const or = makeArray(guard.or);
  const check = or.length < 1;
  if (check) return { errors };

  return { func: { or }, errors };
};

/**
 * Internal converter function resolving guard definitions into recursive guard
 * objects.
 */
export const _toPredicate: _ToPredicate = _toPredicateFn;

/**
 * Converts a guard configuration into an executable predicate function.
 *
 * @param guard - The guard configuration of type {@linkcode GuardConfig}.
 * @param guards - The map of guards containing functions to execute.
 * @param events - List of events of the machine.
 *
 * @returns An object containing the predicate function and any errors
 * encountered.
 *
 * @see {@linkcode reduceFnMap}, {@linkcode isString}, {@linkcode GUARD_TYPE}, {@linkcode recursive}
 */
export const toPredicate: ToPredicate = (guard, guards, ...events) => {
  const { func, errors } = _toPredicate(guard, guards, ...events);
  if (!func) return { errors };
  const predicate = recursive(func);
  return { predicate, errors };
};
