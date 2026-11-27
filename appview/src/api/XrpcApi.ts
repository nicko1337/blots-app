import { Server } from "@atproto/xrpc-server";
import { type XrpcQuery, type XrpcQueryContext, type XrpcQueryHandler } from "./types/xrpcQuery";
import { type LexiconDoc } from "@atproto/lexicon";
import { Kysely } from "kysely";
import { type Database } from "../db/schema/Database";

export default class XrpcApi {
  constructor(
    readonly server: Server,
    readonly db: Kysely<Database>, // TODO replace this with a higher-level interface
  ) {
    // Empty
  }

  addLexicons(docs: LexiconDoc[]): void {
    this.server.addLexicons(docs);
  }

  addQuery<Q extends XrpcQuery>(schema: Q, handler: XrpcQueryHandler<Q>): void {
    this.server.addMethod(schema.$nsid, async (raw: XrpcQueryContext<Q>['raw']) => {
      const params = schema.$params.parse(raw.params);
      const ctx: XrpcQueryContext<Q> = {
        params,
        raw,
        db: this.db,
      };
      const output = await handler(ctx).catch(console.error);

      // Check for errors for debugging purposes
      // This is redundant, but xrpc-server doesn't log the errors itself
      try {
        this.server.lex.assertValidXrpcOutput(schema.$nsid, output);
      } catch(err) {
        console.error(err);
        throw err;
      }

      return {
        encoding: schema.$output.encoding!,
        body: output
      };
    });
  }
};
