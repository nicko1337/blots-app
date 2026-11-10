import * as fs from "node:fs/promises";
import * as path from "node:path";
import { Kysely } from "kysely";
import { FileMigrationProvider, Migrator } from "kysely/migration";
import { pathToFileURL } from "node:url";

export function getMigrator(db: Kysely<any>): Migrator {
  return new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      migrationFolder: path.join(import.meta.dirname, "migration"),
      path: {
        ...path,
        ...{
          // Override `join` or else we error on Windows
          join: (...segments: string[]) => pathToFileURL(path.join(...segments)).href,
        },
      },
    }),
  });
};
