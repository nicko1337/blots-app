import type { Did } from "../api/types/did";
import { profile } from "../lexicons/app/blots/actor";
import { post } from "../lexicons/app/blots/work";

export interface Ingester {
  putPost(did: Did, rkey: string, cid: string, record: post.Main, indexedAt: Date): Promise<any>;
  deletePost(did: Did, rkey: string): Promise<any>;

  putProfile(did: Did, rkey: string, cid: string, record: profile.Main, indexedAt: Date): Promise<any>;
  deleteProfile(did: Did, rkey: string): Promise<any>;
};
