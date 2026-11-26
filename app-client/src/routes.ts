import {
  type RouteConfig,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),

  route("home", "routes/feed.tsx"),
  route("sign-in", "routes/sign-in/index.tsx"),
  route("sign-in/callback", "routes/sign-in/callback.tsx"),
  route("profile/:id/post/:rkey", "routes/profile/post.tsx"),

  route("login-test", "routes/home.tsx"),
  route("composer-test", "routes/composer.tsx"),
] satisfies RouteConfig;
