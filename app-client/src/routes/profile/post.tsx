import Post from "~/components/profile/Post";
import { useClientContext } from "~/contexts/client";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import styles from "../feed.module.css";

// This component is not yet used.

export default function PostPage() {
  const [ postView, setPostView ] = useState<listGlobalGallery.PostView|undefined>();
  const client = useClientContext();
  const { id, rkey } = useParams();

  useEffect(() => {
    // TODO use an actual endpoint for getting the post. This must be replaced for prod.
    client.app?.call(listGlobalGallery, { })
      .then(res => {
        const post = res.gallery.find(p => (p.author.id === id || p.author.handle === id) && p.content.at.uri.endsWith(`/${rkey}`));
        setPostView(post);
      })
      .catch(console.error);
  }, [ client.app ]);

  return (
    <main className={`relative w-xl min-h-dvh my-4 [&>*]:m-4 max-w-full ${styles.scrollable}`}>
      {/* Always show a post for now because we use a debug placeholder,
        * but this will eventually be a "not found" error component. */}
      <Post view={postView}></Post>
    </main>
  );
};
