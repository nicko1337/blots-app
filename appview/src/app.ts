import { join } from "node:path";
import express from "express";
import { createServer } from "@atproto/xrpc-server";
import getGallery from "./api/app/blots/work/getGallery";
import { readLexiconDocsInRootDir } from "./lexDocUtils";

const PORT = parseInt(process.env.APPVIEW_PORT ?? "3000", 10);

const lexDocs = await readLexiconDocsInRootDir(join(import.meta.dirname, "..", "lexicons"));
const server = createServer(lexDocs);
server.method("app.blots.work.getGallery", getGallery);

const expressApp = express();
expressApp.use(server.router);
expressApp.listen(PORT);

console.log(`Listening on port ${PORT}`);
