import Point from "~/core/data/immutable/art/Point";
import type { Action, KeyEventAction, PointerEventAction } from "./actions";
import type Transform from "~/core/data/immutable/art/Transform";
import type Canvas from "~/core/data/immutable/art/Canvas";
import { getDistanceFromPoints } from "../../utils";


// Points

export function getVisualPointFromPointerEvent(tf: Transform, event: PointerEvent) {
  return Point.from(
    event.offsetX,
    event.offsetY,
  );
};

export function getNormalPointFromPointerEvent(tf: Transform, event: PointerEvent) {
  return tf.transformGlobalPointToLocal(getVisualPointFromPointerEvent(tf, event));
};

export function getNextShapeIndexBelow(
  shapes: typeof Canvas['prototype']['shapes'],
  pt: Point,
  fuzzLength: number = 0.0,
  currIdx: number = shapes.length,
): number {
  for(let i = currIdx - 1; i >= 0; i--) {
    let origin = shapes[i].point;
    let dist = getDistanceFromPoints(origin, pt);

    if(dist <= shapes[i].radius + fuzzLength) {
      return i;
    }
  }

  return -1;
};

export function getNextShapeIndexAbove(
  shapes: typeof Canvas['prototype']['shapes'],
  pt: Point,
  fuzzLength: number = 0.0,
  currIdx: number = -1,
): number {
  for(let i = currIdx + 1; i < shapes.length; i++) {
    let origin = shapes[i].point;
    let dist = getDistanceFromPoints(origin, pt);

    if(dist <= shapes[i].radius + fuzzLength) {
      return i;
    }
  }

  return shapes.length;
};


// Events
// TODO make these generic

type EventListener = Parameters<typeof HTMLElement['prototype']['addEventListener']>[1];

export function createKeyEventListener(
  actionName: KeyEventAction['type'],
  dispatch: (action: Action) => void
): EventListener {
  return (function(event: KeyboardEvent) {
    event.preventDefault();
    dispatch({ type: actionName, event });
  }) as ((event: Event) => void);
};

export function createKeyEventListenerRecord(
  names: Record<string, KeyEventAction['type']>,
  dispatch: (action: Action) => void
): Record<string, EventListener> {
  let result: Record<string, EventListener> = { };

  for(let n in names) {
    result[n] = createKeyEventListener(names[n], dispatch);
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
  dispatch: (action: Action) => void
): EventListener {
  return (function(event: PointerEvent) {
    event.preventDefault();
    dispatch({ type: actionName, event });
  }) as ((event: Event) => void);
};

export function createPointerEventListenerRecord(
  names: Record<string, PointerEventAction['type']>,
  dispatch: (action: Action) => void
): Record<string, EventListener> {
  let result: Record<string, EventListener> = { };

  for(let n in names) {
    result[n] = createPointerEventListener(names[n], dispatch);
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
