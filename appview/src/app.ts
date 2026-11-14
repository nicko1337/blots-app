import { join } from "node:path";
import express from "express";
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { cidForLex, RecordSchema } from "@atproto/lex";
import { Infer } from "@atproto/lex-schema";
import { Tap, LexIndexer, RecordEvent } from "@atproto/tap";
import { createServer } from "@atproto/xrpc-server";
import * as xrpc from "./api/xrpc";
import { type Database } from "./db/schema/Database";
import { readLexiconDocsInRootDir } from "./lexDocUtils";
import { getMigrator } from "./db/migrate";
import * as lex from "./lexicons";
import XrpcApi from "./api/XrpcApi";
import { DirectIngester } from "./ingester/DirectIngester";

// Init env
const DEPLOYMENT = process.env.DEPLOYMENT;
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
    .selectFrom("profileTable")
    .selectAll()
    .orderBy("indexedAt", "desc")
    .limit(1)
    .executeTakeFirst();
  
  if(latest) {
    console.log(`Last profile indexed: ${latest.indexedAt}`);
  } else {
    console.log("Starting fresh!");
  }
} catch(err) {
  throw err;
}

// Create ingester
const ingester = new DirectIngester(db);

// Init Tap
const tap = new Tap(TAP_URL); // No options
const indexer = new LexIndexer();
const channel = tap.channel(indexer);
// indexer.identity(async evt => void console.log("Identity:", evt));

registerLexRecordPutIngester(indexer, lex.app.blots.actor.profile, ingester.putProfile.bind(ingester));
registerLexRecordDeleteIngester(indexer, lex.app.blots.actor.profile, ingester.deleteProfile.bind(ingester));

registerLexRecordPutIngester(indexer, lex.app.blots.work.post, ingester.putPost.bind(ingester));
registerLexRecordDeleteIngester(indexer, lex.app.blots.work.post, ingester.deletePost.bind(ingester));

// indexer.other(async evt => (evt.action === "delete") ? onRecordDeleted(evt) : onRecordPut(evt));
indexer.error(err => void console.error(err));
channel.start().catch(console.error); // Resolves on termination

// Init Express server
const expressApp = express();

if(DEPLOYMENT === "dev") {
  expressApp.get("/", (req, resp) => {
    resp.setHeader("Content-Security-Policy", "connect-src 'self'");
    resp.end();
  });

  const devRecordRouter = express.Router();
  devRecordRouter.use(express.json());

  registerExpressRecordIngesters(
    devRecordRouter,
    lex.app.blots.actor.profile,
    ingester.putProfile.bind(ingester),
    ingester.deleteProfile.bind(ingester),
  );

  registerExpressRecordIngesters(
    devRecordRouter,
    lex.app.blots.work.post,
    ingester.putPost.bind(ingester),
    ingester.deletePost.bind(ingester),
  );

  devRecordRouter.use((
    err: Error,
    req: express.Request,
    resp: express.Response,
    next: express.NextFunction
  ) => {
    resp.send(String(err)).end();
  });

  expressApp.use("/dev/record", devRecordRouter);
}

// expressApp.use(xrpcApi.server.router);
expressApp.listen(PORT);

// Ready!
console.log(`Listening on port ${PORT}`);

// Funcs (temp.)
function registerLexRecordPutIngester<Record extends RecordSchema>(
  indexer: LexIndexer,
  schema: { main: Record },
  func: (did: string, rkey: string, uri: string, cid: string, record: Infer<Record>) => Promise<any>,
): void {
  indexer.put(schema, evt => func(
    evt.did,
    evt.rkey,
    getAtRecordUriFromRecordEvent(evt),
    evt.cid,
    evt.record,
  ));
}

function registerLexRecordDeleteIngester<Record extends RecordSchema>(
  indexer: LexIndexer,
  schema: { main: Record },
  func: (uri: string) => Promise<any>,
): void {
  indexer.delete(schema, evt => func(
    getAtRecordUriFromRecordEvent(evt),
  ));
}

function registerExpressRecordIngesters<Record extends RecordSchema>(
  express: express.Router,
  schema: { main: Record },
  putFunc: ((did: string, rkey: string, uri: string, cid: string, record: Infer<Record>) => Promise<any>) | undefined,
  deleteFunc: ((uri: string) => Promise<any>) | undefined
): void {
  if(putFunc) {
    express.put(`/:did/${schema.main.$type}/:rkey`, async (req, resp) => {
      if(typeof req.body !== "object" || !req.body) {
        throw new Error("Bad request body!");
      }

      const { did, rkey } = req.params;
      const record = req.body;

      if(typeof did !== "string" || !did.startsWith("did:")) {
        throw new Error("Bad DID!");
      }

      schema.main.assert(record);
      schema.main.keySchema.assert(rkey);

      const cid = (await cidForLex(record)).toString();

      await putFunc(did, rkey, getAtRecordUri(did, schema.main.$type, rkey), cid, record);
      resp.send("ok").end();
    });
  }

  if(deleteFunc) {
    express.delete(`/:did/${schema.main.$type}/:rkey`, async (req, resp) => {
      if(typeof req.body !== "object" || !req.body) {
        throw new Error("Bad request body!");
      }

      const { did, rkey } = req.params;

      if(typeof did !== "string" || !did.startsWith("did:")) {
        throw new Error("Bad DID!");
      }

      schema.main.keySchema.assert(rkey);

      await deleteFunc(getAtRecordUri(did, schema.main.$type, rkey));
      resp.send("ok").end();
    });
  }
}

function getAtRecordUri(did: string, coll: string, rkey: string): string {
  return `at://${did}/${coll}/${rkey}`;
}

function getAtRecordUriFromRecordEvent(evt: RecordEvent): string {
  return getAtRecordUri(evt.did, evt.collection, evt.rkey);
}
