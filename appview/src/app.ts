import { join } from "node:path";
import express from "express";
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { cidForLex, RecordSchema } from "@atproto/lex";
import { type Infer, isDidString } from "@atproto/lex-schema";
import { Tap, LexIndexer } from "@atproto/tap";
import { createServer } from "@atproto/xrpc-server";
import type { Did } from "./api/types/did";
import * as xrpc from "./api/xrpc";
import XrpcApi from "./api/XrpcApi";
import type { Database } from "./db/schema/Database";
import { getMigrator } from "./db/migrate";
import { DirectIngester } from "./ingester/DirectIngester";
import { readLexiconDocsInRootDir } from "./lexDocUtils";
import * as lex from "./lexicons/index";

// Init env
const DEPLOYMENT = process.env.NODE_ENV;
const IS_DEV = DEPLOYMENT === "development";
const POSTGRES_DB = process.env.POSTGRES_DB ?? "appview";
const POSTGRES_USER = process.env.POSTGRES_USER ?? "postgres";
const POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD;
const CORS_ALLOW_ORIGIN = process.env.CORS_ALLOW_ORIGIN ?? "*";
const PORT = parseInt(process.env.APPVIEW_PORT ?? "3000", 10);
const TAP_URL = process.env.APPVIEW_TAP_URL ?? `http://${IS_DEV ? "localhost" : "tap"}:2480`;

// Init db
const dialect = new PostgresDialect({
  pool: new Pool({
    database: POSTGRES_DB,
    host: IS_DEV ? "localhost" : "postgres",
    user: POSTGRES_USER,
    password: POSTGRES_PASSWORD,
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
    .selectFrom("timeTable")
    .where("collection", "=", lex.app.blots.work.post.$type)
    .orderBy("seenAt", "desc")
    .select("seenAt")
    .limit(1)
    .executeTakeFirst();

  if(latest) {
    console.log(`Last post seen at: ${latest.seenAt}`);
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

// Init XRPC server
const lexDocs = await readLexiconDocsInRootDir(join(import.meta.dirname, "..", "lexicons"));
const xrpcApi = new XrpcApi(createServer(lexDocs), db);
xrpcApi.addQuery(lex.app.blots.actor.getActor, xrpc.app.blots.actor.getActor);
xrpcApi.addQuery(lex.app.blots.gallery.listGlobalGallery, xrpc.app.blots.gallery.listGlobalGallery);

// Init Express server
const expressApp = express();
expressApp.use((req, resp, next) => {
  resp.setHeader("Access-Control-Allow-Origin", CORS_ALLOW_ORIGIN);
  next();
});

if(IS_DEV) {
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
    err: Error, req: express.Request, resp: express.Response, next: express.NextFunction
  ) => {
    resp.send(String(err)).end();
  });

  expressApp.use("/dev/record", devRecordRouter);
  expressApp.use((req, resp, next) => {
    if(req.method === "OPTIONS") {
      resp.setHeader("Access-Control-Allow-Headers", "Blots-Did"); // For unsafe authentication
    }

    next();
  });
}

expressApp.use(xrpcApi.server.router);
expressApp.listen(PORT);

// Ready!
console.log(`Listening on port ${PORT}`);

// Funcs (temp.)
function registerLexRecordPutIngester<Record extends RecordSchema>(
  indexer: LexIndexer, schema: { main: Record },
  func: (did: Did, rkey: string, cid: string, record: Infer<Record>, indexedAt: Date) => Promise<any>,
): void {
  indexer.put(schema, evt => func(
    evt.did,
    evt.rkey,
    evt.cid,
    evt.record,
    new Date(),
  ));
}

function registerLexRecordDeleteIngester<Record extends RecordSchema>(
  indexer: LexIndexer, schema: { main: Record },
  func: (did: Did, rkey: string) => Promise<any>,
): void {
  indexer.delete(schema, evt => func(evt.did, evt.rkey));
}

function registerExpressRecordIngesters<Record extends RecordSchema>(
  express: express.Router, schema: { main: Record },
  putFunc: ((did: Did, rkey: string, cid: string, record: Infer<Record>, indexedAt: Date) => Promise<any>) | undefined,
  deleteFunc: ((did: Did, rkey: string) => Promise<any>) | undefined
): void {
  if(putFunc) {
    express.put(`/:did/${schema.main.$type}/:rkey`, async (req, resp) => {
      if(typeof req.body !== "object" || !req.body) {
        throw new Error("Bad request body!");
      }

      const { did, rkey } = req.params;
      const record = req.body;

      if(!isDidString(did)) {
        throw new Error("Bad DID!");
      }

      schema.main.assert(record);
      schema.main.keySchema.assert(rkey);

      const cid = (await cidForLex(record)).toString();

      await putFunc(did, rkey, cid, record, new Date());
      resp.send("ok").end();
    });
  }

  if(deleteFunc) {
    express.delete(`/:did/${schema.main.$type}/:rkey`, async (req, resp) => {
      const { did, rkey } = req.params;

      if(!isDidString(did)) {
        throw new Error("Bad DID!");
      }

      schema.main.keySchema.assert(rkey);

      await deleteFunc(did, rkey);
      resp.send("ok").end();
    });
  }
}
