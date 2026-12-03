import type SwatchData from "~/core/data/immutable/composer/palette/Swatch";
import type SwatchColorData from "~/core/data/immutable/composer/palette/SwatchColor";
import SwatchSolidColor from "./color/SwatchSolidColor";
import type React from "react";
import SwatchNoColor from "./color/SwatchNoColor";
import SwatchAddColor from "./color/SwatchAddColor";

const COLORS_PER_ROW = 5;

type SwatchProps = {
  swatch: SwatchData,
  selSwatch: SwatchData|null,
  selColor: SwatchColorData|null,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchColorData) => void,
  onAddColorClick?: (event: React.MouseEvent) => void,
};

export default function Swatch({ swatch, selSwatch, selColor, onSwatchClick, onColorClick, onAddColorClick }: SwatchProps) {
  const onClickEvent = onSwatchClick ? (event: React.MouseEvent) => onSwatchClick(event, swatch) : undefined;
  let paddedColors = (swatch.colors as (SwatchColorData|null)[]).concat([ null ]); // For the button to add a color
  const padBy = (COLORS_PER_ROW - (paddedColors.length % COLORS_PER_ROW)) % COLORS_PER_ROW;
  paddedColors = paddedColors.concat(new Array(padBy).fill(null));

  return (
    <div className={`grid grid-cols-5 p-3 gap-3 border-4 w-full round-content ${swatch === selSwatch ? "border-active" : "border-transparent"}`} onClick={onClickEvent}>
      {paddedColors.map((color, i) =>
        color ?
          <SwatchSolidColor
            key={`solid-color-${color.id}`}
            swatchColor={color}
            selColor={selColor}
            onClick={onColorClick} /> :
          (i === swatch.colors.length ?
            <SwatchAddColor
              key="add-color"
              onClick={onAddColorClick} /> :
            <SwatchNoColor
              key={`no-color-${i}`} />
          )
      )}
    </div>
  );
};
