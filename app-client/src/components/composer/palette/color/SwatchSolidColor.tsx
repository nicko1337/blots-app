import type SwatchColor from "~/core/data/immutable/composer/palette/SwatchColor";
import style from "./SwatchSolidColor.module.css";

type SwatchColorProps = {
  swatchColor: SwatchColor,
  selColor: SwatchColor|null,
  onClick?: (event: React.MouseEvent, color: SwatchColor) => void,
};

export default function SwatchSolidColor({ swatchColor, selColor, onClick }: SwatchColorProps) {
  const onClickEvent = onClick ? (event: React.MouseEvent) => { event.stopPropagation(); onClick(event, swatchColor); } : undefined;

  return (
    swatchColor.cssColor ?
      <div
        className={`${style.swatchColor} ${swatchColor === selColor ? "outline-5 outline-active" : "hover:outline-5 hover:outline-ready"}`}
        style={{ backgroundColor: swatchColor.cssColor }}
        onClick={onClickEvent}/> :
      <div
        className={`${style.swatchColor} ${style.blank}`}
        onClick={onClickEvent}/>
  );
};
