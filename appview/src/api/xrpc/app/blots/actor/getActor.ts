import { getActor as schema } from "../../../../../lexicons/app/blots/actor";
import { defs } from "../../../../../lexicons/app/blots/actor";
import type { Did } from "../../../../types/did";
import { type XrpcQueryContext, XrpcRequestError } from "../../../../types/xrpcQuery";

export async function getActor(ctx: XrpcQueryContext<typeof schema>): Promise<defs.ActorView> {
  const { actor } = ctx.params;

  // TODO support handles
  if(!actor.startsWith("did:")) {
    throw new XrpcRequestError("Invalid actor");
  }

  // Hydrate profiles
  const profile = await ctx.db
    .selectFrom("profileTable")
    .where("did", "=", actor as Did)
    .select([ "did", "record" ])
    .executeTakeFirst();

  if(!profile) {
    throw new XrpcRequestError("Actor not found", "ActorNotFound");
  }

  // Respond
  return {
    id: actor as Did,
    head: profile?.record.head,
  };
};
