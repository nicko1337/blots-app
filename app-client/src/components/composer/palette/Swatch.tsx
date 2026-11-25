import type SwatchData from "~/core/data/immutable/composer/palette/swatch";
import { type SwatchColor as SwatchSolidColorData } from "~/core/data/immutable/composer/palette/swatch";
import SwatchSolidColor from "./color/SwatchSolidColor";
import type React from "react";
import SwatchNoColor from "./color/SwatchNoColor";

const COLORS_PER_ROW = 5;

type SwatchProps = {
  swatch: SwatchData,
  selSwatch: SwatchData|null,
  selColor: SwatchSolidColorData|null,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchSolidColorData) => void,
};

export default function Swatch({ swatch, selSwatch, selColor, onSwatchClick, onColorClick }: SwatchProps) {
  const onClickEvent = onSwatchClick ? (event: React.MouseEvent) => onSwatchClick(event, swatch) : undefined;
  const padBy = (COLORS_PER_ROW - (swatch.colors.length % COLORS_PER_ROW)) % COLORS_PER_ROW;
  const paddedColors: (SwatchSolidColorData|null)[] = swatch.colors.concat(new Array(padBy).fill(null));

  return (
    <div className={`flex flex-row gap-3 border-5 w-full round-content ${swatch === selSwatch ? "border-active" : "border-transparent"}`} onClick={onClickEvent}>
      {paddedColors.map((color, i) =>
        color ?
          <SwatchSolidColor
            key={`solid-color-${color.id}`}
            swatchColor={color}
            selColor={selColor}
            onClick={onColorClick}/> :
          <SwatchNoColor
            key={`no-color-${i}`}/>
      )}
    </div>
  );
};
