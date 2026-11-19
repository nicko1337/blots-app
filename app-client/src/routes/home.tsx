import React, { useEffect, useState } from "react";
import { useAuthContext, type AuthClient } from "~/contexts/client/authContext";
import * as com from "../lexicons/com";
import "./home.css";

export default function Home() {
  const [ isInitialized, setIsInitialized ] = useState<boolean>(false);
  const authClient = useAuthContext();

  function onFormSubmitEvent(event: React.SubmitEvent, authClient: AuthClient) {
    event.preventDefault();

    const fd = new FormData(event.target);
    const un = fd.get("username");

    if(typeof un !== "string") {
      return;
    }

    authClient.signIn?.(un)
      .catch(err => alert(err + "\nfrom authClient.signIn"));
  }

  function alertCommit(authClient: AuthClient): void {
    authClient.pds?.call(com.atproto.sync.getLatestCommit, {
      did: authClient.session.did,
    })
      .then(({ rev }) => alert(`Last revision: ${rev}`))
  }

  function signOut(authClient: AuthClient): void {
    authClient.session?.signOut()
      .catch(err => alert(err + "\nfrom authClient.session.signOut"));
  }

  useEffect(() => {
    authClient.init?.()
      .catch(err => alert(err + "\nfrom authClient.init"))
      .finally(() => setIsInitialized(true));
  }, [ authClient.state !== "unavailable" ]);

  return (
    <main>
      { !isInitialized ? (
        <>Loading...</>
      ) : (
        <>
          <h1>Test app</h1>
          { authClient.session && (
            <>
              <h2>Session</h2>
              <div>Logged in as: {authClient.session.did}</div>
              <div>
                <button onClick={() => alertCommit(authClient)}>Alert commit</button>
              </div>
              <div>
                <button onClick={() => signOut(authClient)}>Log out</button>
              </div>
            </>
          )}
          <>
            <h2>Log in</h2>
            <form onSubmit={evt => onFormSubmitEvent(evt, authClient)}>
              <input type="text" name="username" placeholder="example.selfhosted.social" required></input>
              <input type="submit"></input>
            </form>
          </>
        </>
      )}
    </main>
  );
};
