import { subcommands } from 'cmd-ts';

import { BIN } from '../constants';
import { add } from './add';
import { list } from './list';

/**
 * Root command group of the machines CLI.
 *
 * Registers the `add` and `list` subcommands under the {@linkcode BIN}
 * binary name.
 */
export const cli = subcommands({
  name: BIN,
  description: 'Machines commands for Bemedev machine management.',
  cmds: { add, list },
});
