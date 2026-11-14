import { profile } from "../lexicons/app/blots/actor";
import { post } from "../lexicons/app/blots/work";

export interface Ingester {
  putPost(did: string, rkey: string, cid: string, record: post.Main, indexedAt: Date): Promise<any>;
  deletePost(did: string, rkey: string): Promise<any>;

  putProfile(did: string, rkey: string, cid: string, record: profile.Main, indexedAt: Date): Promise<any>;
  deleteProfile(did: string, rkey: string): Promise<any>;
};
