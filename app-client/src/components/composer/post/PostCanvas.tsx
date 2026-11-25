import styles from "./PostCanvas.module.css";

type PostCanvasProps = {
  cssSize: string,
  ref?: any,
};

export default function PostCanvas({
  cssSize,
  ref,
}: PostCanvasProps) {
  const content = (
    <canvas ref={ref} className={`bordered-content round-content ${styles.canvas}`} style={{ width: cssSize }}></canvas>
  );

  return content;
};
