import express from "express";
import { createServer } from "@atproto/xrpc-server";

const PORT = parseInt(process.env.APPVIEW_PORT ?? "3000", 10);

const server = createServer([ ]);

const expressApp = express();
expressApp.use(server.router);
expressApp.listen(PORT);

console.log(`Listening on port ${PORT}`);
