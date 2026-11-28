/**
 * src/lib/db/sqlite-adapter.shim.cjs
 *
 * CJS shim for use in Vitest only.
 *
 * Vite 5 (bundled inside Vitest) cannot process `node:sqlite` imports from
 * ESM source because it strips the `node:` protocol prefix before resolving,
 * leaving bare `sqlite` which is not an npm package.
 *
 * vitest.config.ts aliases `@/lib/db/sqlite-adapter` → this file so the
 * CJS require() path is used in tests, bypassing Vite's broken resolution.
 * The `--experimental-sqlite` flag is passed via `poolOptions.forks.execArgv`.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require("node:sqlite");
module.exports = { DatabaseSync };
