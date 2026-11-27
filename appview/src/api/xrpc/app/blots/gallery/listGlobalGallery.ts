import { atUri } from "@atproto/lex-schema";
import { listGlobalGallery as schema } from "../../../../../lexicons/app/blots/gallery";
import { $type as postType } from "../../../../../lexicons/app/blots/work/post";
import { deserializeTimestampedRecordCursor, serializeTimestampedRecordCursor } from "../../../../cursor";
import { type XrpcQueryContext, XrpcRequestError } from "../../../../types/xrpcQuery";

export async function listGlobalGallery(ctx: XrpcQueryContext<typeof schema>): Promise<schema.GalleryView> {
  const { cursor } = ctx.params;

  let query = ctx.db
    .selectFrom("postTable")
    .innerJoin("timeTable", join => join
      .onRef("postTable.did", "=", "timeTable.did")
      .onRef("postTable.rkey", "=", "timeTable.rkey")
      .onRef("postTable.cid", "=", "timeTable.cid")
      .on("timeTable.collection", "=", postType)
      .on("timeTable.isCurrent", "=", true))
    .orderBy("timeTable.seenAt", "desc")
    .orderBy("timeTable.rkey", "desc") // For pagination
    .select([ "timeTable.seenAt", "postTable.did", "postTable.rkey", "postTable.cid", "postTable.record" ])
    .limit(ctx.params.limit);

  if(typeof cursor === "string") {
    let parsedCursor = deserializeTimestampedRecordCursor(cursor);

    if(!parsedCursor) {
      throw new XrpcRequestError("Invalid cursor");
    }

    const [ seenAt, rkey ] = parsedCursor;
    query = query
      .where(eb => eb(
        eb.refTuple("timeTable.seenAt", "timeTable.rkey"),
        "<",
        eb.tuple(seenAt, rkey)
      ));
  }

  const posts = await query.execute();
  let nextCursor: string|undefined = undefined;

  if(posts.length > 0) {
    const { seenAt, rkey } = posts[posts.length - 1];
    nextCursor = serializeTimestampedRecordCursor(seenAt, rkey);
  }

  return {
    cursor: nextCursor,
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
    })),
  };
};
