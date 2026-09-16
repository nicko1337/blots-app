"use client";

import {
  AtprotoDohHandleResolver,
  BrowserOAuthClient
} from "@atproto/oauth-client-browser"
import React, { useEffect, useState } from "react";

type LoginResult = {
  result: Awaited<ReturnType<typeof BrowserOAuthClient.prototype.init>>
} | undefined;

export default function Home() {
  const [ client, setClient ] = useState<BrowserOAuthClient | null>(null);
  const [ loginResult, setLoginResult ] = useState<LoginResult>(undefined);

  useEffect(() => {
    const client = new BrowserOAuthClient({
      clientMetadata: {
        "scope": "atproto",
        "redirect_uris": [ "http://127.0.0.1" ],
        "client_id": "http://localhost",
        "client_name": "Test app",
        "response_types": [ "code" ],
        "grant_types": [ "authorization_code", "refresh_token" ],
        "token_endpoint_auth_method": "none",
        "application_type": "native",
        "dpop_bound_access_tokens": true
      },
      handleResolver: new AtprotoDohHandleResolver({ dohEndpoint: "https://dns.google/resolve" }),
    });

    setClient(client);
    client.init()
      .then(result => setLoginResult({ result }))
      .catch(err => alert(err + "\nfrom client.init"));
  }, [ ]);

  function onFormSubmitEvent(event: React.SubmitEvent) {
    event.preventDefault();
    
    const fd = new FormData(event.target);
    const un = fd.get("username");

    if(typeof un !== "string") {
      return;
    }

    client!.signIn(un)
      .catch(err => alert(err + "\nfrom client.signIn"));
  }

  function onLogOutButtonClickEvent(event: React.MouseEvent) {
    loginResult!.result!.session.signOut()
      .then(() => setLoginResult({ result: undefined }));
  }

  return (
    <main>
      { !loginResult ? (
        <>Loading...</>
      ) : (
        <>
          <h1>Test app</h1>
          { loginResult.result && (
            <>
              <h2>Session</h2>
              <div>Logged in as: {loginResult.result.session.did}</div>
              <div>
                <button onClick={onLogOutButtonClickEvent}>Log out</button>
              </div>
            </>
          )}
          <>
            <h2>Log in</h2>
            <form onSubmit={onFormSubmitEvent}>
              <input type="text" name="username" placeholder="example.selfhosted.social" required></input>
              <input type="submit"></input>
            </form>
          </>
        </>
      )}
    </main>
  );
}
