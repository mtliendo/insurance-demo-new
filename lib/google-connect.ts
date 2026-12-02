export const DEFAULT_GOOGLE_CONNECTION = 'google-oauth2'
export const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar'

export function getGoogleConnection(): string {
  return process.env.AUTH0_GOOGLE_CONNECTION?.trim() || DEFAULT_GOOGLE_CONNECTION
}

/** Host-only Token Vault connect. Calendar scope lives here, not on login. */
export function hostConnectAccountHref(
  returnTo = '/settings',
  connection = getGoogleConnection(),
): string {
  const params = new URLSearchParams({
    connection,
    returnTo,
    scopes: GOOGLE_CALENDAR_SCOPE,
  })
  return `/auth/connect?${params.toString()}`
}
