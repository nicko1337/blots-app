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
    // TODO move roundness out of here, or at least fix black on edges
    <canvas ref={ref} className={`round-content round-tl-none round-tr-none ${styles.canvas}`} style={{ width: cssSize }}></canvas>
  );

  return content;
};
