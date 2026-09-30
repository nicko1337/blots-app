import { useEffect, useReducer, useRef, useState } from "react";
import PostCanvas from "~/components/composer/post/PostCanvas";
import { reduce } from "~/core/canvas/composer/reducer/io/reducer";
import { addKeyEventListenerRecord, addPointerEventListenerRecord, createKeyEventListenerRecord, createPointerEventListenerRecord, removeKeyEventListenerRecord, removePointerEventListenerRecord } from "~/core/canvas/composer/reducer/io/utils";
import { render } from "~/core/canvas/composer/render";
import { getDrawingContext } from "~/core/canvas/composer/utils";
import State from "~/core/data/immutable/composer/State";

export default function Composer() {
  const [ canvas, setCanvas ] = useState<HTMLCanvasElement|null>(null);

  const elem = (
    <>
      <h1>Composer test</h1>
      <PostCanvas ref={setCanvas} drawSize={500} cssSize="500px"></PostCanvas>
    </>
  );

  const [ state, dispatch ] = useReducer(reduce, new State());

  useEffect(() => {
    // Set up canvas

    if(!canvas) {
      return;
    }

    const keyRec = createKeyEventListenerRecord(
      {
        "keydown": "key-down",
        "keypress": "key-press",
        "keyup": "key-up",
      },
      dispatch
    );
    const pointerRec = createPointerEventListenerRecord(
      {
        "pointerdown": "touch-start",
        "pointermove": "touch-move",
        "pointercancel": "touch-cancel",
        "pointerup": "touch-end",
      },
      dispatch
    );

    addKeyEventListenerRecord(window, keyRec);
    addPointerEventListenerRecord(canvas, pointerRec);

    dispatch({
      type: "set-mut-ctx",
      mutCtx: getDrawingContext(canvas),
    });

    return () => {
      if(canvas) {
        removeKeyEventListenerRecord(window, keyRec);
        removePointerEventListenerRecord(canvas, pointerRec);
      }
    };
  }, [ canvas ]);

  useEffect(() => {
    if(state.pipeline) {
      render(state)
    }
  }, [ state ]);

  return elem;
};
