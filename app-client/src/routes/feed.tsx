import Post from "~/components/feed/Post";
import { useClientContext } from "~/contexts/client";
import { listGlobalGallery } from "~/lexicons/app/blots/gallery";
import styles from "./feed.module.css";
import React, { useEffect, useState } from "react";
import Composer from "~/components/composer/Composer";
import { useNavigate } from "react-router";

export default function Feed() {
  const [ galleryView, setGalleryView ] = useState<listGlobalGallery.GalleryView|undefined>();
  const [ composerDialog, setComposerDialog ] = useState<HTMLDialogElement|null>(null);
  const [ composerKey, setComposerKey ] = useState<number>(0); // To completely reset the composer every time the modal closes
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
    // TODO this should check if there's actually unfinished work, like the composer does on page exit
    if(!confirm("Are you sure you'd like to quit drawing? Your work will not be saved.")) {
      event.preventDefault();
    }
  }

  return (
    <main>
      <dialog
        ref={setComposerDialog}
        id="composer-dialog"
        className="m-auto fixed round-content themed"
        onClick={onComposerDialogClickEvent}
        onCancel={onComposerDialogCancelEvent}
        onClose={() => setComposerKey(composerKey + 1)}>
          <Composer canvasWidth="500px" isParentRounded={true} key={composerKey}></Composer>
      </dialog>
      <div className={styles.scrollable}>
        <h1>Blots</h1>
        { galleryView && galleryView.gallery.map(v => <Post view={v} key={v.content.at.uri}></Post>) }
      </div>
      <button className="button fixed right-4 bottom-4" onClick={onDrawButtonClickEvent} disabled={!composerDialog}>Draw!</button>
    </main>
  );
};
