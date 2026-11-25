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
};

type RenderStatus<Unit> = {
  requestId: number, // Is zero when no frame is upcoming
  state: State<Unit>,
};

export default function Composer({ canvasWidth }: ComposerProps) {
  const [ canvas, setCanvas ] = useState<HTMLCanvasElement|null>(null);
  const [ state, dispatch ] = useReducer(reduce, new State(), initState);
  const renderStatus = useRef<RenderStatus<any>>({
    requestId: 0,
    state,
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
    client.pds!.create(post.main, record);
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
      <PostCanvas cssSize={canvasWidth} ref={setCanvas} />
      <Controls
        state={state}
        onSwatchClick={onSwatchClick}
        onColorClick={onColorClick}
        onPostClick={onPostClick} />
    </div>
  );
};
