import type React from "react";
import { useEffect, useReducer, useRef, useState } from "react";
import State from "~/core/data/immutable/composer/state";
import Swatch from "~/core/data/immutable/composer/palette/swatch";
import { SwatchColor } from "~/core/data/immutable/composer/palette/swatch";
import Srgb8 from "~/core/data/immutable/viz/color";
import PostCanvas from "./post/PostCanvas";
import { render } from "~/core/canvas/composer/render";
import { addKeyEventListenerRecord, addPointerEventListenerRecord, createKeyEventListenerRecord, createPointerEventListenerRecord, removeKeyEventListenerRecord, removePointerEventListenerRecord } from "~/core/canvas/composer/reducer/io/utils";
import { reduce } from "~/core/canvas/composer/reducer/io/reducer";
import { getDrawingContext } from "~/core/canvas/composer/utils";
import Controls from "./Controls";
import { useClientContext } from "~/contexts/client";
import ArtParser from "~/core/data/parse/viz/art";
import { post } from "~/lexicons/app/blots/work";
import type { DatetimeString } from "@atproto/lex";

type ComposerProps = {
  canvasWidth: string,
  onComplete?: (post: post.Main|null) => void,
  isParentRounded: boolean,
};

type RenderStatus<Unit> = {
  requestId: number, // Is zero when no frame is upcoming
  state: State<Unit>,
  isArtFocused: boolean,
};

export default function Composer({ canvasWidth, onComplete, isParentRounded }: ComposerProps) {
  const [ canvas, setCanvas ] = useState<HTMLCanvasElement|null>(null);
  const [ disabledControls, setDisabledControls ] = useState<boolean>(false);
  const [ state, dispatch ] = useReducer(reduce, new State(), initState);
  const renderStatus = useRef<RenderStatus<any>>({
    requestId: 0,
    state,
    isArtFocused: false,
  });
  const client = useClientContext();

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
      dispatch,
      () => !renderStatus.current.isArtFocused,
    );
    const pointerRec = createPointerEventListenerRecord(
      {
        "pointerdown": "pointer-down",
        "pointermove": "pointer-move",
        "pointercancel": "pointer-cancel",
        "pointerup": "pointer-up",
      },
      dispatch,
    );

    addKeyEventListenerRecord(window, keyRec);
    addPointerEventListenerRecord(canvas, pointerRec);
    document.addEventListener("pointerdown", updateIsArtFocusedByEvent);
    window.addEventListener("beforeunload", onBeforeUnloadEvent);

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
      document.removeEventListener("pointerdown", updateIsArtFocusedByEvent);
      window.removeEventListener("beforeunload", onBeforeUnloadEvent);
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

    function updateIsArtFocusedByEvent(event: Event): void {
      renderStatus.current.isArtFocused = !!canvas && event.target === canvas;
    }

    function onBeforeUnloadEvent(event: Event): void {
      // TODO should probably add a flag that the art has been worked on (e.g bg change, new swatch...)
      if(renderStatus.current.isArtFocused || renderStatus.current.state.art.blots.length > 0) {
        event.preventDefault();
      }
    }
  }, [ canvas ]);

  useEffect(() => {
    requestNextRender();
    renderStatus.current.state = state;
  }, [ state ]);

  function initState(state: State<any>): State<any> {
    const TEMP_COLORS = [ "#ff0080", "#ffff80", "#00ff80", "#8000ff" ];
    const swatch = new Swatch(TEMP_COLORS.map((c, i) =>
        new SwatchColor(new Srgb8(parseInt(c.substring(1), 16)), c, i)
      ), 0);

    return reduce(state, {
      type: "add-swatch",
      swatch,
      select: true,
    });
  }

  function onSwatchClick(event: React.MouseEvent, swatch: Swatch): void {
    dispatch({
      type: "select-swatch",
      swatch,
    });
  }

  function onColorClick(event: React.MouseEvent, color: SwatchColor): void {
    dispatch({
      type: "select-swatch-color",
      color,
    });
  }

  function onPostClick(event: React.MouseEvent<HTMLButtonElement>): void {
    if(event.currentTarget.disabled) {
      return;
    }

    const artParser = new ArtParser();
    const record: post.Main = {
      $type: "app.blots.work.post",
      art: artParser.serialize(state.art),
      createdAt: new Date().toISOString() as DatetimeString,
    };

    post.main.check(record);
    setDisabledControls(true);
    client.pds!.create(post.main, record)
      .then(() => {
        if(onComplete) {
          // Note that the catch handler will execute if this callback throws an error
          onComplete(record);
        }
      })
      .catch(err => {
        alert(err);
        setDisabledControls(false);
      });
  }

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
    <div className="flex-row lg:flex-col" style={{ width: canvasWidth }}>
      <div className={`relative round-content ${isParentRounded ? "rounded-tl-none rounded-tr-none" : ""}`}>
        <PostCanvas cssSize={canvasWidth} ref={setCanvas} />
        {/* TODO center this vertically */}
        <div className={`absolute text-white text-center top-0 w-full h-full align-middle pointer-events-none 
          ${state.art.blots.length === 0 && !state.sel.primaryBlot ? "" : "invisible"}`}>Click and drag to draw!</div>
      </div>
      <Controls
        state={state}
        onSwatchClick={onSwatchClick}
        onColorClick={onColorClick}
        onPostClick={onPostClick}
        disabled={disabledControls} />
    </div>
  );
};
