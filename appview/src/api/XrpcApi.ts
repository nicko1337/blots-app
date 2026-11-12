import { Server } from "@atproto/xrpc-server";
import { XrpcQuery, XrpcQueryContext, XrpcQueryHandler } from "./types/xrpcQuery";
import { LexiconDoc } from "@atproto/lexicon";

export default class XrpcApi {
  constructor(
    public readonly server: Server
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
      };
      const output = await handler(ctx);

      if(schema.$output.schema) {
        schema.$output.schema.check(output);
      }

      return {
        encoding: schema.$output.encoding!,
        body: output
      };
    });
  }
};
