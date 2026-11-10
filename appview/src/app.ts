import { join } from "node:path";
import express from "express";
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { IdResolver } from "@atproto/identity";
import { Firehose } from "@atproto/sync";
import { createServer } from "@atproto/xrpc-server";
import getGallery from "./api/app/blots/work/getGallery";
import { type Database } from "./db/schema/Database";
import { readLexiconDocsInRootDir } from "./lexDocUtils";
import { getMigrator } from "./db/migrate";

// Init env
const PORT = parseInt(process.env.APPVIEW_PORT ?? "3000", 10);

// Init XRPC server
const lexDocs = await readLexiconDocsInRootDir(join(import.meta.dirname, "..", "lexicons"));
const server = createServer(lexDocs);
server.method("app.blots.work.getGallery", getGallery);

// Init db
const dialect = new PostgresDialect({
  pool: new Pool({
    database: "test",
    host: "localhost",
    user: "postgres",
    port: 5432,
    max: 10,
  })
});
const db = new Kysely<Database>({
  dialect,
});
const migrator = getMigrator(db);

{
  const res = await migrator.migrateToLatest();

  if(res.error) {
    throw res.error;
  }

  console.log("Migration result:", res.results);
}

// Try to connect to db
try {
  const latest = await db
    .selectFrom("testTable")
    .selectAll()
    .orderBy("indexedAt", "desc")
    .limit(1)
    .executeTakeFirst();
  
  if(latest) {
    console.log(`Last indexed: ${latest.indexedAt}`);
  } else {
    console.log("Starting fresh!");
  }
} catch(err) {
  throw err;
}

// Init firehose
const firehose = new Firehose({
  idResolver: new IdResolver(), // No options
  onError: console.error,
  async handleEvent(evt) {
    switch(evt.event) {
      case "create":
      case "update":
        const values = {
          uri: evt.uri.toString(),
          cid: Buffer.from(evt.cid.bytes),
          indexedAt: new Date(),
        };

        await db.insertInto("testTable")
          .values(values)
          .onConflict(oc => oc.column("uri").doUpdateSet(values))
          .execute();
        break;
      case "delete":
        await db.deleteFrom("testTable")
          .where("uri", "=", evt.uri.toString())
          .execute();
    }
  },
});
firehose.start();

// Init Express server
const expressApp = express();
expressApp.use(server.router);
expressApp.get("/list", async (req, resp) => {
  const items = await db
    .selectFrom("testTable")
    .selectAll()
    .orderBy("indexedAt", "desc")
    .limit(50)
    .execute();

  resp.json({
    items: items.map(({ uri, cid, indexedAt }) => ({
      uri,
      cid: cid.toString("base64"),
      indexedAt,
    }))
  });
});
expressApp.listen(PORT);

// Ready!
console.log(`Listening on port ${PORT}`);
