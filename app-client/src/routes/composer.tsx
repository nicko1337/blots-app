import { useEffect, useReducer, useRef, useState } from "react";
import PostCanvas from "~/components/composer/post/PostCanvas";
import { reduce } from "~/core/canvas/composer/reducer/io/reducer";
import { addKeyEventListenerRecord, addPointerEventListenerRecord, createKeyEventListenerRecord, createPointerEventListenerRecord, removeKeyEventListenerRecord, removePointerEventListenerRecord } from "~/core/canvas/composer/reducer/io/utils";
import { render } from "~/core/canvas/composer/render";
import { getDrawingContext } from "~/core/canvas/composer/utils";
import State from "~/core/data/immutable/composer/State";

type RenderStatus<Unit> = {
  requestId: number,
  isAwaitingRender: boolean,
  state: State<Unit>,
};

export default function Composer() {
  const [ canvas, setCanvas ] = useState<HTMLCanvasElement|null>(null);

  const elem = (
    <>
      <h1>Composer test</h1>
      <PostCanvas ref={setCanvas} drawSize={500} cssSize="500px"></PostCanvas>
    </>
  );

  const [ state, dispatch ] = useReducer(reduce, new State());
  const renderStatus = useRef<RenderStatus<any>>({
    requestId: 0,
    isAwaitingRender: false,
    state,
  });

  useEffect(() => {
    // Set up canvas

    if(!canvas) {
      return;
    }

    // Set up event listeners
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
        "pointerdown": "pointer-down",
        "pointermove": "pointer-move",
        "pointercancel": "pointer-cancel",
        "pointerup": "pointer-up",
      },
      dispatch
    );

    addKeyEventListenerRecord(window, keyRec);
    addPointerEventListenerRecord(canvas, pointerRec);

    // Set up render loop
    requestNextRender();

    // Dispatch to reducer
    setMutCtx();

    // Set up resize observer
    const resizeObserver = new ResizeObserver(setMutCtx);
    resizeObserver.observe(canvas);

    return () => {
      if(canvas) {
        removeKeyEventListenerRecord(window, keyRec);
        removePointerEventListenerRecord(canvas, pointerRec);
      }
    };

    function setMutCtx() {
      if(!canvas) {
        return;
      }

      dispatch({
        type: "set-mut-ctx",
        mutCtx: getDrawingContext(canvas),
      });
    }

    function requestNextRender() {
      renderStatus.current.requestId = requestAnimationFrame(onAnimationFrame);
    }

    function onAnimationFrame(now: number) {
      requestNextRender();
      const { isAwaitingRender, state } = renderStatus.current;

      if(isAwaitingRender && state.pipeline) {
        render(state);
        renderStatus.current.isAwaitingRender = false;
      }
    }
  }, [ canvas ]);

  useEffect(() => {
    renderStatus.current.isAwaitingRender = true;
    renderStatus.current.state = state;
  }, [ state ]);

  return elem;
};
