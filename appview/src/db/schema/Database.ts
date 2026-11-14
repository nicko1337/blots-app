import { PostTable } from "./records/PostTable";
import { ProfileTable } from "./records/ProfileTable";

export interface Database {
  profileTable: ProfileTable;
  postTable: PostTable;
};
