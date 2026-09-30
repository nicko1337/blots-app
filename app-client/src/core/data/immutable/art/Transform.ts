import type Point from "./Point";

export default interface Transform {
  transformGlobalPointToLocal(pt: Point): Point;

  transformLocalPointToGlobal(pt: Point): Point;

  transformGlobalLengthToLocal(length: number): number;

  transformLocalLengthToGlobal(length: number): number;
};
