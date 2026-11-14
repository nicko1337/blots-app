import { PostTable } from "./records/PostTable";
import { ProfileTable } from "./records/ProfileTable";
import { TimeTable } from "./state/TimeTable";

export interface Database {
  profileTable: ProfileTable;
  postTable: PostTable;
  timeTable: TimeTable;
};
