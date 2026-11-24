import Post from "~/components/feed/Post";
import { useClientContext } from "~/contexts/client";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import styles from "./feed.module.css";
import { useEffect, useState } from "react";

export default function Feed() {
  const [ galleryView, setGalleryView ] = useState<listGlobalGallery.GalleryView|undefined>();
  const authClient = useClientContext();

  useEffect(() => {
    authClient.app?.call(listGlobalGallery, { })
      .then(res => {
        listGlobalGallery.galleryView.check(res);
        setGalleryView(res);
      })
      .catch(console.error);
  }, [ authClient.app ]);

  return (
    <main className={styles.scrollable}>
      <h1>Blots</h1>
      {/* Actual posts */}
      { galleryView && galleryView.gallery.map(v => <Post view={v} key={v.content.at.uri}></Post>) }
      {/* Test posts */}
      <Post></Post>
      <Post></Post>
      <Post></Post>
    </main>
  );
};
