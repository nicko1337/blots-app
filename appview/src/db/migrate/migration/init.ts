import { Kysely } from "kysely";
import { Database } from "../../schema/Database";

export async function up(db: Kysely<Database>): Promise<void> {
  await db.schema
    .createTable("testTable")
    .addColumn("uri", "varchar", c => c.primaryKey())
    .addColumn("cid", "varchar", c => c.notNull())
    .addColumn("indexedAt", "timestamptz", c => c.notNull())
    .execute();
};

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .dropTable("testTable")
    .execute();
};
