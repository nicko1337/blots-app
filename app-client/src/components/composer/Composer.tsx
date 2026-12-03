import type React from "react";
import { useEffect, useReducer, useRef, useState } from "react";
import type { DatetimeString } from "@atproto/lex";
import State from "~/core/data/immutable/composer/State";
import Swatch from "~/core/data/immutable/composer/palette/Swatch";
import SwatchColor from "~/core/data/immutable/composer/palette/SwatchColor";
import Srgb8 from "~/core/data/immutable/viz/color/Srgb8";
import PostCanvas from "./post/PostCanvas";
import { render } from "~/core/canvas/composer/render";
import { addKeyEventListenerRecord, addPointerEventListenerRecord, createKeyEventListenerRecord, createPointerEventListenerRecord, removeKeyEventListenerRecord, removePointerEventListenerRecord } from "~/core/canvas/composer/reducer/io/utils";
import { reduce } from "~/core/canvas/composer/reducer/io/reducer";
import { getDrawingContext } from "~/core/canvas/composer/utils";
import Controls from "./Controls";
import { useClientContext } from "~/contexts/client";
import ArtParser from "~/core/data/parse/viz/art";
import { post } from "~/lexicons/app/blots/work";
import FillPicker from "./FillPicker";
import type { Fill } from "~/core/data/immutable/viz/Fill";

export type LivePost = {
  uri: string,
  cid: string,
  record: post.Main,
};

type ComposerProps = {
  onComplete?: (post: LivePost|null) => void,
  isDirty: React.RefObject<boolean>,
};

type RenderStatus<Unit> = {
  requestId: number, // Is zero when no frame is upcoming
  state: State<Unit>,
  isArtFocused: boolean,
};

export default function Composer({ onComplete, isDirty }: ComposerProps) {
  const [ canvas, setCanvas ] = useState<HTMLCanvasElement|null>(null);
  const [ fillPickerKey, setFillPickerKey ] = useState<number>(0);
  const fillPickerDialog = useRef<HTMLDialogElement>(null);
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
      if(isDirty.current) {
        event.preventDefault();
      }
    }
  }, [ canvas ]);

  useEffect(() => {
    requestNextRender();
    renderStatus.current.state = state;
    isDirty.current = state.isDirty;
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

  function onAddColorClick(event: React.MouseEvent): void {
    fillPickerDialog.current?.showModal();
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
      .then(res => {
        if(onComplete) {
          // Note that the catch handler will execute if this callback throws an error
          onComplete({
            uri: res.uri,
            cid: res.cid,
            record,
          });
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

  function onFillPickerComplete(fill: Fill): void {
    dispatch({
      type: "add-color-to-swatch",
      swatch: state.sel.palette.selSwatch!,
      color: new SwatchColor(fill, "#" + fill.rgb.toString(16).padStart(6, "0"), -1),
      select: true,
    })
    fillPickerDialog.current?.close(); // Don't request a close -- we don't want a confirm screen
  }

  function onFillPickerDialogClickEvent(event: React.MouseEvent): void {
    if(event.currentTarget === event.target) {
      fillPickerDialog.current?.requestClose();
    }
  }
  
  function onFillPickerDialogCloseEvent(event: React.SyntheticEvent<HTMLDialogElement, Event>): void {
    // The event may be dispatched by the closing of a descendant dialog
    if(event.currentTarget === event.target) {
      resetFillPicker();
    }
  }

  function resetFillPicker(): void {
    setFillPickerKey(fillPickerKey + 1);
  }

  return (
    <>
      <dialog
        ref={fillPickerDialog}
        id="fill-picker-dialog"
        className="touch-none w-full max-w-lg m-auto bg-transparent [&::backdrop]:bg-bg [&::backdrop]:opacity-25"
        onClick={onFillPickerDialogClickEvent}
        onClose={onFillPickerDialogCloseEvent}>
          <div className="themed round-content bordered-content overflow-hidden m-4">
            <FillPicker key={fillPickerKey} onComplete={onFillPickerComplete} />
          </div>
      </dialog>
      <div className="flex-row">
        <div className="relative">
          <PostCanvas className="round-content rounded-tl-none rounded-tr-none" ref={setCanvas} />
          <div className={
            "absolute w-full h-full top-0 flex flex-row items-center justify-center " +
            "text-white text-center pointer-events-none " +
            (state.art.blots.length === 0 && !state.sel.primaryBlot ? "" : "invisible")
          }>Click and drag to draw!</div>
        </div>
        <Controls
          state={state}
          onSwatchClick={onSwatchClick}
          onColorClick={onColorClick}
          onAddColorClick={onAddColorClick}
          onPostClick={onPostClick}
          disabled={disabledControls} />
      </div>
    </>
  );
};
