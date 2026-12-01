type PostCanvasProps = {
  className?: string,
  ref?: any,
};

export default function PostCanvas({
  className = "",
  ref,
}: PostCanvasProps) {
  return (
    <canvas ref={ref} className={`w-full aspect-square touch-none ${className}`}></canvas>
  );
};
