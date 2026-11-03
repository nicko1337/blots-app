import express from "express";
import { LexiconDoc } from "@atproto/lexicon";
import { createServer } from "@atproto/xrpc-server";
import lex_app_blots_math_float from "../lexicons/app/blots/math/float.json";
import lex_app_blots_viz_art from "../lexicons/app/blots/viz/art.json";
import lex_app_blots_viz_color from "../lexicons/app/blots/viz/color.json";
import lex_app_blots_viz_shape from "../lexicons/app/blots/viz/shape.json";
import lex_app_blots_work_getGallery from "../lexicons/app/blots/work/getGallery.json";
import lex_app_blots_work_post from "../lexicons/app/blots/work/post.json";
import lex_app_blots_work_ref from "../lexicons/app/blots/work/ref.json";
import lex_com_atproto_repo_strongRef from "../lexicons/com/atproto/repo/strongRef.json";
import getGallery from "./api/app/blots/work/getGallery";

const PORT = parseInt(process.env.APPVIEW_PORT ?? "3000", 10);

const server = createServer([
  lex_app_blots_math_float,
  lex_app_blots_viz_art,
  lex_app_blots_viz_color,
  lex_app_blots_viz_shape,
  lex_app_blots_work_getGallery,
  lex_app_blots_work_post,
  lex_app_blots_work_ref,
  lex_com_atproto_repo_strongRef,
] as LexiconDoc[]);
server.method("app.blots.work.getGallery", getGallery);

const expressApp = express();
expressApp.use(server.router);
expressApp.listen(PORT);

console.log(`Listening on port ${PORT}`);
