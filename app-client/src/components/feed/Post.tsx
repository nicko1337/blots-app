import { Link } from "react-router";
import type Canvas from "~/core/data/immutable/viz/Art";
import ArtParser from "~/core/data/parse/viz/art";
import type { PostView } from "~/lexicons/app/blots/gallery/listGlobalGallery.defs";
import type { post } from "~/lexicons/app/blots/work";
import ArtworkCanvas from "../shared/art/ArtworkCanvas";
import AvatarButton from "./buttons/AvatarButton";
import ReimagineButton from "./buttons/ReimagineButton";
import ThirdButton from "./buttons/ThirdButton";

type PostProps = {
  view?: PostView;
};

export default function Post({ view }: PostProps) {
  let canvas: Canvas|undefined;
  let appUri: string|undefined;

  if(view) {
    const record = view.content.record as post.Main;
    const parser = new ArtParser();
    canvas = parser.deserialize(record.art);
    appUri = `/profile/${view.author.handle ?? view.author.id}/post/${view.content.at.uri.substring(view.content.at.uri.lastIndexOf("/") + 1)}`;
  }

  return (
    <div className="flex flex-row gap-4">
      <div className="inline-block w-full aspect-square bordered-content round-content overflow-hidden">
        {view && (
          // <Link to={appUri!} className="block">
            <ArtworkCanvas art={canvas}></ArtworkCanvas>
          // </Link>
        )}
      </div>
      <div className="flex flex-col gap-4" style={{ width: "18%" }}>
        <AvatarButton view={view?.author}></AvatarButton>
        <ReimagineButton></ReimagineButton>
        <ThirdButton></ThirdButton>
      </div>
    </div>
  );
};
