import type PaletteData from "~/core/data/immutable/composer/palette/Palette";
import type SwatchData from "~/core/data/immutable/composer/palette/Swatch";
import type SwatchColorData from "~/core/data/immutable/composer/palette/SwatchColor";
import Swatch from "./Swatch";

type PaletteProps = {
  palette: PaletteData,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchColorData) => void,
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
