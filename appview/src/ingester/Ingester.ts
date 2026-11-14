import { profile } from "../lexicons/app/blots/actor";
import { post } from "../lexicons/app/blots/work";

export interface Ingester {
  putPost(did: string, rkey: string, uri: string, cid: string, record: post.Main): Promise<any>;
  deletePost(uri: string): Promise<any>;

  putProfile(did: string, rkey: string, uri: string, cid: string, record: profile.Main): Promise<any>;
  deleteProfile(uri: string): Promise<any>;
};
