/** The hosts that are this machine, as a page's address or a request's Host names them. */
export const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

/**
 * A page served from this machine, or one of the origins named with --allow-origin. Notes from any
 * other site are taken too unless localpin runs with --local-only, and each says which site it is.
 */
export function isLocalOrigin(origin, extra = []) {
  if (!origin) return false;
  if (extra.includes(origin)) return true;
  try {
    const url = new URL(origin);
    return (url.protocol === "http:" || url.protocol === "https:") && LOCAL_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}
