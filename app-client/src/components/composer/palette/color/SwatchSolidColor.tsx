import type SwatchColor from "~/core/data/immutable/composer/palette/SwatchColor";

type SwatchColorProps = {
  swatchColor: SwatchColor,
  selColor: SwatchColor|null,
  onClick?: (event: React.MouseEvent, color: SwatchColor) => void,
};

export default function SwatchSolidColor({ swatchColor, selColor, onClick }: SwatchColorProps) {
  const onClickEvent = onClick ? (event: React.MouseEvent) => { event.stopPropagation(); onClick(event, swatchColor); } : undefined;
  const outlineHover = `color-mix(in hsl, ${swatchColor.cssColor}, rgba(128, 128, 128, 10%))`;
  const outlineSel   = `color-mix(in hsl, ${swatchColor.cssColor}, rgba(128, 128, 128, 55%))`;
  const isSel = swatchColor === selColor;

  return (
    <div
      className={`rounded-full cursor-pointer aspect-square m-2 sm:m-3 md:m-4 ${isSel ? "outline-5" : "hover:outline-5"}`}
      style={{ backgroundColor: swatchColor.cssColor, outlineColor: isSel ? outlineSel : outlineHover }}
      onClick={onClickEvent}/>
  );
};
