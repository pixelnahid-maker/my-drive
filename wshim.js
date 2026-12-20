/* GramJS decides "browser or Node" by looking for `window`. Web Workers have none, so give it one BEFORE telegram is imported. */
if (typeof globalThis.window === "undefined") globalThis.window = globalThis;
