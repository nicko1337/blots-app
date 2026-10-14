import { useEffect, useReducer, useRef, useState } from "react";
import PostCanvas from "~/components/composer/post/PostCanvas";
import { reduce } from "~/core/canvas/composer/reducer/io/reducer";
import { addKeyEventListenerRecord, addPointerEventListenerRecord, createKeyEventListenerRecord, createPointerEventListenerRecord, removeKeyEventListenerRecord, removePointerEventListenerRecord } from "~/core/canvas/composer/reducer/io/utils";
import { render } from "~/core/canvas/composer/render";
import { getDrawingContext } from "~/core/canvas/composer/utils";
import State from "~/core/data/immutable/composer/State";

type RenderStatus<Unit> = {
  requestId: number, // Is zero when no frame is upcoming
  state: State<Unit>,
};

export default function Composer() {
  const [ canvas, setCanvas ] = useState<HTMLCanvasElement|null>(null);
  const [ state, dispatch ] = useReducer(reduce, new State());
  const renderStatus = useRef<RenderStatus<any>>({
    requestId: 0,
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

    // Render initial state
    requestNextRender();

    // Dispatch to reducer
    setMutCtx();

    // Set up resize observer
    const resizeObserver = new ResizeObserver(setMutCtx);
    resizeObserver.observe(canvas);

    return () => {
      // Canvas must exist or else this destructor wouldn't be used

      cancelNextRender();
      resizeObserver.disconnect();
      removeKeyEventListenerRecord(window, keyRec);
      removePointerEventListenerRecord(canvas, pointerRec);
    };

    function setMutCtx(): void {
      if(!canvas) {
        return;
      }

      dispatch({
        type: "set-mut-ctx",
        mutCtx: getDrawingContext(canvas),
      });
    }
  }, [ canvas ]);

  useEffect(() => {
    requestNextRender();
    renderStatus.current.state = state;
  }, [ state ]);

  function isAwaitingRender(): boolean {
    return renderStatus.current.requestId !== 0;
  }

  function requestNextRender(): void {
    if(!isAwaitingRender()) {
      renderStatus.current.requestId = requestAnimationFrame(onAnimationFrame);
    }
  }

  function cancelNextRender(): void {
    if(isAwaitingRender()) {
      cancelAnimationFrame(renderStatus.current.requestId);
      renderStatus.current.requestId = 0;
    }
  }

  function onAnimationFrame(now: number): void {
    const { state } = renderStatus.current;

    if(state.pipeline) {
      render(state);
    }

    renderStatus.current.requestId = 0;
  }

  return (
    <>
      <h1>Composer test</h1>
      <PostCanvas ref={setCanvas} drawSize={500} cssSize="500px"></PostCanvas>
    </>
  );
};
