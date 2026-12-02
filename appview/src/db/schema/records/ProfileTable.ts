import type { Did } from "../../../api/types/did";
import { profile } from "../../../lexicons/app/blots/actor";

// Primary key: did, rkey
export interface ProfileTable {
  did: Did;
  rkey: string;
  cid: string;
  record: profile.Main;
};
