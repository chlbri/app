/**
 * Single engine building the helpers injected into option callbacks.
 *
 * Default options are implemented here, at build time: the built-in helpers
 * are projected for the contract mode. Plugins are part of the machine
 * options, not of this engine.
 *
 * @module engine
 */

import type { AnyRecord, Contract } from '@bemedev/app-contract';

import type { UtilityMap, UtilityMode } from '../plugins/types';
import { createAsyncUtilities } from './async';
import { createCommonHelpers } from './common';
import { createSyncUtilities } from './sync';

/**
 * Projects a descriptor map to one execution mode.
 *
 * @param target - Descriptor map to project.
 * @param mode - Execution mode to project on.
 *
 * @returns A frozen map of the selected implementations.
 */
const project = (target: UtilityMap, mode: UtilityMode) =>
  Object.freeze(
    Object.fromEntries(
      Object.entries(target).map(([name, descriptor]) => [name, descriptor[mode]]),
    ),
  ) as AnyRecord;

/**
 * Implements the default options of one execution mode.
 *
 * @param contract - Contract the helpers are built for.
 * @param mode - Execution mode to resolve.
 *
 * @returns The resolved helper surface of the mode.
 */
const build = (contract: Contract, mode: UtilityMode): AnyRecord => {
  const common = createCommonHelpers(contract);

  const modeUtilities =
    mode === 'sync'
      ? createSyncUtilities(contract, common)
      : createAsyncUtilities(contract, common);

  const defaults = { ...common.utilities, ...modeUtilities } as UtilityMap;

  return project(defaults, mode);
};

/**
 * Builds the helper surface of one execution mode.
 *
 * The contract drives everything: mode, configuration and event list. The
 * default options are implemented here and projected for the contract mode.
 *
 * @param contract - Contract the helpers are built for.
 *
 * @returns The resolved helper object of the contract mode.
 */
export const createHelpers = <Ct extends Contract = Contract>(
  contract: Ct,
): AnyRecord => {
  const mode: UtilityMode = contract.types?.sync === true ? 'sync' : 'async';
  return build(contract, mode);
};
