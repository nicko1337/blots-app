import type PaletteData from "~/core/data/immutable/composer/palette/palette";
import type SwatchData from "~/core/data/immutable/composer/palette/swatch";
import { type SwatchColor as SwatchSolidColorData } from "~/core/data/immutable/composer/palette/swatch";
import Swatch from "./Swatch";

type PaletteProps = {
  palette: PaletteData,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchSolidColorData) => void,
};

export default function Palette({ palette, onSwatchClick, onColorClick }: PaletteProps) {
  return (
    <div className="flex flex-row gap-4">
      {palette.swatches.map(swatch =>
        <Swatch
          key={swatch.id}
          swatch={swatch}
          selSwatch={palette.selSwatch}
          selColor={palette.selColor}
          onSwatchClick={onSwatchClick}
          onColorClick={onColorClick} />
      )}
    </div>
  );
};
