import type { NodeConfig2, RecordS } from '@bemedev/app/types';
import { createBetterSet, type BetterSet } from '@bemedev/better-set';

import { buildPaths, traverse } from './parseTree.helpers';
import type {
  ConfigPaths,
  NoExtraKeysConfigPaths,
  ParseTreeContext,
} from './parseTree.types';

/**
 * Output object structure returned by function {@linkcode parseTree}.
 */
type Output = {
  __config: NodeConfig2;
  flat: RecordS<NodeConfig2>;
  paths: { map: NoExtraKeysConfigPaths<ConfigPaths>; all: string[] };
  actions: BetterSet<string>;
  guards: BetterSet<string>;
  emitters: BetterSet<string>;
  children: BetterSet<string>;
  promises: BetterSet<string>;
  delays: BetterSet<string>;
  allPaths: BetterSet<string>;
  targets: BetterSet<string>;
  events: BetterSet<string>;
  pContextKeys: BetterSet<string>;
  tags: BetterSet<string>;
};

/**
 * Type alias for function {@linkcode parseTree}.
 *
 * @param config - Machine configuration node of type {@linkcode NodeConfig2}.
 *
 * @returns Parsed tree analysis result.
 */
export type ParseTree_F = (config: NodeConfig2) => Output;

/**
 * Traverses a machine configuration node tree and extracts symbol sets and path mappings.
 *
 * @param config - Machine configuration node of type {@linkcode NodeConfig2}.
 *
 * @returns Parsed tree analysis result.
 *
 * @see {@linkcode traverse}, {@linkcode buildPaths}
 */
export const parseTree: ParseTree_F = config => {
  const __config = config;

  // Initialize context with Sets
  const ctx: ParseTreeContext = {
    actions: createBetterSet<string>(),
    guards: createBetterSet<string>(),
    emitters: createBetterSet<string>(),
    children: createBetterSet<string>(),
    promises: createBetterSet<string>(),
    delays: createBetterSet<string>(),
    allPaths: createBetterSet<string>(),
    targets: createBetterSet<string>(),
    events: createBetterSet<string>(),
    pContextKeys: createBetterSet<string>(),
    tags: createBetterSet<string>(),
  };

  // Traverse through all nodes in flat structure
  traverse(ctx, config);
  const { __flat, ...rest } = ctx;
  const flat = __flat!;

  return {
    ...rest,
    flat,
    __config,

    paths: { map: buildPaths(flat), all: Object.keys(flat) },
  };
};
