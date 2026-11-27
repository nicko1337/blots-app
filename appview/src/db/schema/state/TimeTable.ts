import { type Did } from "../../../api/types/did";

// Primary key: did, collection, rkey, cid
export interface TimeTable {
  did: Did;
  collection: string;
  rkey: string;
  cid: string;

  /*
   * This flag is mainly valuable for when we want
   * to sort by date but the timestamp may have been
   * reported by an external source (e.g. a labeler)
   * before the record has been ingested here.
   * 
   * A record should only have this flag set to true
   * when it's the latest version seen by the writer
   * to the database.
   */
  // TODO what to do if historical records are kept
  // but a new create/update reuses an old CID?
  isCurrent: boolean;
  seenAt: Date; // May be provided by an external source
  indexedAt: Date | null; // The time of the database writer
};
