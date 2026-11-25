import PaletteData from "~/core/data/immutable/composer/palette/palette";
import Swatch from "~/core/data/immutable/composer/palette/swatch";
import { SwatchColor } from "~/core/data/immutable/composer/palette/swatch";
import Palette from "./palette/Palette";
import Srgb8 from "~/core/data/immutable/viz/color";
import PostCanvas from "./post/PostCanvas";
import type React from "react";
import { useEffect, useState } from "react";

type ComposerProps = {
  canvasRef?: any, // TODO remove once we refactor the composer route
  cssSize: string,
};

export default function Composer({ canvasRef, cssSize }: ComposerProps) {
  const [ palette, setPalette ] = useState<PaletteData>(new PaletteData());

  useEffect(() => {
    const swatches: Swatch[] = new Array(5)
      .fill(null)
      .map((_, i) => new Swatch(
        new Array(5)
          .fill(null)
          .map((_, j) => (j > (4 - i % 2) ? new SwatchColor(null, null, j) : new SwatchColor(new Srgb8(0), "red", j))),
        i,
      ));

    setPalette(palette
      .withSwatches(swatches)
      .withSelColor(swatches[0].colors[0]));
  }, [ ]);

  function onSwatchClick(event: React.MouseEvent, swatch: Swatch): void {
    setPalette(palette.withSelSwatch(swatch));
  }

  function onColorClick(event: React.MouseEvent, color: SwatchColor): void {
    if(color.cssColor) {
      setPalette(palette.withSelColor(color));
    }
  }

  return (
    <div className="flex-row lg:flex-col" style={{ width: cssSize }}>
      <PostCanvas cssSize={cssSize} ref={canvasRef}></PostCanvas>
      <Palette palette={palette} onSwatchClick={onSwatchClick} onColorClick={onColorClick}></Palette>
    </div>
  );
};
