/**
 * Analytics privacy policy — single source of truth.
 *
 * iKrypt's decryption key lives in the URL fragment (`/s/{id}#k={key}`).
 * Analytics scripts can receive location.href (including its fragment), so
 * event URLs must be filtered before sending to Vercel.
 *
 * Policy:
 *  1. Only the homepage and explicit public marketing routes can report
 *     cookie-free Vercel Web Analytics page views. The homepage hosts the
 *     secret creation form; Vercel must receive neither its contents nor keys.
 *  2. `redactAnalyticsUrl(url)` removes EVERY query string and URL fragment,
 *     and rejects all non-allow-listed paths, including /sent and /s/[id].
 *  3. Scripts may persist after SPA navigation, so beforeSend must also filter
 *     events from a homepage visit that navigates to a secret page.
 *
 * Adding analytics to / trades away a script-free creation page in exchange
 * for anonymous visitor counts. Never add form values or key-bearing URLs to
 * custom events. The confirmation/reveal pages remain excluded.
 */

// Sensitive routes, including the homepage creation form. Only / has a
// narrowly scoped exception for redacted, anonymous page-view measurement.
const SECRET_ROUTE_PATTERNS: RegExp[] = [/^\/$/, /^\/sent\/?$/, /^\/s(\/|$)/, /^\/api(\/|$)/];

// Only these paths may emit analytics. New pages must be opted in explicitly.
const ANALYTICS_ALLOWED_PATTERNS: RegExp[] = [
  /^\/$/,
  /^\/about\/?$/,
  /^\/security\/?$/,
  /^\/privacy\/?$/,
  /^\/terms\/?$/,
  /^\/contact\/?$/,
  /^\/blog(\/[a-z0-9-]+)?\/?$/,
  /^\/share-password-securely\/?$/,
  /^\/send-api-key-securely\/?$/,
  /^\/share-env-file-securely\/?$/,
  /^\/one-time-secret-link\/?$/,
];

export function isSecretRoute(pathname: string): boolean {
  return SECRET_ROUTE_PATTERNS.some((re) => re.test(pathname));
}

export function shouldLoadAnalytics(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  // The homepage allows only redacted page-view measurement; /sent and /s
  // remain excluded even when reached through client-side navigation.
  if (pathname !== '/' && isSecretRoute(pathname)) return false;
  return ANALYTICS_ALLOWED_PATTERNS.some((re) => re.test(pathname));
}

/**
 * Returns a redacted URL safe to send to analytics, or null if the event
 * must be dropped. Never throws: on any parsing problem the event is dropped.
 */
export function redactAnalyticsUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    // Re-check the destination here: analytics scripts stay in memory during
    // client-side navigation, even when SiteAnalytics stops rendering them.
    if (!shouldLoadAnalytics(url.pathname)) return null;
    url.hash = '';
    url.search = '';
    return url.toString();
  } catch {
    return null;
  }
}
