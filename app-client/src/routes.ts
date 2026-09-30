import {
  type RouteConfig,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),

  route("composer-test", "routes/composer.tsx"),
  route("feed-test", "routes/feed.tsx"),
] satisfies RouteConfig;
