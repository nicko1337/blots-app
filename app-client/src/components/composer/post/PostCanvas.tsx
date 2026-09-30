import { type RefObject } from "react";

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
    <canvas ref={ref} style={{ width: cssSize, height: cssSize }} width={drawSize} height={drawSize}></canvas>
  );

  return content;
};
