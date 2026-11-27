import { Kysely } from "kysely";
import { type Database } from "../../schema/Database";

export async function up(db: Kysely<Database>): Promise<void> {
  await db.schema
    .createTable("profileTable")
    .addColumn("did", "varchar")
    .addColumn("rkey", "varchar(13)")
    .addPrimaryKeyConstraint("profileAddress", [ "did", "rkey" ])
    .addColumn("cid", "varchar", c => c.notNull())
    .addColumn("record", "jsonb", c => c.notNull())
    .execute();

  await db.schema
    .createIndex("profileTable_address")
    .on("profileTable")
    .columns([ "did", "rkey", "cid" ])
    .execute();

  await db.schema
    .createTable("postTable")
    .addColumn("did", "varchar")
    .addColumn("rkey", "varchar(13)")
    .addPrimaryKeyConstraint("postAddress", [ "did", "rkey" ])
    .addColumn("cid", "varchar", c => c.notNull())
    .addColumn("record", "jsonb", c => c.notNull())
    .addColumn("replyDid", "varchar")
    .addColumn("replyRkey", "varchar(13)")
    .addColumn("replyCid", "varchar")
    .addColumn("createdAt", "timestamptz", c => c.notNull())
    .execute();

  await db.schema
    .createIndex("postTable_address")
    .on("postTable")
    .columns([ "did", "rkey", "cid" ])
    .execute();

  await db.schema
    .createIndex("postTable_replyAddress")
    .on("postTable")
    .columns([ "replyDid", "replyRkey", "replyCid" ])
    .execute();

  await db.schema
    .createTable("timeTable")
    .addColumn("did", "varchar")
    .addColumn("collection", "varchar")
    .addColumn("rkey", "varchar")
    .addColumn("cid", "varchar")
    .addPrimaryKeyConstraint("timeAddress", [ "did", "collection", "rkey", "cid" ])
    .addColumn("isCurrent", "boolean", c => c.notNull())
    .addColumn("seenAt", "timestamptz", c => c.notNull())
    .addColumn("indexedAt", "timestamptz")
    .execute();

  await db.schema
    .createIndex("timeTable_currentByTime")
    .on("timeTable")
    .columns([ "isCurrent", "collection", "seenAt" ])
    .execute();
};

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .dropTable("profileTable")
    .execute();

  await db.schema
    .dropTable("postTable")
    .execute();

  await db.schema
    .dropTable("timeTable")
    .execute();
};
