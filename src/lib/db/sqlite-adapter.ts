/**
 * src/lib/db/sqlite-adapter.ts
 *
 * Thin re-export of the DatabaseSync class from node:sqlite.
 *
 * This indirection exists so that vitest.config.ts can alias this module
 * to a CJS-compatible shim during testing (Vite 5 cannot resolve `node:`
 * protocol imports from ESM source). All application code imports
 * DatabaseSync from this file rather than directly from "node:sqlite".
 */
export { DatabaseSync } from "node:sqlite";
