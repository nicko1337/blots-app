import { APPVIEW_SERVICE_ID, OAUTH_CLIENT_METADATA_PATHNAME, SIGNIN_CALLBACK_PATHNAME } from "./consts";
import env from "./env";

export function getOauthClientMetadata(origin: string) {
  const redirectUri = `${origin}${SIGNIN_CALLBACK_PATHNAME}`;
  const scope =
    "atproto repo:app.blots.actor.profile repo:app.blots.work.post " +
    `rpc:app.blots.gallery.listGlobalGallery?aud=${env.prod ? `${env.prod.appviewDid}#${APPVIEW_SERVICE_ID}` : "*"}`;

  return {
    "client_id":
      env.dev ?
        `http://localhost?redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}` :
        `${origin}${OAUTH_CLIENT_METADATA_PATHNAME}`,
    "client_name": "Blots",
    "client_uri": origin,
    // "logo_uri": "https://my-app.com/logo.png",
    // "tos_uri": "https://my-app.com/tos",
    // "policy_uri": "https://my-app.com/policy",
    "redirect_uris": [ redirectUri ],
    scope,
    "grant_types": [ "authorization_code", "refresh_token" ],
    "response_types": [ "code" ],
    "token_endpoint_auth_method": "none",
    "application_type": "web",
    "dpop_bound_access_tokens": true,
  };
};
