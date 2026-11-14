import { post } from "../../../lexicons/app/blots/work";

export interface PostTable {
  uri: string;
  cid: string;
  record: post.Main;
  authorDid: string;
  replyUri: string | null;
  replyCid: string | null;
  createdAt: Date;
  indexedAt: Date;
};
