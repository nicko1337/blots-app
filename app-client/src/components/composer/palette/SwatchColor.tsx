import type { SwatchColor as SwatchColorData } from "~/core/data/immutable/composer/palette/swatch";
import style from "./SwatchColor.module.css";

type SwatchColorProps = {
  swatchColor: SwatchColorData,
  selColor: SwatchColorData|null,
  onClick?: (event: React.MouseEvent, color: SwatchColorData) => void,
};

export default function SwatchColor({ swatchColor, selColor, onClick }: SwatchColorProps) {
  const onClickEvent = onClick ? (event: React.MouseEvent) => { event.stopPropagation(); onClick(event, swatchColor); } : undefined;

  return (
    swatchColor.cssColor ?
      <div
        className={`${style.swatchColor} ${swatchColor === selColor ? style.sel : ""}`}
        style={{ backgroundColor: swatchColor.cssColor }}
        onClick={onClickEvent}/> :
      <div
        className={`${style.swatchColor} ${style.blank}`}
        onClick={onClickEvent}/>
  );
};
