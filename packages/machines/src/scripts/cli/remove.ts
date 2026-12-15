import { command, restPositionals } from 'cmd-ts';

import { remove as handler } from '../functions/remove';

/**
 * Definition of the `remove` subcommand.
 *
 * Collects machine folder basenames as rest positionals and forwards them to
 * the codebase analysis handler.
 */
export const remove = command({
  name: 'remove',
  description: 'Remove machines from the codebase analysis',
  args: {
    machines: restPositionals({
      displayName: 'machines',
      description: 'Folder basenames of the machines to remove',
    }),
  },
  handler,
});
