import { getClientMetadata } from "../clientMetadata";
import env from "../env";

export async function loader() {
  return new Response(JSON.stringify(getClientMetadata(env.clientOrigin)), {
    headers: { "Content-Type": "application/json" }
  });
};
