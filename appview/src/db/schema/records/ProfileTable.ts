import { profile } from "../../../lexicons/app/blots/actor";

// Primary key: did, rkey
export interface ProfileTable {
  did: string;
  rkey: string;
  cid: string;
  record: profile.Main;
};
