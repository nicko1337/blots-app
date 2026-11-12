import { join } from "node:path";
import express from "express";
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { Tap, LexIndexer, RecordEvent } from "@atproto/tap";
import { createServer } from "@atproto/xrpc-server";
import * as xrpc from "./api/xrpc";
import { type Database } from "./db/schema/Database";
import { readLexiconDocsInRootDir } from "./lexDocUtils";
import { getMigrator } from "./db/migrate";
import * as lex from "./lexicons";
import XrpcApi from "./api/XrpcApi";

// Init env
const PORT = parseInt(process.env.APPVIEW_PORT ?? "3000", 10);
const TAP_URL = process.env.APPVIEW_TAP_URL ?? "http://localhost:2480";

// Init XRPC server
const lexDocs = await readLexiconDocsInRootDir(join(import.meta.dirname, "..", "lexicons"));
const xrpcApi = new XrpcApi(createServer(lexDocs));
xrpcApi.addQuery(lex.app.blots.gallery.listGlobalGallery, xrpc.app.blots.gallery.listGlobalGallery);

// Init db
const dialect = new PostgresDialect({
  pool: new Pool({
    database: "appview",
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

// Init Tap
const tap = new Tap(TAP_URL); // No options
const indexer = new LexIndexer();
const channel = tap.channel(indexer);
// indexer.identity(async evt => void console.log("Identity:", evt));
indexer.put(lex.app.blots.actor.profile, onRecordPut);
indexer.delete(lex.app.blots.actor.profile, onRecordDeleted);
// indexer.other(async evt => (evt.action === "delete") ? onRecordDeleted(evt) : onRecordPut(evt));
indexer.error(err => void console.error(err));
channel.start().catch(console.error); // Resolves on termination

// Init Express server
const expressApp = express();
expressApp.use(xrpcApi.server.router);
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
      cid,
      indexedAt,
    }))
  });
});
expressApp.listen(PORT);

// Ready!
console.log(`Listening on port ${PORT}`);

// Funcs (temp.)
async function onRecordPut(evt: RecordEvent): Promise<void> {
  const uri = getAtRecordUriFromRecordEvent(evt);
  const values = {
    uri,
    cid: evt.cid!,
    indexedAt: new Date(),
  };

  await db.insertInto("testTable")
    .values(values)
    .onConflict(oc => oc.column("uri").doUpdateSet(values))
    .execute();
}

async function onRecordDeleted(evt: RecordEvent): Promise<void> {
  const uri = getAtRecordUriFromRecordEvent(evt);
  await db.deleteFrom("testTable")
    .where("uri", "=", uri)
    .execute();
}

function getAtRecordUri(did: string, coll: string, rkey: string): string {
  return `at://${did}/${coll}/${rkey}`;
}

function getAtRecordUriFromRecordEvent(evt: RecordEvent): string {
  return getAtRecordUri(evt.did, evt.collection, evt.rkey);
}
