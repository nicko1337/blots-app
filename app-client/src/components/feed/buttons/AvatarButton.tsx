import { useEffect, useMemo, useState } from "react";
import ArtworkCanvas from "~/components/shared/art/ArtworkCanvas";
import Art from "~/core/data/immutable/viz/Art";
import ArtParser from "~/core/data/parse/viz/art";
import type { PostViewAuthor } from "~/lexicons/app/blots/gallery/listGlobalGallery.defs";
import Button from "./Button";

type AvatarButtonProps = {
  view?: PostViewAuthor,
};

export default function AvatarButton({ view }: AvatarButtonProps) {
  const artParser = useMemo(() => new ArtParser(), [ ]);
  const [ art, setArt ] = useState<Art|null>(null);

  useEffect(() => {
    let art: Art|null = null;

    if(view?.head) {
      try {
        art = artParser.deserialize(view.head);
      } catch(err) {
        console.error(err);
      }
    }

    setArt(art);
  }, [ view ]);

  return (
    <Button className="rounded-full overflow-hidden">
      {art ? <ArtworkCanvas art={art}></ArtworkCanvas> : "👤"}
    </Button>
  );
};
