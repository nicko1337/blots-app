import type { SwatchColor as SwatchSolidColorData } from "~/core/data/immutable/composer/palette/swatch";
import style from "./SwatchSolidColor.module.css";

type SwatchSolidColorProps = {
  swatchColor: SwatchSolidColorData,
  selColor: SwatchSolidColorData|null,
  onClick?: (event: React.MouseEvent, color: SwatchSolidColorData) => void,
};

export default function SwatchSolidColor({ swatchColor, selColor, onClick }: SwatchSolidColorProps) {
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
