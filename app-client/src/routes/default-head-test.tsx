import React, { useEffect, useRef, useState } from "react";
import ArtworkCanvas from "~/components/shared/art/ArtworkCanvas";
import { useClientContext } from "~/contexts/client";
import Art from "~/core/data/immutable/viz/Art";
import { getDefaultProfileHead } from "~/core/data/randomProfile";

export default function DefaultHeadTest() {
  const client = useClientContext();
  const [ did, setDid ] = useState<string>("");
  const [ art, setArt ] = useState<Art>(Art.from());
  const didInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if(!client.session) {
      return;
    }

    const { did } = client.session;
    setDid(did);

    if(didInputRef.current) {
      didInputRef.current.value = client.session.did;
    }
  }, [ client.session?.did ]);

  useEffect(() => {
    getDefaultProfileHead(did)
      .then(art => { console.log(art); return art; })
      .then(setArt)
      .catch(alert);
  }, [ did ]);

  function onDidInputEvent(event: React.InputEvent<HTMLInputElement>): void {
    console.log(event.currentTarget.value);
    setDid(event.currentTarget.value);
  }

  return (
    <main>
      <h1>Profile head tester</h1>
      <input ref={didInputRef} id="did" type="text" placeholder="did:web:example.com" onInput={onDidInputEvent}></input>
      <div style={{ maxWidth: "500px" }}>
        <ArtworkCanvas art={art}></ArtworkCanvas>
      </div>
    </main>
  );
};
