#!/usr/bin/env node

/**
 * Executable entry point of the `machines` CLI.
 *
 * @see {@linkcode cli}
 */

import { run } from 'cmd-ts';

import { cli } from './cli';

void run(cli, process.argv.slice(2));
