import {
  type RouteConfig,
  index,
  route,
} from "@react-router/dev/routes";
import { OAUTH_CLIENT_METADATA_PATHNAME, SIGNIN_CALLBACK_PATHNAME } from "./consts";

export default [
  index("routes/index.tsx"),

  route(OAUTH_CLIENT_METADATA_PATHNAME, "routes/oauth-client-metadata.tsx"),

  route("/home", "routes/home.tsx"),
  route("/sign-in", "routes/sign-in/index.tsx"),
  route(SIGNIN_CALLBACK_PATHNAME, "routes/sign-in/callback.tsx"),
  // route("/profile/:id/post/:rkey", "routes/profile/post.tsx"),

  route("/login-test", "routes/login-test.tsx"),
  route("/composer-test", "routes/composer-test.tsx"),
  route("/default-head-test", "routes/default-head-test.tsx"),
] satisfies RouteConfig;
