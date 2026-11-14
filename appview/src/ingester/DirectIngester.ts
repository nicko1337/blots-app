import { Kysely } from "kysely";
import { profile } from "../lexicons/app/blots/actor";
import { post } from "../lexicons/app/blots/work";
import { Ingester } from "./Ingester";
import { Database } from "../db/schema/Database";

// TODO resolve update conflicts based on commit time?
// TODO check CID before delete?
export class DirectIngester implements Ingester {
  constructor(
    private readonly db: Kysely<Database>,
  ) {
    // Empty
  }

  async putPost(did: string, rkey: string, uri: string, cid: string, record: post.Main): Promise<any> {
    const values = {
      uri,
      cid,
      record,
      authorDid: did,
      replyUri: record.reply?.uri,
      replyCid: record.reply?.cid,
      createdAt: new Date(record.createdAt),
      indexedAt: new Date(),
    };

    return this.db
      .insertInto("postTable")
      .values(values)
      .onConflict(oc => oc.column("uri").doUpdateSet(values))
      .execute();
  }

  async deletePost(uri: string): Promise<any> {
    return this.db
      .deleteFrom("postTable")
      .where("uri", "=", uri)
      .execute();
  }

  async putProfile(did: string, rkey: string, uri: string, cid: string, record: profile.Main): Promise<any> {
    // TODO what to do on new creation of profile? Delete old content?
    const values = {
      uri,
      cid,
      record,
      actorDid: "did:web:example.com",
      indexedAt: new Date(),
    };

    return this.db
      .insertInto("profileTable")
      .values(values)
      .onConflict(oc => oc.column("uri").doUpdateSet(values))
      .execute();
  }

  async deleteProfile(uri: string): Promise<any> {
    // TODO hide all content by user?
    return this.db
      .deleteFrom("profileTable")
      .where("uri", "=", uri)
      .execute();
  }
};
