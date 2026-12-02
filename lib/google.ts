import { auth0 } from '@/lib/auth0'
import { getGoogleConnection } from '@/lib/google-connect'

export { getGoogleConnection, hostConnectAccountHref } from '@/lib/google-connect'

export async function isGoogleConnected(): Promise<boolean> {
  try {
    await auth0.getAccessTokenForConnection({ connection: getGoogleConnection() })
    return true
  } catch {
    return false
  }
}

export async function getGoogleAccessToken(): Promise<string | null> {
  try {
    const { token } = await auth0.getAccessTokenForConnection({
      connection: getGoogleConnection(),
    })
    return token ?? null
  } catch {
    return null
  }
}
