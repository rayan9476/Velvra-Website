import { createClient } from "next-sanity";
import { projectId, dataset, apiVersion } from "./client";

if (typeof window !== "undefined") {
  throw new Error("Sanity writeClient must only be used on the server. Never import it in client components.");
}

const writeToken = process.env.SANITY_API_WRITE_TOKEN || "";

/**
 * Server-only authenticated Sanity client with mutation privileges.
 * NEVER import this file in client-side components.
 */
export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: writeToken,
});
