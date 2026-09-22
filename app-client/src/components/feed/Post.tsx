import AvatarButton from "./buttons/AvatarButton";
import Button from "./buttons/Button";
import ReactionsButton from "./buttons/ReactionsButton";
import ThirdButton from "./buttons/ThirdButton";
import styles from "./Post.module.css";

export default function Post() {
  return (
    <div className={styles.post}>
      <div className={styles.artwork}></div>
      <div className={styles.menu}>
        <AvatarButton></AvatarButton>
        <ReactionsButton></ReactionsButton>
        <ThirdButton style={{ marginTop: "auto", backgroundColor: "gray" }}></ThirdButton>
      </div>
    </div>
  );
};
