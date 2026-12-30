/** Page the visitor was sent to the login from; other origins are ignored. */
export function returnPath(loginUrl: string): string {
  const { origin, searchParams } = new URL(loginUrl)
  const url = URL.parse(searchParams.get('callbackUrl') || '/', origin)
  return url?.origin === origin ? url.pathname.replace(/^\/+/, '/') + url.search : '/' // "//site" would leave this origin
}
