import * as xrpc from "@atproto/xrpc-server";
import express from "express";

export default function getGallery(ctx: {
  // auth: xrpc.HandlerAuth | undefined
  params: xrpc.Params
  input: xrpc.Input
  req: express.Request
  res: express.Response
}) {
  return {
    encoding: 'application/json',
    body: {
      gallery: [ ]
    }
  };
};
