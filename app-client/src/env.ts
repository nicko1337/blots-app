export default Object.freeze({
  dev: !import.meta.env.DEV ? undefined : {
    localAppviewOrigin: import.meta.env.VITE_LOCAL_APPVIEW_ORIGIN ?? "http://localhost:3000",
  },
  appviewService: import.meta.env.VITE_APPVIEW_DID as `did:${string}:${string}`,
});
