import { getOauthClientMetadata } from "../oauthClientMetadata";
import env from "../env";

export async function loader() {
  return new Response(JSON.stringify(getOauthClientMetadata(env.clientOrigin)), {
    headers: { "Content-Type": "application/json" }
  });
};
