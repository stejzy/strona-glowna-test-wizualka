// Runtime: Node 22.17+. The site's @types/node 20 predates node:sqlite.
declare module "node:sqlite" {
  type Value = string | number | bigint | Uint8Array | null;
  type Row = Record<string, Value>;
  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): {
      get(...params: Value[]): Row | undefined;
      all(...params: Value[]): Row[];
      run(...params: Value[]): { changes: number | bigint; lastInsertRowid: number | bigint };
    };
    close(): void;
  }
}
