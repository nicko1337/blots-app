import React from "react";
import { XrpcResponseError } from "@atproto/lex";
import { useClientContext, type Client } from "~/contexts/client";
import * as app from "../lexicons/app";
import "./login-test.css";

export default function LoginTest() {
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

  function checkProfile(authClient: Client): void {
    authClient.pds?.get(app.blots.actor.profile)
      .then(value => alert(`Profile revision: ${value.cid ?? "Unknown"}`))
      .catch(err => {
        if(err instanceof XrpcResponseError) {
          if(err.error === "RecordNotFound") {
            alert("No profile");
          } else {
            alert(typeof err.message === "string" ? `${err.error}: ${err.message}` : err.error);
          }
        } else {
          alert(err);
        }
      })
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
                <button onClick={() => checkProfile(authClient)}>Check profile</button>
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
