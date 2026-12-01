import type { NodeConfig2, RecordS } from '@bemedev/app-contract';
import { expandFn } from '@bemedev/app-contract/bemedev';
import { flatByKey } from '@bemedev/decompose';

import { DEFAULT_DELIMITER } from '#constants';

import type { FlatMapN } from '../types';

/**
 * Function signature for flattening state node configuration map.
 *
 * @template | {@linkcode NodeConfig2} `T` - Root node configuration type.
 *
 * @param config - State node configuration.
 * @param children - Whether to include child states.
 * @param sep - Delimiter string.
 *
 * @returns Flattened state map of type {@linkcode FlatMapN}.
 */
export type FlatMap_F<T extends NodeConfig2 = NodeConfig2> = <
  const SN extends T,
  Wc extends boolean = false,
>(
  config: SN,
  children?: Wc,
  sep?: string,
) => FlatMapN<SN, Wc>;

/**
 * Flattens a state node configuration into a map structure.
 *
 * @param node - The state node configuration to flatten.
 * @param withChildren - Whether to include child states in the output.
 * @param delimiter - The delimiter to use for paths in the output map. Defaults to {@linkcode DEFAULT_DELIMITER}.
 *
 * @returns A flat map of the state node configuration.
 *
 * @see {@linkcode FlatMap_F}
 */
export const flatMap = expandFn(
  ((node, children, sep = DEFAULT_DELIMITER) => {
    return flatByKey.low(node, 'states', { children, sep });
  }) as FlatMap_F,
  {
    low: (node: NodeConfig2, children = false, sep = DEFAULT_DELIMITER) => {
      return flatByKey.low(node, 'states', {
        children,
        sep,
      }) as RecordS<NodeConfig2>;
    },
  },
);
