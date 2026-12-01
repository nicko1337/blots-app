import { Client as LexClient } from "@atproto/lex";
import { AtprotoDohHandleResolver, BrowserOAuthClient, OAuthSession } from "@atproto/oauth-client-browser";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { getOauthClientMetadata } from "~/oauthClientMetadata";
import { APPVIEW_SERVICE_ID, SIGNIN_CALLBACK_PATHNAME } from "~/consts";
import env from "~/env";

let browserClient: BrowserOAuthClient|undefined;
// Use the same promise or else dev mode will try to init twice and not get a good result the second time
let browserClientInitPromise: ReturnType<BrowserOAuthClient['init']>|undefined;

function getBrowserClient(): BrowserOAuthClient {
  if(!browserClient) {
    /* The BrowserOAuthClient constructor uses indexedDB, so don't run it at the
     * module level or else it'll run on the server. */
    browserClient = new BrowserOAuthClient({
      clientMetadata: getOauthClientMetadata(env.clientOrigin) as any,
      handleResolver: new AtprotoDohHandleResolver({ dohEndpoint: "https://dns.google/resolve" }),
    });
  }

  return browserClient;
}

type BaseClient = {
  state: string,
  session?: OAuthSession,
  app?: LexClient, // Authed when signed in, unauthed otherwise
  pds?: LexClient,
  signIn?: (id: string) => Promise<Client>,
  signOut?: () => Promise<Client>,
};
type BaseClientKeys = Exclude<keyof BaseClient, "state">; // Keys that vary between client types

type ClientType<State extends String, With extends keyof BaseClient> =
  { state: State } &
  { [K in With]-?: Exclude<BaseClient[K], undefined> } &
  { [K in Exclude<BaseClientKeys, With>]+?: never };

type UnavailableClient = ClientType<"unavailable", never>;
type ReadyClient = ClientType<"ready", "signIn" | "app">;
type LoadingClient = ClientType<"loading", "app">;
type SuccessClient = ClientType<"success", "session" | "app" | "pds" | "signOut">;
export type Client = UnavailableClient | ReadyClient | LoadingClient | SuccessClient;

const ClientContext = createContext<Client>({ state: "unavailable" });

type ClientProviderProps = {
  children: ReactNode,
  onSignIn?: (client: SuccessClient) => Promise<any>,
};

export default function ClientProvider({ children, onSignIn }: ClientProviderProps) {
  const [ client, setClient ] = useState<Client>({ state: "unavailable" });
  const nav = useNavigate();

  useEffect(() => {
    const browserClient = getBrowserClient();
    const unauthedAppClient = new LexClient(env.appviewOrigin);
    const readyClient: ReadyClient = {
      state: "ready",
      app: unauthedAppClient,
      signIn,
    };

    if(window.location.pathname === SIGNIN_CALLBACK_PATHNAME) { // Kinda jank, but only renders once
      let state: string|null = null;

      /* Don't use initCallback in case the user manually navigates here. The callback could
       * send them to the homepage with no session even if they're already logged in. */
      browserClientInitPromise ??= browserClient.init();
      transitionAuthValue(browserClientInitPromise.then(r => {
        if(r && r.state) {
          state = r.state;
        }

        return r?.session;
      }))
        .then(client => client.state === "success" && onSignIn ? onSignIn(client) : undefined)
        .finally(() => {
          if(!state || !state.startsWith("/") || state.startsWith("//")) {
            console.warn(`Invalid state: ${JSON.stringify(state)}`);
            state = "/";
          }

          if(!(new URLSearchParams(window.location.search).has("debug"))) {
            nav(state, { replace: true });
          }
        });
    } else {
      browserClientInitPromise ??= browserClient.initRestore();
      transitionAuthValue(browserClientInitPromise.then(r => r?.session));
    }

    async function signIn(id: string): Promise<Client> {
      return transitionAuthValue(browserClient.signIn(id));
    }

    async function transitionAuthValue(prom: Promise<OAuthSession|undefined>): Promise<Client> {
      setClient({ state: "loading", app: unauthedAppClient });
      let value: Client = readyClient;

      try {
        value = getAuthValueBySession(await prom);
      } catch(err) {
        console.error("Error transitioning auth:", err);
      }

      setClient(value);
      return value;
    }

    function getAuthValueBySession(session: OAuthSession|undefined): Client {
      if(!session) {
        return readyClient;
      }

      let appClient: LexClient;

      if(!env.dev) {
        appClient = new LexClient(session, { service: `${env.prod!.appviewDid}#${APPVIEW_SERVICE_ID}` });
      } else {
        appClient = new LexClient({ service: env.appviewOrigin, headers: { "Blots-Did": session.did } });
      }

      return {
        state: "success",
        session,
        app: appClient,
        pds: new LexClient(session),
        async signOut() {
          try {
            await this.session!.signOut();
          } catch(err) {
            console.error("Could not sign out:", err);
          } finally {
            const newClient = readyClient;
            setClient(newClient);
            return newClient;
          }
        },
      };
    }
  }, [ ]);

  return (
    <ClientContext.Provider value={client}>
      {children}
    </ClientContext.Provider>
  );
};

export function useClientContext(): Client {
  return useContext(ClientContext);
};
