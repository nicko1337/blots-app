import { profile } from "../../../lexicons/app/blots/actor";

export interface ProfileTable {
  uri: string;
  cid: string;
  record: profile.Main;
  actorDid: string;
  indexedAt: Date;
};
