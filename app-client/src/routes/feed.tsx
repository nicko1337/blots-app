import Post from "~/components/feed/Post";
import styles from "./feed.module.css";
import { useEffect, useState } from "react";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";

export default function Feed() {
  const [ galleryView, setGalleryView ] = useState<listGlobalGallery.GalleryView|null>(null);

  useEffect(() => {
    // TODO use some kind of atproto Agent (for type validation and service proxying)
    fetch(`http://localhost:3000/xrpc/${listGlobalGallery.$nsid}`)
      .then(res => res.json())
      .then(res => {
        listGlobalGallery.galleryView.check(res);
        setGalleryView(res);
      })
      .catch(console.error);
  }, [ ]);

  return (
    <main className={styles.scrollable}>
      {/* Actual posts */}
      { galleryView && galleryView.gallery.map(v => <Post view={v}></Post>) }
      {/* Test posts */}
      <Post></Post>
      <Post></Post>
      <Post></Post>
    </main>
  );
};
