import styles from "./Post.module.css";

export default function Post() {
  return (
    <div className={styles.post}>
      <div className={styles.artwork}></div>
      <div className={styles.menu}>
        <div className={styles['menu-btn']}></div>
        <div className={styles['menu-btn']}></div>
        <div className={styles['menu-btn']}></div>
      </div>
    </div>
  );
};
