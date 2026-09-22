import Post from "~/components/feed/Post";
import styles from "./feed.module.css";

export default function Feed() {
  return (
    <main className={styles.scrollable}>
      <Post></Post>
      <Post></Post>
      <Post></Post>
    </main>
  );
};
