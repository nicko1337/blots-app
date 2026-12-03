import type PaletteData from "~/core/data/immutable/composer/palette/Palette";
import type SwatchData from "~/core/data/immutable/composer/palette/Swatch";
import type SwatchColorData from "~/core/data/immutable/composer/palette/SwatchColor";
import Swatch from "./Swatch";
import { useEffect } from "react";

type PaletteProps = {
  palette: PaletteData,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchColorData) => void,
  onAddColorClick?: (event: React.MouseEvent) => void,
};

export default function Palette({ palette, onSwatchClick, onColorClick, onAddColorClick }: PaletteProps) {
  return (
    <div className="flex flex-row gap-4">
      {palette.swatches.map(swatch => 
        <Swatch
          key={swatch.id}
          swatch={swatch}
          selSwatch={palette.selSwatch}
          selColor={palette.selColor}
          onSwatchClick={onSwatchClick}
          onColorClick={onColorClick}
          onAddColorClick={onAddColorClick} />
      )}
    </div>
  );
};
