import { command } from 'cmd-ts';

import { list as handler } from '../functions/list';

/**
 * Definition of the `list` subcommand.
 *
 * Takes no arguments and prints every machine available in the package.
 */
export const list = command({
  name: 'list',
  description: 'List the machines available in @bemedev/machines',
  args: {},
  handler,
});
