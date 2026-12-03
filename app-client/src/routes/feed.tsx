import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Composer from "~/components/composer/Composer";
import Post from "~/components/feed/Post";
import { useClientContext } from "~/contexts/client";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import ArtParser from "~/core/data/parse/viz/art";
import { getDefaultProfileHead } from "~/core/data/randomProfile";

export default function Feed() {
  const [ galleryView, setGalleryView ] = useState<listGlobalGallery.GalleryView|undefined>();
  const [ composerKey, setComposerKey ] = useState<number>(0); // To completely reset the composer every time the modal closes
  const composerDialog = useRef<HTMLDialogElement>(null);
  const isDirty = useRef<boolean>(false);
  const client = useClientContext();
  const nav = useNavigate();

  useEffect(() => {
    client.app?.call(listGlobalGallery, { })
      .then(res => {
        listGlobalGallery.galleryView.check(res);
        return res;
      })
      .then(async gv => {
        // Generate default profile pictures
        // TODO use cache? And maybe dedupe heads by author

        const artParser = new ArtParser();

        for(const pv of gv.gallery) {
          if(!pv.author.head) {
            const art = await getDefaultProfileHead(pv.author.id);
            pv.author.head = artParser.serialize(art);
          }
        }

        return gv;
      })
      .then(setGalleryView)
      .catch(console.error);
  }, [ client.app ]);

  function onDrawButtonClickEvent(event: React.MouseEvent): void {
    if(client.session) {
      composerDialog.current?.showModal();
    } else {
      nav("/sign-in"); // TODO pass state to return to composer?
    }
  }

  function onComposerComplete(post: any): void {
    composerDialog.current?.close(); // Don't request a close -- we don't want a confirm screen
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
        { galleryView && galleryView.gallery.map(v => <Post view={v} key={v.content.at.uri}></Post>) }
      </div>
      <div className="sticky flex flex-col items-end bottom-2 m-2">
        <button className="text-xl aspect-square !rounded-full" onClick={onDrawButtonClickEvent} disabled={!composerDialog}>Draw!</button>
      </div>
    </main>
  );
};
