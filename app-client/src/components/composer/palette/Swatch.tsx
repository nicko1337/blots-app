import type SwatchData from "~/core/data/immutable/composer/palette/swatch";
import { type SwatchColor as SwatchColorData } from "~/core/data/immutable/composer/palette/swatch";
import style from "./Swatch.module.css";
import SwatchColor from "./SwatchColor";

type SwatchProps = {
  swatch: SwatchData,
  selSwatch: SwatchData|null,
  selColor: SwatchColorData|null,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchColorData) => void,
};

export default function Swatch({ swatch, selSwatch, selColor, onSwatchClick, onColorClick }: SwatchProps) {
  return (
    <div className={`round-content ${style.swatch} ${swatch === selSwatch ? style.sel : ""}`} onClick={onSwatchClick ? event => onSwatchClick(event, swatch) : undefined}>
      {swatch.colors.map(color =>
        <SwatchColor
          key={color.id}
          swatchColor={color}
          selColor={selColor}
          onClick={onColorClick}/>
      )}
    </div>
  );
};
