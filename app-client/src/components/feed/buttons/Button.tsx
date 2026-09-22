import styles from "./Button.module.css";
import type React from "react";

type ButtonProps = {
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

export default function Button({ children, style }: ButtonProps) {
  return (
    <button className={styles.button} style={style}>
      {children}
    </button>
  );
};
