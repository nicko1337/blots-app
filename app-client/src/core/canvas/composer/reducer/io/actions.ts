// Key events

import * as superActions from "../canvas/actions";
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
  type: "pointer-down",
};

export type PointerMoveEventAction = PointerEventActionBase & {
  type: "pointer-move",
};

export type PointerUpEventAction = PointerEventActionBase & {
  type: "pointer-up",
};

export type PointerCancelEventAction = PointerEventActionBase & {
  type: "pointer-cancel",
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
  SetMutCtxAction |
  superActions.AddSwatchAction |
  superActions.AddColorToSwatchAction |
  superActions.SelectSwatchAction |
  superActions.SelectSwatchColorAction;
