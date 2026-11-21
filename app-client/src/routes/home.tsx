import React from "react";
import { useClientContext, type Client } from "~/contexts/client";
import * as com from "../lexicons/com";
import "./home.css";

export default function Home() {
  const authClient = useClientContext();

  function onFormSubmitEvent(event: React.SubmitEvent, authClient: Client) {
    event.preventDefault();

    const fd = new FormData(event.target);
    const un = fd.get("username");

    if(typeof un !== "string") {
      return;
    }

    authClient.signIn?.(un)
      .catch(err => alert(err + "\nfrom authClient.signIn"));
  }

  function alertCommit(authClient: Client): void {
    authClient.pds?.call(com.atproto.sync.getLatestCommit, {
      did: authClient.session.did,
    })
      .then(({ rev }) => alert(`Last revision: ${rev}`))
  }

  function signOut(authClient: Client): void {
    authClient.signOut?.()
      .catch(err => alert(err + "\nfrom authClient.signOut"));
  }

  return (
    <main>
      { authClient.state === "loading" ? (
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
