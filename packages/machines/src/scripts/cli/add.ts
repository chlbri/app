import { command, restPositionals } from 'cmd-ts';

import { add as handler } from '../functions/add';

/**
 * Definition of the `add` subcommand.
 *
 * Collects machine folder basenames as rest positionals and forwards them to
 * the codebase analysis handler.
 */
export const add = command({
  name: 'add',
  aliases: ['copy'],
  description: 'Add machines to the codebase analysis',
  args: {
    machines: restPositionals({
      displayName: 'machines',
      description: 'Folder basenames of the machines to add',
    }),
  },
  handler,
});
