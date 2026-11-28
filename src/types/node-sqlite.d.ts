/**
 * src/types/node-sqlite.d.ts
 *
 * Type declarations for Node.js 22 built-in `node:sqlite` module.
 *
 * @types/node@20 does not include these types. We declare them here rather
 * than upgrading the entire @types/node package, keeping the diff minimal.
 *
 * These declarations mirror the Node.js 22.x API surface that Coy Discover uses.
 * Full upstream types: https://nodejs.org/api/sqlite.html
 */

declare module "node:sqlite" {
  export interface StatementResultingChanges {
    changes: number;
    lastInsertRowid: number | bigint;
  }

  export interface StatementOptions {
    varargs?: boolean;
  }

  export class StatementSync {
    all(...params: unknown[]): unknown[];
    get(...params: unknown[]): unknown | undefined;
    run(...params: unknown[]): StatementResultingChanges;
    sourceSQL(): string;
    expandedSQL(): string;
    setAllowBareNamedParameters(enabled: boolean): void;
    setReadBigInts(enabled: boolean): void;
  }

  export interface DatabaseSyncOptions {
    open?: boolean;
    readOnly?: boolean;
    enableForeignKeyConstraints?: boolean;
    enableDoubleQuotedStringLiterals?: boolean;
  }

  export class DatabaseSync {
    constructor(location: string, options?: DatabaseSyncOptions);
    open(): void;
    close(): void;
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    function(name: string, fn: (...args: unknown[]) => unknown): void;
    aggregate(name: string, options: object): void;
    loadExtension(path: string): void;
  }
}
