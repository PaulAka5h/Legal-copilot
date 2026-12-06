import "server-only";

import { headers } from "next/headers";

export async function requestOrigin(): Promise<string> {
  const store = await headers();
  return (
    store.get("origin") ??
    process.env.APP_ORIGIN ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}
