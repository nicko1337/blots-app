import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Composer, { type LivePost } from "~/components/composer/Composer";
import Post from "~/components/feed/Post";
import { useClientContext } from "~/contexts/client";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import ArtParser from "~/core/data/parse/viz/art";
import { getDefaultProfileHead } from "~/core/data/randomProfile";
import TextItem from "~/components/feed/TextItem";
import { getActor } from "~/lexicons/app/blots/actor";
import type { PostView } from "~/lexicons/app/blots/gallery/listGlobalGallery.defs";
import type { AtUriString } from "@atproto/lex";

const FEED_RETRY_MS =  1_000;

type FeedState = {
  state: "ready" | "loading" | "done",
  gallery?: listGlobalGallery.PostView[],
  galleryKeys: Set<string>,
  cursor?: string, // Undefined on initial load or once completely done,
  nextTryAt?: number, // via performance.now(); unset on init or after success
};

export default function Home() {
  const [ composerKey, setComposerKey ] = useState<number>(0); // To completely reset the composer every time the modal closes
  const [ loaderElem, setLoaderElem ] = useState<HTMLDivElement|null>(null);
  const [ feedState, setFeedStateUnsafe ] = useState<FeedState>({
    state: "loading",
    galleryKeys: new Set(),
  });
  const feedStateController = useRef<AbortController|null>(null);
  const composerDialog = useRef<HTMLDialogElement>(null);
  const isDirty = useRef<boolean>(false);
  const client = useClientContext();
  const nav = useNavigate();

  useEffect(() => {
    refreshFeed(feedState, true);
  }, [ client.app ]);

  useEffect(() => {
    if(!loaderElem || feedState.state !== "ready" || feedState.cursor === undefined) {
      return;
    }

    const obs = new IntersectionObserver(onIntersect);
    obs.observe(loaderElem);

    return () => {
      obs.disconnect();
    }

    function onIntersect(entries: IntersectionObserverEntry[], obs: IntersectionObserver): void {
      let isIntersecting: boolean = false;

      for(let i = 0; i < entries.length && !isIntersecting; i++) {
        isIntersecting = entries[i].isIntersecting;
      }

      if(!isIntersecting) {
        return;
      }

      refreshFeed(feedState);
    }
  }, [ feedState, loaderElem ]);

  function setFeedState(state: FeedState, controller: AbortController|null): void {
    if(feedStateController.current !== controller) {
      throw new Error("Cannot set the feed state when it is not controlled!");
    }

    controller?.signal.throwIfAborted();
    setFeedStateUnsafe(state);
  }

  function setFeedStateController(controller: AbortController): void {
    if(feedStateController.current !== controller) {
      feedStateController.current?.abort();
    }

    feedStateController.current = controller;
  }

  function removeFeedStateController(): void {
    feedStateController.current?.abort();
    feedStateController.current = null;
  }

  function refreshFeed(feedState: FeedState, clear: boolean = false): void {
    feedState = { ...feedState }; // TODO is this necessary?

    if(feedState.state === "loading") {
      if(clear) {
        removeFeedStateController();
        // Clear copy of state for future actions
        feedState = {
          state: "loading",
          galleryKeys: new Set(),
        };
        // Continue on
      } else {
        return;
      }
    }

    if(!client.app) {
      removeFeedStateController();
      setFeedState(feedState, null);
      return;
    }

    const ac = new AbortController();
    feedState.state = "loading";
    setFeedStateController(ac);
    setFeedState(feedState, ac);

    const now = performance.now();
    let startProm: Promise<void> =
      (feedState.nextTryAt !== undefined && now < feedState.nextTryAt) ?
        new Promise((ms => (resolve => setTimeout(resolve, ms)))(feedState.nextTryAt - now)) :
        Promise.resolve();

    startProm.then(() => client.app.call(listGlobalGallery, {
      cursor: feedState.cursor,
      // limit: 1,
    }))
      .then(res => {
        listGlobalGallery.galleryView.check(res);
        return res;
      })
      .then(async gv => {
        // Generate default profile pictures
        // TODO use cache? And maybe dedupe heads by author

        const artParser = new ArtParser();

        for(let i = 0; i < gv.gallery.length; i++) {
          const pv = gv.gallery[i];

          if(feedState.galleryKeys.has(getKeyForPost(pv))) {
            console.warn("Ignoring duplicate gallery key:", getKeyForPost(pv));
            gv.gallery.splice(i, 1);
            i--;
            continue;
          }

          if(!pv.author.head) {
            const art = await getDefaultProfileHead(pv.author.id);
            pv.author.head = artParser.serialize(art);
          }
        }

        return gv;
      })
      .then(gv => {
        setFeedState({
          state: gv.cursor !== undefined ? "ready" : "done",
          gallery: (feedState.gallery ?? []).concat(gv.gallery),
          galleryKeys: new Set([ ...feedState.galleryKeys, ...gv.gallery.map(p => getKeyForPost(p)) ]),
          cursor: gv.cursor,
        }, ac);
      })
      .catch(err => {
        console.error(err);

        if(ac.signal.aborted) {
          return;
        }

        setFeedState({
          ...feedState,
          state: "ready",
          nextTryAt: performance.now() + FEED_RETRY_MS,
        }, ac);
      });
  }

  function onDrawButtonClickEvent(event: React.MouseEvent): void {
    if(client.session) {
      composerDialog.current?.showModal();
    } else {
      nav("/sign-in"); // TODO pass state to return to composer?
    }
  }

  function onComposerComplete(post: LivePost|null): void {
    composerDialog.current?.close(); // Don't request a close -- we don't want a confirm screen

    if(post && client.session) {
      client.app.call(getActor, { actor: client.session.did })
        .then(av => {
          const pv: PostView = {
            author: av,
            content: {
              at: {
                uri: post.uri as AtUriString,
                cid: post.cid,
              },
              record: post.record,
            }
          };

          removeFeedStateController();
          refreshFeed({
            state: "ready",
            gallery: [ pv ],
            galleryKeys: new Set([ getKeyForPost(pv) ]),
          }, true);
        });
    }
  }

  function onComposerDialogClickEvent(event: React.MouseEvent): void {
    if(event.currentTarget === event.target) {
      composerDialog.current?.requestClose();
    }
  }

  function onComposerDialogCancelEvent(event: React.SyntheticEvent<HTMLDialogElement, Event>): void {
    if(
      event.currentTarget === event.target && isDirty.current &&
      !confirm("Are you sure you'd like to quit drawing? Your work will not be saved.")
    ) {
      event.preventDefault();
    }
  }

  function onComposerDialogCloseEvent(event: React.SyntheticEvent<HTMLDialogElement, Event>): void {
    // The event may be dispatched by the closing of a descendant dialog
    if(event.currentTarget === event.target) {
      resetComposer();
    }
  }

  function resetComposer(): void {
    setComposerKey(composerKey + 1);
    isDirty.current = false;
  }

  function getKeyForPost(pv: listGlobalGallery.PostView): string {
    return pv.content.at.uri;
  }

  return (
    <main>
      <dialog
        ref={composerDialog}
        id="composer-dialog"
        className="touch-none w-full max-w-lg m-auto bg-transparent [&::backdrop]:bg-bg [&::backdrop]:opacity-25"
        onClick={onComposerDialogClickEvent}
        onCancel={onComposerDialogCancelEvent}
        onClose={onComposerDialogCloseEvent}>
          <div className="themed round-content bordered-content overflow-hidden m-4">
            <Composer key={composerKey} isDirty={isDirty} onComplete={onComposerComplete}></Composer>
          </div>
      </dialog>
      <div className="w-full max-w-xl mx-auto min-h-dvh [&>*]:m-4">
        <h1>Blots</h1>
        {
          feedState.gallery ?
            <>
              { feedState.gallery.map(v => <Post view={v} key={getKeyForPost(v)}></Post>) }
              {
                feedState.state !== "done" ?
                  <TextItem ref={setLoaderElem}>Loading...</TextItem> :
                  <TextItem>That's all of 'em!</TextItem>
              }
            </> :
            (
              feedState.state === "loading" ?
                <p>Loading...</p> :
                <p>Sorry, something went wrong. Please refresh.</p>
            )
        }
      </div>
      <div className="sticky flex flex-col items-end bottom-2 m-2">
        <button className="text-xl aspect-square !rounded-full" onClick={onDrawButtonClickEvent} disabled={!composerDialog}>Draw!</button>
      </div>
    </main>
  );
};
