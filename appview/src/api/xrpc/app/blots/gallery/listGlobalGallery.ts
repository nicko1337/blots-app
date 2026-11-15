import { atUri } from "@atproto/lex-schema";
import { listGlobalGallery as schema } from "../../../../../lexicons/app/blots/gallery";
import { $type as postType } from "../../../../../lexicons/app/blots/work/post";
import { XrpcQueryContext } from "../../../../types/xrpcQuery";

export async function listGlobalGallery(ctx: XrpcQueryContext<typeof schema>): Promise<schema.GalleryView> {
  // Placeholder implementation
  const posts = await ctx.db
    .selectFrom("postTable")
    .innerJoin("timeTable", join => join
      .onRef("postTable.did", "=", "timeTable.did")
      .onRef("postTable.rkey", "=", "timeTable.rkey")
      .onRef("postTable.cid", "=", "timeTable.cid")
      .on("timeTable.collection", "=", postType)
      .on("timeTable.isCurrent", "=", true))
    .orderBy("timeTable.seenAt", "desc")
    .select([ "postTable.did", "postTable.rkey", "postTable.cid", "postTable.record" ])
    .limit(ctx.params.limit)
    .execute();

  console.log(await ctx.db
    .selectFrom("timeTable")
    .where("collection", "=", postType)
    .orderBy("seenAt", "desc")
    .select([ "did", "collection", "rkey", "cid", "seenAt" ])
    .execute()
  );

  return {
    gallery: posts.map(p => ({
      author: {
        id: p.did,
      },
      content: {
        at: {
          uri: atUri(p.did, postType, p.rkey),
          cid: p.cid,
        },
        record: p.record,
      }
    }))
  };
};
