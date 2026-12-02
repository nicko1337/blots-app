import type { PostTable } from "./records/PostTable";
import type { ProfileTable } from "./records/ProfileTable";
import type { TimeTable } from "./state/TimeTable";

export interface Database {
  profileTable: ProfileTable;
  postTable: PostTable;
  timeTable: TimeTable;
};
