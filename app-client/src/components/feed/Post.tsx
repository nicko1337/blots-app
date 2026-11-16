import type { PostView } from "~/lexicons/app/blots/gallery/listGlobalGallery.defs";
import AvatarButton from "./buttons/AvatarButton";
import ReactionsButton from "./buttons/ReactionsButton";
import ThirdButton from "./buttons/ThirdButton";
import styles from "./Post.module.css";
import PostArtwork from "./PostArtwork";
import type Canvas from "~/core/data/immutable/art/Canvas";
import type { post } from "~/lexicons/app/blots/work";
import ArtParser from "~/core/data/parse/viz/ArtParser";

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
        {view && <PostArtwork canvas={canvas}></PostArtwork>}
      </div>
      <div className={styles.menu}>
        <AvatarButton></AvatarButton>
        <ReactionsButton></ReactionsButton>
        <ThirdButton style={{ marginTop: "auto", backgroundColor: "gray" }}></ThirdButton>
      </div>
    </div>
  );
};
