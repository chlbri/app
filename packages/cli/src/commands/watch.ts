import { relative } from 'path';

import { array, command, multioption, option, string } from 'cmd-ts';
import nodeWatch from 'node-watch';

import { DEFAULT_REGEX } from '../core/constants';
import { generator } from '../core/generator';
import { createStarter } from '../core/helpers/starter';

/**
 * CLI command: `app watch`
 *
 * Long-running file system watcher that monitors machine files and regenerates
 * their type declaration file automatically on any change.
 *
 * Behavior:
 * 1. **Initial generation**: Performs full generation on startup
 * 2. **Watch phase**: Monitors all *.machine.ts and *.fsm.ts files for changes
 *    and regenerates the single `app.gen.ts` output
 * 3. **Debounced, serialized regeneration**: Waits 300ms of stability before
 *    regenerating, queues overlapping events and logs generation failures
 *    instead of crashing (handles editor save sequences and git checkouts
 *    gracefully)
 * 4. **Feedback**: Logs change detection and regeneration completion
 * 5. **Graceful shutdown**: Responds to Ctrl+C and closes watcher cleanly
 *
 * Ideal for development workflows:
 * - Automatic type updates as you modify machine configs
 * - Immediate IDE feedback (via generated types)
 * - No manual regeneration needed
 * - Works seamlessly with hot reload / dev servers
 *
 * **Arguments:**
 * - `--excludes, -e [patterns...]` - Glob patterns to exclude (default: node_modules, dist, lib)
 * - `--cwd, -c [path]` - Directory where the glob pattern is applied (default: current working directory)
 *
 * **Usage Examples:**
 * ```bash
 * # Start watching
 * pnpm run generate:watch
 *
 * # Custom working directory
 * app watch --cwd ./packages/app
 *
 * # Exclude additional directories
 * app watch --excludes temp build
 *
 * # Run alongside dev server
 * pnpm run dev &
 * pnpm run generate:watch
 * ```
 *
 * **Important Notes:**
 * - Runs indefinitely until Ctrl+C is pressed
 * - Handles file stabilization with a 300ms debounce applied to change events
 * - Automatically scaffolds a new `.machine.ts` / `.fsm.ts` file with
 *   `createMachine('name', ...)` when `@bemedev/app` is installed in the
 *   current package, or `createContract('name', ...)` otherwise. The check is
 *   performed against the nearest `package.json`, never the monorepo root.
 * - Ignores changes in excluded directories and output file itself
 * - Logs are written to stderr for script integration
 *
 * @see [node-watch](https://www.npmjs.com/package/node-watch) for file change
 * events, [cmd-ts](https://www.npmjs.com/package/cmd-ts) for CLI arguments and
 * [ts-morph](https://www.npmjs.com/package/ts-morph) for starter machine files
 */
export const watch = command({
  name: 'watch',
  description:
    'Watch *.machine.ts / *.fsm.ts files and regenerate app.gen.ts on change',
  aliases: ['dev'],
  args: {
    excludes: multioption({
      type: array(string),
      long: 'excludes',
      short: 'e',
      description: 'Directories to exclude',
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
        'The directory where to search files (defaults to current working directory). N.B: Not the ts root directory, but the directory where the glob pattern will be applied.',
    }),
  },
  handler: async options => {
    /** Initial generation */
    await generator(options);

    /**
     * Events are queued so overlapping changes cannot race on the output file,
     * and failures are logged: `node-watch` ignores the handler's promise, so
     * a rejection would surface as an unhandled rejection.
     */
    let queue: Promise<unknown> = Promise.resolve();
    const enqueue = (task: () => Promise<unknown>) => {
      queue = queue
        .then(task)
        /* v8 ignore start -- @preserve */
        .catch(error => {
          console.error('[app] Generation failed:', error);
        });
      /* v8 ignore stop -- @preserve */
      return queue;
    };
    const generate = () => enqueue(() => generator(options));

    const watcher2 = nodeWatch(options.cwd, {
      recursive: true,
      delay: 300,
      filter: DEFAULT_REGEX,
    }).on('change', (event, path) => {
      /* v8 ignore start -- @preserve */
      if (typeof path !== 'string') return;
      /* v8 ignore stop -- @preserve */

      if (event === 'update') {
        console.warn('path', '=>', path);
        const relativePath = relative(options.cwd, path);
        return enqueue(async () => {
          await createStarter(relativePath, options.cwd);
          return generator(options);
        });
      }

      console.log(`\nChange detected: ${path}`);
      return generate();
    });

    console.log(`\nWatching for changes in ${options.cwd}...`);
    console.log('Press Ctrl+C to stop.\n');

    // Keep process alive
    /* v8 ignore start -- @preserve */
    process.on('SIGINT', async () => {
      watcher2.close();
      process.exit(0);
    });
    /* v8 ignore stop -- @preserve */

    return watcher2;
  },
});
