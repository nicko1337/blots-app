import Post from "~/components/feed/Post";
import { useAuthContext } from "~/contexts/client/authContext";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import styles from "./feed.module.css";
import { useEffect, useState } from "react";

export default function Feed() {
  const [ galleryView, setGalleryView ] = useState<listGlobalGallery.GalleryView|null>(null);
  const authClient = useAuthContext();

  useEffect(() => {
    authClient.init?.()
      .catch(console.error);
  }, [ authClient.init ]);

  useEffect(() => {
    authClient.app?.call(listGlobalGallery, { })
      .then(res => {
        listGlobalGallery.galleryView.check(res);
        setGalleryView(res);
      })
      .catch(console.error);
  }, [ authClient.session ]);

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
