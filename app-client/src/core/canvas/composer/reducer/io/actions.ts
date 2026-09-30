// Key events

import type { DrawingContext } from "../../types";

type KeyEventActionBase = {
  event: KeyboardEvent,
};

export type KeyDownAction = KeyEventActionBase & {
  type: "key-down",
};

export type KeyUpAction = KeyEventActionBase & {
  type: "key-up",
};

export type KeyPressAction = KeyEventActionBase & {
  type: "key-press",
};

export type KeyEventAction =
  KeyDownAction |
  KeyUpAction |
  KeyPressAction;


// Pointer events

type PointerEventActionBase = {
  event: PointerEvent,
};

export type PointerDownEventAction = PointerEventActionBase & {
  type: "touch-start",
};

export type PointerMoveEventAction = PointerEventActionBase & {
  type: "touch-move",
};

export type PointerUpEventAction = PointerEventActionBase & {
  type: "touch-end",
};

export type PointerCancelEventAction = PointerEventActionBase & {
  type: "touch-cancel",
};

export type PointerEventAction =
  PointerDownEventAction |
  PointerMoveEventAction |
  PointerUpEventAction |
  PointerCancelEventAction;


// All events

export type EventAction = KeyEventAction | PointerEventAction;


// Non-event actions

export type SetMutCtxAction = {
  type: "set-mut-ctx",
  mutCtx: DrawingContext,
};


// All actions

export type Action =
  EventAction |
  SetMutCtxAction;
