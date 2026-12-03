import React, { useEffect, useState } from "react";
import { convertRawHwbToRawRgb } from "~/core/color/hwb";
import { convertRawRgbToSrgb8 } from "~/core/color/rgb";
import type { Fill } from "~/core/data/immutable/viz/Fill";

type FillPickerProps = {
  onComplete?: (fill: Fill) => void,
};

/**
 * Calculates the cartesian coordinates of a touch event relative to its element.
 * @param event The event.
 * @returns An array [x, y], scaled to match the event's current target element.
 * For example, x=1 means an X coordinate at the right edge of the element.
 */
function getCartCoordFromPointerEvent(event: React.PointerEvent): [ number, number ] {
  const bcr = event.currentTarget.getBoundingClientRect();
  return [
    (event.clientX - bcr.left) / bcr.width,
    (event.clientY - bcr.top) / bcr.height,
  ];
}

/**
 * Calculates the polar coordinates of a touch event relative to its element.
 * @param event The event.
 * @returns An array [angle, radius], scaled to match the event's current target element.
 * Note that angle 0 is at the middle right, -0.5pi is at the top center, and 0.5pi is at
 * the bottom center.
 */
function getPolarCoordFromPointerEvent(event: React.PointerEvent): [ number, number ] {
  const [ x, y ] = getCartCoordFromPointerEvent(event).map(n => n * 2 - 1);
  const angle = Math.atan2(y, x); // Yes, these really are swapped
  const radius = Math.sqrt(x**2 + y**2);
  return [ angle, radius ];
}

export default function FillPicker({ onComplete }: FillPickerProps) {
  // We use HSV but actually need to render it as HWB because browsers don't support HSV(!)
  const [ colorHs, setColorHs ] = useState<[ number, number ]>([ 0, 0 ]);
  const [ colorV, setColorV ] = useState<number>(1);
  const [ colorHwb, setColorHwb ] = useState<[ number, number, number ]>([ 0, 0, 0 ]);
  const colorWheelBlack = `rgba(0, 0, 0, ${(100 - colorV*100).toFixed(2)}%)`;

  useEffect(() => {
    setColorHwb([
      colorHs[0],
      1 - colorHs[1],
      1 - colorV,
    ]);
  }, [ colorHs, colorV ]);

  function onColorWheelPointerEvent(event: React.PointerEvent) {
    if(!event.isPrimary || event.buttons === 0) {
      return;
    }

    event.preventDefault();
    pickColorWheelPoint(getPolarCoordFromPointerEvent(event));
  }

  function onValueBarPointerEvent(event: React.PointerEvent) {
    if(!event.isPrimary || event.buttons === 0) {
      return;
    }

    event.preventDefault();
    pickValueBarPoint(getCartCoordFromPointerEvent(event));
  }

  function onPickClick(event: React.MouseEvent): void {
    if(!onComplete) {
      return;
    }

    const fill = convertRawRgbToSrgb8(...convertRawHwbToRawRgb(
      (colorHwb[0] * 180 / Math.PI + 360) % 360,
      colorHwb[1] * 100,
      colorHwb[2] * 100,
    ));
    onComplete(fill);
  }

  function pickColorWheelPoint(polar: [ number, number ]): void {
    setColorHs([
      polar[0] + Math.PI * 0.5, // Our color wheel is actually turned 90deg ccw
      Math.min(polar[1], 1),
    ]);
  }

  function pickValueBarPoint(cart: [ number, number ]): void {
    setColorV(Math.min(Math.max(cart[0], 0), 1));
  }

  return (
    <div className="flex flex-col m-4 gap-4">
      <div
        className="touch-none aspect-square w-full rounded-full"
        style={{
          /* Ideally this would be a single gradient for a HSV color wheel, but we can't actually put a
          * conic gradient inside a radial gradient or vice versa, so two layered gradients will have to do.
          *
          * Become fully transparent at 70.7% because that's approximately the square root of two, which is
          * the horizontal or vertical length of the edge of the unit circle at 45deg.
          * 
          * Also we need to put the black overlay in a linear gradient because only images, not colors, are
          * allowed on top of other backgrounds. */
          background: `linear-gradient(${colorWheelBlack}, ${colorWheelBlack}), ` +
                      "radial-gradient(white, transparent 70.7%), " +
                      "conic-gradient(in hsl longer hue, red, red)"
        }}
        onPointerDown={onColorWheelPointerEvent}
        onPointerMove={onColorWheelPointerEvent} />
      <div
        className="touch-none round-content w-full h-7"
        style={{ background: "linear-gradient(90deg, black, white)" }}
          onPointerDown={onValueBarPointerEvent}
          onPointerMove={onValueBarPointerEvent} />
      <button
        onClick={onPickClick}
        style={{
          backgroundColor:
            `hwb(${
              (colorHwb[0] * 180 / Math.PI).toFixed(2)
            }deg ${
              (colorHwb[1] * 100).toFixed(2)
            }% ${
              (colorHwb[2] * 100).toFixed(2)
            }%)`,
          color: colorV < 0.5 ? "white" : "black",
        }}>Add color!</button>
    </div>
  );
};
