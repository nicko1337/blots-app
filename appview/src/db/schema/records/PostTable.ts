import type { Did } from "../../../api/types/did";
import { post } from "../../../lexicons/app/blots/work";

// Primary key: did, rkey
export interface PostTable {
  did: Did;
  rkey: string;
  cid: string;
  record: post.Main;

  replyDid: string | null;
  replyRkey: string | null;
  replyCid: string | null;
  createdAt: Date;
};
