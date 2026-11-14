import { Kysely } from "kysely";
import { Database } from "../../schema/Database";

export async function up(db: Kysely<Database>): Promise<void> {
  await db.schema
    .createTable("profileTable")
    .addColumn("uri", "varchar", c => c.primaryKey())
    .addColumn("cid", "varchar", c => c.notNull())
    .addColumn("record", "jsonb", c => c.notNull())
    .addColumn("actorDid", "varchar", c => c.notNull())
    .addColumn("indexedAt", "timestamptz", c => c.notNull())
    .execute();

  await db.schema
    .createTable("postTable")
    .addColumn("uri", "varchar", c => c.primaryKey())
    .addColumn("cid", "varchar", c => c.notNull())
    .addColumn("record", "jsonb", c => c.notNull())
    .addColumn("authorDid", "varchar", c => c.notNull())
    .addColumn("replyUri", "varchar")
    .addColumn("replyCid", "varchar")
    .addColumn("createdAt", "timestamptz", c => c.notNull())
    .addColumn("indexedAt", "timestamptz", c => c.notNull())
    .execute();
};

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .dropTable("profileTable")
    .execute();

  await db.schema
    .dropTable("postTable")
    .execute();
};
