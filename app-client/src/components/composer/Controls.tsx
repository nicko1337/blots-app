import type SwatchData from "~/core/data/immutable/composer/palette/swatch";
import { type SwatchColor as SwatchSolidColorData } from "~/core/data/immutable/composer/palette/swatch";
import Palette from "./palette/Palette";
import { useClientContext } from "~/contexts/client";
import type State from "~/core/data/immutable/composer/state";

type ControlsProps = {
  state: State<any>,
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchData) => void,
  onColorClick?: (event: React.MouseEvent, color: SwatchSolidColorData) => void,
  onPostClick?: React.MouseEventHandler,
  disabled?: boolean,
};

export default function Controls({ state, onSwatchClick, onColorClick, onPostClick, disabled }: ControlsProps) {
  const client = useClientContext();

  return (
    <div className="flex flex-col gap-4 m-4">
      <Palette palette={state.sel.palette} onSwatchClick={onSwatchClick} onColorClick={onColorClick} />
      <button className="button" onClick={onPostClick} disabled={disabled || !client.session || state.art.blots.length === 0}>Post!</button>
    </div>
  );
};
