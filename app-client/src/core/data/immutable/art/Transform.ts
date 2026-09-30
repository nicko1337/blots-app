import type Point from "./Point";

export default interface Transform {
  transformGlobalToLocal(pt: Point): Point;

  transformLocalToGlobal(pt: Point): Point;
};
