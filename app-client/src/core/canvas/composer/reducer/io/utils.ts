import Point from "~/core/data/immutable/art/Point";
import type { Action, KeyEventAction, PointerEventAction } from "./actions";
import type Transform from "~/core/data/immutable/art/Transform";


// Points

export function getVisualPointFromPointerEvent(tf: Transform, event: PointerEvent) {
  return new Point(
    event.offsetX,
    event.offsetY,
  );
};

export function getNormalPointFromPointerEvent(tf: Transform, event: PointerEvent) {
  return tf.transformGlobalPointToLocal(getVisualPointFromPointerEvent(tf, event));
};


// Events
// TODO make these generic

type EventListener = Parameters<typeof HTMLElement['prototype']['addEventListener']>[1];

export function createKeyEventListener(
  actionName: KeyEventAction['type'],
  dispatch: (action: Action) => void
): EventListener {
  return ((event: KeyboardEvent) => dispatch({ type: actionName, event })) as ((event: Event) => void);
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
  return ((event: PointerEvent) => dispatch({ type: actionName, event })) as ((event: Event) => void);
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
