import { Kysely, QueryCreator } from "kysely";
import { AtUri } from "@atproto/syntax";
import { profile } from "../lexicons/app/blots/actor";
import { post } from "../lexicons/app/blots/work";
import type { Ingester } from "./Ingester";
import type { Database } from "../db/schema/Database";
import type { Did } from "../api/types/did";

// TODO resolve update conflicts based on commit time?
// TODO check CID before delete?
export class DirectIngester implements Ingester {
  constructor(
    private readonly db: Kysely<Database>,
  ) {
    // Empty
  }

  async putPost(did: Did, rkey: string, cid: string, record: post.Main, indexedAt: Date): Promise<any> {
    // TODO validate URIs so a user can't provide an invalid collection or rkey
    const replyUri = record.reply ? new AtUri(record.reply.uri) : undefined;
    const values = {
      did,
      rkey,
      cid,
      record,
      replyDid: replyUri?.did,
      replyRkey: replyUri?.rkey,
      replyCid: record.reply?.cid,
      createdAt: new Date(record.createdAt),
    };

    return this.buildTimeTableIndexedQuery(this.db, did, record.$type, rkey, cid, indexedAt)
      .insertInto("postTable")
      .values(values)
      .onConflict(oc => oc.columns([ "did", "rkey" ]).doUpdateSet(values))
      .execute();
  }

  async deletePost(did: Did, rkey: string): Promise<any> {
    return this.db
      .deleteFrom("postTable")
      .where("did", "=", did)
      .where("rkey", "=", rkey)
      .execute();
  }

  async putProfile(did: Did, rkey: string, cid: string, record: profile.Main, indexedAt: Date): Promise<any> {
    // TODO what to do on new creation of profile? Delete old content?
    const values = {
      did,
      rkey,
      cid,
      record,
    };

    return this.buildTimeTableIndexedQuery(this.db, did, record.$type, rkey, cid, indexedAt)
      .insertInto("profileTable")
      .values(values)
      .onConflict(oc => oc.columns([ "did", "rkey" ]).doUpdateSet(values))
      .execute();
  }

  async deleteProfile(did: Did, rkey: string): Promise<any> {
    // TODO hide all content by user?
    return this.db
      .deleteFrom("profileTable")
      .where("did", "=", did)
      .where("rkey", "=", rkey)
      .execute();
  }

  private buildTimeTableIndexedQuery(
    query: QueryCreator<Database>, did: Did, collection: string, rkey: string, cid: string,
    indexedAt: Date,
  ) {
    return query
      .with("unstampPrev", eb => eb
        .updateTable("timeTable")
        .set({ isCurrent: false })
        .where("did", "=", did)
        .where("collection", "=", collection)
        .where("rkey", "=", rkey)
        .where("cid", "!=", cid)
        .where("isCurrent", "=", true)
      )
      .with("stamp", eb => eb
        .insertInto("timeTable")
        .values({
          did,
          collection,
          rkey,
          cid,
          isCurrent: true,
          seenAt: indexedAt,
          indexedAt,
        })
        .onConflict(oc => oc
          .columns([ "did", "collection", "rkey", "cid" ])
          .doUpdateSet({
            isCurrent: true,
            indexedAt,
          })));
  }
};
