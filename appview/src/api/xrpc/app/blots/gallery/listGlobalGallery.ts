import { listGlobalGallery as schema } from "../../../../../lexicons/app/blots/gallery";
import { XrpcQueryContext } from "../../../../types/xrpcQuery";

export function listGlobalGallery(ctx: XrpcQueryContext<typeof schema>): schema.GalleryView {
  return {
    gallery: [ ]
  };
};
