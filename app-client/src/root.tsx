import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import ClientProvider, { type Client } from "./contexts/client";
import { profile } from "./lexicons/app/blots/actor";
import { XrpcResponseError, type DatetimeString } from "@atproto/lex";
import { getDefaultProfileHead } from "./core/data/randomProfile";
import ArtParser from "./core/data/parse/viz/art";

export const links: Route.LinksFunction = () => [ ];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return (
    <p>Loadin'!...</p>
  );
}

export default function App() {
  async function onSignIn(client: Client & { pds: Exclude<Client['pds'], undefined> }): Promise<void> {
    try {
      await client.pds.get(profile);
      return;
    } catch(err) {
      if(!(err instanceof XrpcResponseError) || err.error !== "RecordNotFound") {
        throw err;
      }
    }

    const art = await getDefaultProfileHead(client.session.did);
    const head = new ArtParser().serialize(art);

    // Record does not exist
    const record: profile.Main = {
      $type: "app.blots.actor.profile",
      head,
      createdAt: new Date().toISOString() as DatetimeString,
      // No updatedAt because we haven't yet updated the profile
      // TODO provider?
    };
    console.log("Creating profile:", record);
    profile.main.check(record);

    return client.pds.create(profile, record)
      .then(() => undefined)
      .catch(err => {
        console.error(err);
        return undefined; // Don't reject the promise even if an error occurred
      });
  }

  return (
    <ClientProvider onSignIn={onSignIn}>
      <Outlet />
    </ClientProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
