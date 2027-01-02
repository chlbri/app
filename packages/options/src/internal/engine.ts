/**
 * Single engine building the helpers injected into option callbacks.
 *
 * Default options are implemented here, at build time. There is a single
 * (synchronous) runtime now. Plugins are part of the machine options, not of
 * this engine.
 *
 * @module engine
 */

import type { AnyRecord, Contract } from '@bemedev/app-contract';

import { createCommonHelpers } from './common';
import { createSyncUtilities } from './sync';

/**
 * Builds the helper surface of a contract.
 *
 * The contract drives everything: configuration and event list. The default
 * options are implemented here with the synchronous utilities.
 *
 * @param contract - Contract the helpers are built for.
 *
 * @returns The resolved helper object.
 */
export const createHelpers = <Ct extends Contract = Contract>(
  contract: Ct,
): AnyRecord => {
  const common = createCommonHelpers(contract);
  const utilities = createSyncUtilities(contract, common);
  return { ...common.utilities, ...utilities };
};
