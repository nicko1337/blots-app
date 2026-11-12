import { getGallery as schema } from "../../../../../lexicons/app/blots/work";
import { XrpcQueryContext } from "../../../../types/xrpcQuery";

export function getGallery(ctx: XrpcQueryContext<typeof schema>): schema.FeedView {
  return {
    gallery: [ ]
  };
};
