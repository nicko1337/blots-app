import { post } from "../../../lexicons/app/blots/work";

// Primary key: did, rkey
export interface PostTable {
  did: string;
  rkey: string;
  cid: string;
  record: post.Main;

  replyDid: string | null;
  replyRkey: string | null;
  replyCid: string | null;
  createdAt: Date;
};
