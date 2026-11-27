import Point from "~/core/data/immutable/math/Point";
import type Transform from "~/core/data/immutable/math/Transform";
import type Blot from "~/core/data/immutable/viz/Blot";
import Circle from "~/core/data/immutable/viz/shape/Circle";
import { getDistanceFromPoints } from "../../utils";
import type { Action, KeyEventAction, PointerEventAction } from "./actions";


// Points
// TODO make generic functions for all types of shapes, then move instanceof checks out of reducers

export function getVisualPointFromPointerEvent(tf: Transform, event: PointerEvent) {
  return Point.from(
    event.offsetX,
    event.offsetY,
  );
};

export function getNormalPointFromPointerEvent(tf: Transform, event: PointerEvent) {
  return tf.transformGlobalPointToLocal(getVisualPointFromPointerEvent(tf, event));
};

export function getNextBlotIndexBelow(
  blots: Blot[],
  pt: Point,
  fuzzLength: number = 0.0,
  currIdx: number = blots.length,
): number {
  for(let i = currIdx - 1; i >= 0; i--) {
    if(isShapeNearPoint(blots[i], pt, fuzzLength)) {
      return i;
    }
  }

  return -1;
};

export function getNextBlotIndexAbove(
  blots: Blot[],
  pt: Point,
  fuzzLength: number = 0.0,
  currIdx: number = -1,
): number {
  for(let i = currIdx + 1; i < blots.length; i++) {
    if(isShapeNearPoint(blots[i], pt, fuzzLength)) {
      return i;
    }
  }

  return blots.length;
};

export function isShapeNearPoint(
  blot: Blot,
  pt: Point,
  fuzzLength: number,
): boolean {
  if(blot.shape instanceof Circle) {
    let { origin } = blot;
    let dist = getDistanceFromPoints(origin, pt);

    if(dist <= blot.shape.radius + fuzzLength) {
      return true;
    }
  }

  return false;
}


// Events
// TODO make these generic

type EventListener = Parameters<typeof HTMLElement['prototype']['addEventListener']>[1];

export function createKeyEventListener(
  actionName: KeyEventAction['type'],
  dispatch: (action: Action) => void,
  cancelTester?: (event: KeyboardEvent) => boolean,
): EventListener {
  return (function(event: KeyboardEvent) {
    if(cancelTester?.(event)) {
      return;
    }

    event.preventDefault();
    dispatch({ type: actionName, event });
  }) as ((event: Event) => void);
};

export function createKeyEventListenerRecord(
  names: Record<string, KeyEventAction['type']>,
  dispatch: (action: Action) => void,
  cancelTester?: (event: KeyboardEvent) => boolean,
): Record<string, EventListener> {
  let result: Record<string, EventListener> = { };

  for(let n in names) {
    result[n] = createKeyEventListener(names[n], dispatch, cancelTester);
  }

  return result;
};

export function addKeyEventListenerRecord(
  target: EventTarget,
  rec: ReturnType<typeof createKeyEventListenerRecord>
): void {
  for(let n in rec) {
    target.addEventListener(n, rec[n]);
  }
};

export function removeKeyEventListenerRecord(
  target: EventTarget,
  rec: ReturnType<typeof createKeyEventListenerRecord>
): void {
  for(let n in rec) {
    target.removeEventListener(n, rec[n]);
  }
};

export function createPointerEventListener(
  actionName: PointerEventAction['type'],
  dispatch: (action: Action) => void,
  cancelTester?: (event: PointerEvent) => boolean,
): EventListener {
  return (function(event: PointerEvent) {
    if(cancelTester?.(event)) {
      return;
    }

    event.preventDefault();
    dispatch({ type: actionName, event });
  }) as ((event: Event) => void);
};

export function createPointerEventListenerRecord(
  names: Record<string, PointerEventAction['type']>,
  dispatch: (action: Action) => void,
  cancelTester?: (event: PointerEvent) => boolean,
): Record<string, EventListener> {
  let result: Record<string, EventListener> = { };

  for(let n in names) {
    result[n] = createPointerEventListener(names[n], dispatch, cancelTester);
  }

  return result;
};

export function addPointerEventListenerRecord(
  elem: HTMLElement,
  rec: ReturnType<typeof createPointerEventListenerRecord>
): void {
  for(let n in rec) {
    elem.addEventListener(n, rec[n]);
  }
};

export function removePointerEventListenerRecord(
  elem: HTMLElement,
  rec: ReturnType<typeof createPointerEventListenerRecord>
): void {
  for(let n in rec) {
    elem.removeEventListener(n, rec[n]);
  }
};
