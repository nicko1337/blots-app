import styles from "./PostCanvas.module.css";

type PostCanvasProps = {
  drawSize: number,
  cssSize: string,
  ref: any,
};

export default function PostCanvas({
  drawSize,
  cssSize,
  ref,
}: PostCanvasProps) {
  const content = (
    <canvas ref={ref} className={styles.canvas} style={{ width: cssSize }} width={drawSize * devicePixelRatio} height={drawSize * devicePixelRatio}></canvas>
  );

  return content;
};
