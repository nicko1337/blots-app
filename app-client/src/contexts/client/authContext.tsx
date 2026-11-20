import { Client as LexClient } from "@atproto/lex";
import { AtprotoDohHandleResolver, BrowserOAuthClient, OAuthSession } from "@atproto/oauth-client-browser";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import env from "~/env";

type With<T, K extends keyof T> = T & { [P in K]-?: T[P] };
type Without<T, K extends keyof T> = T & { [P in K]+?: never };

type BaseClient = {
  state: string,
  session?: OAuthSession,
  app?: LexClient,
  pds?: LexClient,
  init?: () => Promise<boolean>,
  signIn?: (id: string) => Promise<void>,
  signOut?: () => Promise<void>,
};
type ReadyClientKeys = "signIn"; // Init is only for first load
type SuccessClientKeys = "session" | "app" | "pds" | "signOut";
type UnavailableClient = { state: "unavailable" } & Without<BaseClient, ReadyClientKeys | SuccessClientKeys>;
type ReadyClient = { state: "ready" } & With<BaseClient, ReadyClientKeys> & Without<BaseClient, SuccessClientKeys>;
type LoadingClient = { state: "loading" } & Without<BaseClient, ReadyClientKeys | SuccessClientKeys>;
type SuccessClient = { state: "success" } & With<BaseClient, SuccessClientKeys> & Without<BaseClient, ReadyClientKeys>;
export type AuthClient = UnavailableClient | ReadyClient | LoadingClient | SuccessClient;

const AuthContext = createContext<AuthClient>({ state: "unavailable" });

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [ authClient, setAuthClient ] = useState<AuthClient>({ state: "loading" });

  useEffect(() => {
    const baseClient = new BrowserOAuthClient({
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
    const readyClient: ReadyClient = {
      state: "ready",
      signIn,
    };

    setAuthClient({
      ...readyClient,
      init,
    });

    async function signIn(id: string): Promise<void> {
      transitionAuthValue(baseClient.signIn(id));
    }

    async function init(): Promise<boolean> {
      const value = await transitionAuthValue(baseClient.init().then(r => r?.session));
      return value.state === "success";
    }

    async function transitionAuthValue(prom: Promise<OAuthSession|undefined>): Promise<AuthClient> {
      setAuthClient({ state: "loading" });
      let value: AuthClient = readyClient;

      try {
        value = getAuthValueBySession(await prom);
      } catch(err) {
        // Empty
      }

      setAuthClient(value);
      return value;
    }

    function getAuthValueBySession(session: OAuthSession|undefined): AuthClient {
      if(!session) {
        return readyClient;
      }

      let appClient: LexClient;

      if(!env.dev) {
        appClient = new LexClient(session, { service: `${env.appviewService}#blots_appview` });
      } else {
        appClient = new LexClient({ service: env.dev.localAppviewOrigin });
      }

      return {
        state: "success",
        session,
        app: appClient,
        pds: new LexClient(session),
        async signOut() {
          await this.session.signOut();
          setAuthClient(readyClient);
        },
      };
    }
  }, [ ]);

  return (
    <AuthContext.Provider value={authClient}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthContext(): AuthClient {
  return useContext(AuthContext);
};
