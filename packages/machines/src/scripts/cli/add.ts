import { command, flag, option, restPositionals, string } from 'cmd-ts';

import { add as handler } from '../functions/add';

/**
 * Definition of the `add` subcommand.
 *
 * Collects the machine names as rest positionals and forwards them to the
 * copy handler. The `--cwd` option selects the target project root and
 * `--force` allows overwriting a machine that already exists.
 */
export const add = command({
  name: 'add',
  aliases: ['copy'],
  description: 'Copy machines into a project without depending on @bemedev/machines',
  args: {
    machines: restPositionals({
      displayName: 'machines',
      description:
        'Folder basenames of the machines to copy (defaults to every available machine)',
      type: string,
    }),

    cwd: option({
      // #region Too much to handle for vitest
      /* v8 ignore start -- @preserve */
      defaultValue: () => process.cwd(),
      /* v8 ignore stop -- @preserve */
      // #endregion

      type: string,
      long: 'cwd',
      short: 'c',

      description:
        'Target project root where machines are copied (defaults to current working directory)',
    }),

    force: flag({
      long: 'force',
      short: 'f',
      description: 'Overwrite machines already present in the target project',
    }),
  },
  handler: ({ machines, cwd, force }) => handler({ machines, cwd, force }),
});
