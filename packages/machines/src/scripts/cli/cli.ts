import { subcommands } from 'cmd-ts';

import { BIN } from '../constants';
import { add } from './add';
import { list } from './list';
import { remove } from './remove';

/**
 * Root command group of the machines CLI.
 *
 * Registers the `add`, `remove` and `list` subcommands under the
 * {@linkcode BIN} binary name.
 *
 * @see {@linkcode add}, {@linkcode list}, {@linkcode remove}
 */
export const cli = subcommands({
  name: BIN,
  description: 'Machines commands for Bemedev machine management.',
  cmds: { add, remove, list },
});
