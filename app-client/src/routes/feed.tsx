import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Composer from "~/components/composer/Composer";
import Post from "~/components/feed/Post";
import { useClientContext } from "~/contexts/client";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import styles from "./feed.module.css";

export default function Feed() {
  const [ galleryView, setGalleryView ] = useState<listGlobalGallery.GalleryView|undefined>();
  const [ composerDialog, setComposerDialog ] = useState<HTMLDialogElement|null>(null);
  const [ composerKey, setComposerKey ] = useState<number>(0); // To completely reset the composer every time the modal closes
  const isDirty = useRef<boolean>(false);
  const authClient = useClientContext();
  const nav = useNavigate();

  useEffect(() => {
    authClient.app?.call(listGlobalGallery, { })
      .then(res => {
        listGlobalGallery.galleryView.check(res);
        setGalleryView(res);
      })
      .catch(console.error);
  }, [ authClient.app ]);

  function onDrawButtonClickEvent(event: React.MouseEvent): void {
    if(authClient.session) {
      composerDialog?.showModal();
    } else {
      nav("/sign-in"); // TODO pass state to return to composer?
    }
  }

  function onComposerDialogClickEvent(event: React.MouseEvent): void {
    if(event.currentTarget === event.target) {
      composerDialog?.requestClose();
    }
  }

  function onComposerDialogCancelEvent(event: React.SyntheticEvent<HTMLDialogElement, Event>): void {
    if(isDirty.current && !confirm("Are you sure you'd like to quit drawing? Your work will not be saved.")) {
      event.preventDefault();
    }
  }

  function resetComposer(): void {
    setComposerKey(composerKey + 1);
    isDirty.current = false;
  }

  return (
    <main>
      <dialog
        ref={setComposerDialog}
        id="composer-dialog"
        className="m-auto round-content themed"
        onClick={onComposerDialogClickEvent}
        onCancel={onComposerDialogCancelEvent}
        onClose={() => void resetComposer()}>
          <Composer canvasWidth="500px" isParentRounded={true} key={composerKey} isDirty={isDirty}></Composer>
      </dialog>
      <div className={styles.scrollable}>
        <h1>Blots</h1>
        { galleryView && galleryView.gallery.map(v => <Post view={v} key={v.content.at.uri}></Post>) }
      </div>
      <button className="button fixed right-4 bottom-4" onClick={onDrawButtonClickEvent} disabled={!composerDialog}>Draw!</button>
    </main>
  );
};
