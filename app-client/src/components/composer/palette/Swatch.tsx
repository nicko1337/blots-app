import type SwatchData from "~/core/data/immutable/composer/palette/Swatch";
import type SwatchColorData from "~/core/data/immutable/composer/palette/SwatchColor";
import SwatchSolidColor from "./color/SwatchSolidColor";
import type React from "react";
import SwatchAddColor from "./color/SwatchAddColor";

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

  return (
    <div className={`grid grid-cols-5 p-3 gap-3 border-4 w-full round-content ${swatch === selSwatch ? "border-active" : "border-transparent"}`} onClick={onClickEvent}>
      {swatch.colors.map((color, i) =>
        <SwatchSolidColor
          key={`solid-color-${color.id}`}
          swatchColor={color}
          selColor={selColor}
          onClick={onColorClick} />
      )}
      <SwatchAddColor onClick={onAddColorClick} />
    </div>
  );
};
