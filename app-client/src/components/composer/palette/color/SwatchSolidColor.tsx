import type SwatchColor from "~/core/data/immutable/composer/palette/SwatchColor";

type SwatchColorProps = {
  swatchColor: SwatchColor,
  selColor: SwatchColor|null,
  onClick?: (event: React.MouseEvent, color: SwatchColor) => void,
};

export default function SwatchSolidColor({ swatchColor, selColor, onClick }: SwatchColorProps) {
  const onClickEvent = onClick ? (event: React.MouseEvent) => { event.stopPropagation(); onClick(event, swatchColor); } : undefined;

  return (
    <div
      className={`rounded-full cursor-pointer w-full aspect-square m-3 md:m-4 ${swatchColor === selColor ? "outline-5 outline-active" : "hover:outline-5 hover:outline-ready"}`}
      style={{ backgroundColor: swatchColor.cssColor }}
      onClick={onClickEvent}/>
  );
};
