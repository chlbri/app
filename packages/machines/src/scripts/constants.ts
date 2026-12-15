/** Name of the binary exposing the machines CLI commands. */
export const BIN = 'machines';

/** Folder, relative to the package root, containing the source machines. */
export const SOURCE_DIR = 'src/machines';

/** Folder, relative to the consumer project, where machines are copied. */
export const TARGET_DIR = 'src/machines';

/** Generated declaration file copied once alongside the first machine. */
export const GEN_FILE = 'app.gen.ts';

/** Matches test files that are never copied into a consumer project. */
export const TEST_FILE = /\.(test|test-d|spec)\.(ts|tsx)$/;

/** Matches generated declaration files that are not machine sources. */
export const GENERATED_FILE = /\.(gen|d)\.ts$/;
