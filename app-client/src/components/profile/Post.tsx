import type Canvas from "~/core/data/immutable/viz/Art";
import ArtParser from "~/core/data/parse/viz/art";
import type { PostView } from "~/lexicons/app/blots/gallery/listGlobalGallery.defs";
import type { post } from "~/lexicons/app/blots/work";
import ArtworkCanvas from "../shared/art/ArtworkCanvas";

type PostProps = {
  view?: PostView;
};

export default function Post({ view }: PostProps) {
  let canvas: Canvas|undefined;

  if(view) {
    const record = view.content.record as post.Main;
    const parser = new ArtParser();
    canvas = parser.deserialize(record.art);
  }

  return (
    <div className="flex flex-row w-full">
      <div className="inline-block w-full aspect-square">
        {view && <ArtworkCanvas art={canvas}></ArtworkCanvas>}
      </div>
    </div>
  );
};
