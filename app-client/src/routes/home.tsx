import {
  AtprotoDohHandleResolver,
  BrowserOAuthClient,
} from "@atproto/oauth-client-browser";
import { Client as LexClient } from "@atproto/lex";
import * as com from "../lexicons/com";
import React, { useEffect, useRef, useState } from "react";
import "./home.css";

type LoginResult = {
  result: Awaited<ReturnType<typeof BrowserOAuthClient.prototype.init>>
} | undefined;

export default function Home() {
  const [ oauthClient, setOauthClient ] = useState<BrowserOAuthClient | null>(null);
  const [ loginResult, setLoginResult ] = useState<LoginResult>(undefined);

  let lexClient = useRef<LexClient | null>(null);

  useEffect(() => {
    const client = new BrowserOAuthClient({
      clientMetadata: {
        "scope": "atproto transition:generic",
        "redirect_uris": [ "http://127.0.0.1" ],
        "client_id": "http://localhost?scope=atproto%20transition:generic",
        "client_name": "Test app",
        "response_types": [ "code" ],
        "grant_types": [ "authorization_code", "refresh_token" ],
        "token_endpoint_auth_method": "none",
        "application_type": "native",
        "dpop_bound_access_tokens": true
      },
      handleResolver: new AtprotoDohHandleResolver({ dohEndpoint: "https://dns.google/resolve" }),
    });

    setOauthClient(client);
    client.init()
      .then(result => setLoginResult({ result }))
      .catch(err => alert(err + "\nfrom oauthClient.init"));
  }, [ ]);

  useEffect(() => {
    if(loginResult && loginResult.result) {
      lexClient.current = new LexClient(loginResult.result.session);
    }
  }, [ loginResult ]);

  function onFormSubmitEvent(event: React.SubmitEvent) {
    event.preventDefault();
    
    const fd = new FormData(event.target);
    const un = fd.get("username");

    if(typeof un !== "string") {
      return;
    }

    oauthClient!.signIn(un)
      .catch(err => alert(err + "\nfrom oauthClient.signIn"));
  }

  function onAlertCommitButtonClickEvent(event: React.MouseEvent) {
    lexClient.current!.call(com.atproto.sync.getLatestCommit, {
      did: loginResult!.result!.session.did
    })
      .then(({ rev }) => alert(`Last revision: ${rev}`))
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
                <button onClick={onAlertCommitButtonClickEvent}>Alert commit</button>
              </div>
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
};
