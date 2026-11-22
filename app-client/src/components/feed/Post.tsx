import { Link } from "react-router";
import type Canvas from "~/core/data/immutable/viz/art";
import ArtParser from "~/core/data/parse/viz/art";
import type { PostView } from "~/lexicons/app/blots/gallery/listGlobalGallery.defs";
import type { post } from "~/lexicons/app/blots/work";
import ArtworkCanvas from "../shared/art/ArtworkCanvas";
import AvatarButton from "./buttons/AvatarButton";
import ReimagineButton from "./buttons/ReimagineButton";
import ThirdButton from "./buttons/ThirdButton";
import styles from "./Post.module.css";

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
    <div className={`${styles.post} ${!view ? styles.debug : ""}`}>
      <div className={styles.artwork}>
        {view && (
          <Link to={`/profile/${view.author.handle ?? view.author.id}/post/${view.content.at.uri.substring(view.content.at.uri.lastIndexOf("/"))}`} style={{ display: "block" }}>
            <ArtworkCanvas canvas={canvas}></ArtworkCanvas>
          </Link>
        )}
      </div>
      <div className={styles.menu}>
        <AvatarButton></AvatarButton>
        <ReimagineButton></ReimagineButton>
        <ThirdButton style={{ marginTop: "auto", backgroundColor: "gray" }}></ThirdButton>
      </div>
    </div>
  );
};
