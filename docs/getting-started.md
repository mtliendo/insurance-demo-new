# Getting started with Hero Shield Insurance

This is the customer-zero path for Hero Shield Insurance. Follow it in order and you will prove the important parts of the demo: a signed-in user files a superhero insurance claim with the AI claims assistant, the host writes the appointment to Google Calendar through Auth0 Token Vault, and cancelling the claim requires Client-Initiated Backchannel Authentication (CIBA) email approval.

You have two ways to start:

- **Use the hosted demo** when you only need to validate the user experience.
- **Run it locally** when you want to test the setup the way a customer would.

Do not write real passwords, client secrets, access tokens, refresh tokens, database connection strings, or AI Gateway keys in issues, pull requests, screenshots, or notes. Use the credential store your team already approved. The Auth0 client secret is redacted in the setup screenshots below.

## What success looks like

| Check | Expected result |
| --- | --- |
| Open the app while signed out | The Hero Shield landing page is visible |
| Sign in with the designated admin test user | The user reaches the app through Auth0 Universal Login |
| Open `/settings` as the admin | The Google Calendar card is visible |
| Connect Google Calendar | Google consent completes and `/settings` reports **Connected** |
| File a claim | The assistant asks for missing incident details, summarizes the claim, and waits for submission confirmation |
| Confirm submission | The claim is approved without a CIBA board when the board demo is off |
| Ask for a calendar appointment with a Chicago time | The assistant writes one Google Calendar event through Token Vault and reports the event time in CT |
| Check Google Calendar | The event appears on the connected host calendar at the expected time |
| Ask to cancel the claim | The assistant starts cancel-claim CIBA and tells the user to check email |
| Open the approval email | The request code is `Cancel-claim-#<id>` for the same claim (case-insensitive match with the manifest ID) |
| Review and accept the request | Selecting **Review** in the email and **Accept** on the Auth0 page marks the claim cancelled in the manifest and chat |
| Sign out | The app returns to the signed-out landing page |

Exact assistant wording can vary because the chat is model-driven. QA should validate the behavior, the claim state, the calendar event, and the CIBA result rather than requiring a specific sentence.

## Part 1: Validate the hosted demo

Use this path for a quick QA pass. Use a private browser window if you want a clean session. Open the deployment under test: production, or the Vercel preview URL supplied with the pull request.

Before you start, use the designated admin test user and the designated Google test account. The Google OAuth client is in **Testing** mode. A Google account that is not listed as a test user can fail consent with a Google `403 access_denied` error even when Auth0 is configured correctly.

1. Open the app and confirm that the signed-out Hero Shield landing page is visible.
2. Select **Login** and sign in with the designated admin test user. Admin access is email-based: `admin@focusotter.com` or an `@okta.com` email can open `/settings` and `/host`.
3. Open `/settings`. Confirm that the **Google Calendar** card is visible. If it already says **Connected**, decide whether that is expected for this test user. For a first-run test, have the tenant owner remove the connected account or use a clean test user.
4. Select **Connect Google Calendar**. Complete Google consent with the designated Google test account. If Google returns `403 access_denied`, stop and check whether that exact Google account is listed as a test user on the OAuth consent screen.
5. Return to `/settings` and confirm that the card reports **Connected**.
6. Open `/file-claim`. Describe the test incident, for example: `The Hulk threw my white 2006 Honda Pilot across a downtown parking lot. The car is totaled.`
7. Answer any missing questions about the incident location and damage extent. Confirm that the assistant shows a claim summary and asks whether to submit it.
8. Confirm submission. With the audience board demo off, the claim should move directly to approved. The assistant should not mention a QR code or seated CIBA board.
9. Ask for a calendar event with an explicit America/Chicago time, for example: `Put the claim appointment on my calendar tomorrow at 2 PM CT.` If the assistant asks for a date or time, provide one. Do not accept an invented appointment time.
10. Confirm that the assistant reports one written Google Calendar event, including the title, start and end time in CT, and a link.
11. Open Google Calendar as the same Google account that completed consent. Confirm that the event is on the primary calendar at the expected time. If the user asks for a second event for the same claim, the assistant should say it is already on the calendar instead of writing a duplicate.
12. Return to `/file-claim` and type `cancel my claim`.
13. Confirm that the chat says to check email and the manifest shows cancel CIBA as pending. Open the Asynchronous Approval email for the same signed-in user. The request code should match the manifest as `Cancel-claim-#<id>`.
14. In the email, confirm that `Cancel-claim-#<id>` matches the manifest ID (ignoring case). Select **Review**, then **Accept** on the Auth0 page. Return to the app and wait for the next poll; the chat and manifest should report the claim as cancelled.
15. Sign out and confirm that the app returns to the signed-out landing page.

For a negative check, select **New Chat**, file and confirm a second claim, ask to cancel it, and verify its email code. Select **Review** in the email, then **Decline** on the Auth0 page (or let the request expire). The manifest should show the cancellation as **Denied** while the claim stays **Approved**, and the assistant should not say it was cancelled. Auth0 expiry is about five minutes for this app's `requested_expiry=301`.

If Google consent succeeds but every calendar write fails, stop and check the Google connection scopes, Google API enablement, My Account API permission, refresh token configuration, and MRRT policy in Part 2.

## Part 2: Configure Auth0 and Google from scratch

Use a tenant that supports CIBA email, Token Vault, and Connected Accounts. CIBA email requires a paid Auth0 plan with the Auth0 for AI Agents packaging described in [CONTRIBUTING.md](../CONTRIBUTING.md#auth0-ciba-dashboard). Use the shared `google-oauth2` connection only when the team intentionally shares it across this demo. Do not widen scopes on a connection owned by another demo.

### 1. Register the web application

1. In the Auth0 Dashboard, go to **Applications → Applications → Create Application**.
2. Set **Name** to `Hero Shield Insurance`.
3. Choose **Regular Web Application**.
4. Create it.

![Hero Shield Insurance registered as a Regular Web Application](getting-started/01-applications-after-reset.png)

This is a confidential Next.js application. It is not a single-page application. The client secret stays on the Next.js server and never uses a `NEXT_PUBLIC_` environment variable.

Official reference: [Register Regular Web Applications](https://auth0.com/docs/get-started/auth0-overview/create-applications/regular-web-apps).

### 2. Configure application URLs

Open the application's **URLs** tab. For local development, configure:

| Setting | Local value |
| --- | --- |
| Allowed Callback URLs | `http://localhost:3000/auth/callback` |
| Allowed Logout URLs | `http://localhost:3000` |
| Allowed Web Origins | `http://localhost:3000` |

For a hosted deployment, add the same shapes with the deployment origin. If you use Vercel preview deployments, add the preview URL shape your team uses. Each callback must match the deployed origin exactly and end in `/auth/callback`.

![Auth0 application settings noting that Application URI settings moved to the URLs tab](getting-started/02-app-urls-configured.png)

Save the changes. Auth0 says application changes can take a short time to take effect, so retry once after a brief wait before debugging a brand-new configuration.

### 3. Enable the required grant types

Open **Settings → Advanced Settings → Grant Types**. The demo requires:

- **Authorization Code**
- **Refresh Token**
- **Client Initiated Backchannel Authentication (CIBA)**
- **Token Vault**

![Grant types enabled for Hero Shield Insurance](getting-started/03-app-grant-types.png)

The Token Vault exchange grant is `urn:auth0:params:oauth:grant-type:token-exchange:federated-connection-access-token`. A new Regular Web Application enables **Implicit** and **Client Credentials** by default; untick both, along with **Password**, so only the four grants above remain. The reference screenshot is from a demo tenant and includes grants the demo does not need.

Official references: [Configure Token Vault](https://auth0.com/docs/secure/call-apis-on-users-behalf/token-vault/configure-token-vault) and [Client-Initiated Backchannel Authentication Flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/client-initiated-backchannel-authentication-flow).

### 4. Enable CIBA email

Open the application's **Client-Initiated Backchannel Authentication (CIBA)** notification channel settings and enable **Email**. Guardian Push can be enabled on the tenant, but this demo's cancel-claim path uses email because `cancel_claim` sends `requested_expiry=301`.

![Email enabled as a CIBA notification channel](getting-started/04-app-ciba-email.png)

The signed-in user must have a verified email address. Auth0 sends the cancellation approval to that user, not to a seated board.

### 5. Enable the Asynchronous Approval email template

Go to **Branding → Email Templates** and confirm that **Asynchronous Approval** is enabled. The approval email can use the request URL and binding message supplied by Auth0.

![Asynchronous Approval template enabled](getting-started/08-async-approval-template.png)

Official reference: [Customize email templates](https://auth0.com/docs/customize/email/email-templates/customize-email-templates).

### 6. Authorize the My Account API for Connected Accounts

1. Go to **Applications → APIs** and activate the **Auth0 My Account API** if it is not already active.
2. Open the application's **API Access** tab.
3. Under **User-delegated Access**, edit the **Auth0 My Account API**.
4. Grant `create:me:connected_accounts`.
5. Save.

No Management API token is needed. This sample starts the connected-account flow and does not list or delete connected accounts, so `create:me:connected_accounts` is the only intentional My Account permission.

Official reference: [Connected Accounts for Token Vault](https://auth0.com/docs/secure/call-apis-on-users-behalf/token-vault/connected-accounts-for-token-vault).

### 7. Configure refresh tokens and MRRT

The app requests `openid profile email offline_access` at sign-in. It needs an Auth0 refresh token so the server can use Token Vault after the host connects Google.

1. In the application settings, open **Refresh Token Expiration**.
2. Enable **Set Idle Refresh Token Lifetime** and **Set Maximum Refresh Token Lifetime**. Keep refresh token rotation off for this demo.
3. Under **Multi-Resource Refresh Token**, select **Edit Configuration**.
4. Enable the **Auth0 My Account API**.
5. Save.

![Multi-Resource Refresh Token enabled for the Auth0 My Account API](getting-started/06-app-mrrt-policy.png)

Sign out and sign in again after changing refresh token or API access settings. Existing sessions do not pick up every change.

Official references: [Configure Refresh Token Expiration](https://auth0.com/docs/secure/tokens/refresh-tokens/configure-refresh-token-expiration) and [Multi-Resource Refresh Token](https://auth0.com/docs/secure/tokens/refresh-tokens/multi-resource-refresh-token).

### 8. Create the Google OAuth client

1. In Google Cloud, create or choose the project for this demo.
2. Enable the **Google Calendar API**.
3. Configure the OAuth consent screen. For a client left in **Testing** mode, add every QA Google account as a test user.
4. Create an OAuth **Web application** client.
5. Add the Auth0 callback shown for your tenant, normally `https://YOUR_AUTH0_DOMAIN/login/callback`.
6. Copy the Google client ID and secret into the Auth0 social connection in the next step.

A Google account that is not listed as a test user can receive `403 access_denied` during consent. That failure happens before Auth0 Token Vault can store the connection. Use the designated QA Google account or add the account as a test user, then retry.

Keep this Google client dedicated to the demo. Production use of Google scopes can require Google's verification process.

Official references: [Google Calendar API](https://developers.google.com/calendar/api), [Google OAuth scopes](https://developers.google.com/identity/protocols/oauth2/scopes), and [Google Cloud OAuth consent screen help](https://support.google.com/cloud/answer/15549257).

### 9. Configure the Google connection for Token Vault

1. In Auth0, open the Google social connection used by this demo. The reference tenant uses `google-oauth2`.
2. Enter the Google client ID and secret.
3. Set **Purpose** to **Authentication and Connected Accounts for Token Vault**.
4. Enable **Offline Access** when Auth0 prompts for it. Connected Accounts requires a refresh token from Google.
5. Allow only the scope the app needs:
   - `https://www.googleapis.com/auth/calendar`

   If the connection is shared with other apps, it may already list extra scopes. Leave them in place; this app needs only `https://www.googleapis.com/auth/calendar`.
6. Save.

![Google connection configured for authentication and Connected Accounts for Token Vault](getting-started/09-google-oauth2-token-vault.png)

`https://www.googleapis.com/auth/calendar` lets the app create calendar events on the host calendar. Login itself does not request the Google Calendar scope. Only the host-only `/auth/connect` flow requests it.

Official reference: [Configure Token Vault](https://auth0.com/docs/secure/call-apis-on-users-behalf/token-vault/configure-token-vault).

### 10. Enable only the intended connections

Open the application's **Connections** tab.

- Enable `Username-Password-Authentication` for the designated test users.
- Enable `google-oauth2` for Google sign-in and Token Vault.
- Disable unrelated Google or demo connections for this application.

![Application connections limited to Username-Password-Authentication and google-oauth2](getting-started/07-app-connections.png)

Review this even if you did not change any connection settings. New applications can inherit tenant connections you did not intend to expose.

### 11. Collect the application configuration

From the application, copy:

- Auth0 domain, as a hostname only. Example: `your-tenant.us.auth0.com`.
- Client ID.
- Client secret.

![Hero Shield Insurance basic information with domain and client ID](getting-started/05-app-settings-basic-info.png)

Generate a separate `AUTH0_SECRET` for each deployed environment:

```bash
openssl rand -hex 32
```

Never reuse the client secret as `AUTH0_SECRET`. They protect different things.

You also need:

- A Neon Postgres database connection string.
- A Vercel AI Gateway key for local development, or the Vercel project's OIDC integration for deployment.

## Part 3: Run locally

### Prerequisites

- Node **22 or newer**.
- pnpm **11** through Corepack.
- The Auth0 and Google configuration from Part 2.
- A Neon Postgres database.
- A Vercel AI Gateway key for local development.
- A Google account with Calendar access you can use for testing.
- A test user whose email is `admin@focusotter.com` or ends in `@okta.com` if you need `/settings` or `/host`.

### Install and configure

```bash
git clone https://github.com/mtliendo/insurance-demo-new.git
cd insurance-demo-new
corepack enable
corepack pnpm install --frozen-lockfile
cp .env.example .env.local
openssl rand -hex 32
```

Edit `.env.local` so it matches this block. Use the generated value as `AUTH0_SECRET`:

```dotenv
APP_BASE_URL=http://localhost:3000
AUTH0_DOMAIN=your-tenant.us.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-client-secret
AUTH0_SECRET=your-random-64-character-hex-secret
# AUTH0_GOOGLE_CONNECTION=google-oauth2
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
AI_GATEWAY_API_KEY=your-local-ai-gateway-key
# AI_GATEWAY_MODEL=anthropic/claude-opus-5
```

`AUTH0_DOMAIN` is only the hostname. Do not include `https://` or a trailing slash. Keep `DATABASE_URL` in double quotes because Postgres connection strings can contain shell-sensitive characters. `AI_GATEWAY_MODEL` is optional; omit it to use the default model.

### Provision the database

Use the Neon MCP server when it is available: create or reuse the project, run the statements in [db/schema.sql](../db/schema.sql), then copy the connection string into `DATABASE_URL`. The schema is idempotent.

Without MCP, run:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Expect these tables: `claims`, `messages`, `claim_approvals`, `demo_joiners`, `board_picks`, `board_members`, `ciba_authorizations`, and `demo_settings`.

### Start the app

```bash
corepack pnpm dev
```

Open <http://localhost:3000> and repeat the acceptance checks from Part 1.

Chat history can include claim details. Use a test database and test Google account for customer-zero QA.

## Part 4: Deploy when local QA passes

The short path is:

1. Add the production callback, logout, and web origin URLs in Auth0.
2. Configure the same Auth0 environment variables in Vercel. Set `APP_BASE_URL` to the production origin.
3. Configure `DATABASE_URL` for the production Neon database and run the schema against it.
4. Use the Vercel project's AI Gateway OIDC integration where available. Otherwise provide a deployment-specific AI Gateway key.
5. Generate a new `AUTH0_SECRET` for production.
6. Deploy the app.
7. Sign in again on the hosted app.
8. Repeat the hosted acceptance checks.

For preview deployments, `APP_BASE_URL` must match the exact preview origin, and that exact callback shape must be allowed in Auth0. If wildcard preview URLs are used, verify Auth0 accepts the wildcard before QA starts.

## Troubleshooting

| Symptom | First thing to check |
| --- | --- |
| Auth0 rejects the callback or logout | The URLs must match exactly, including scheme, port, path, and no trailing slash. |
| The tester cannot choose the expected sign-in method | Open the application's **Connections** tab and disable unintended connections. |
| `/settings` or `/host` redirects away | The signed-in email is not `admin@focusotter.com` and does not end in `@okta.com`. |
| Google consent returns `403 access_denied` | The OAuth consent screen is in Testing mode and the Google account is not listed as a test user. Add it or use the designated QA account. |
| The Connect Google Calendar flow fails | Allow popups for the app origin, then check the Google client ID, secret, redirect URI, and connection purpose. |
| The app says Google is not connected after consent | Check Token Vault, the `create:me:connected_accounts` user-delegated grant, refresh token settings, MRRT, and whether the user signed in after the latest configuration change. |
| The wrong Google connection is used | Confirm `google-oauth2` is the intended shared connection and is enabled for this application. |
| Google returns 401 or 403 after consent | Confirm the Google Calendar API is enabled in Google Cloud and the connection includes `https://www.googleapis.com/auth/calendar`. |
| The claim is approved but no calendar event appears | Ask for the event with a date and time in America/Chicago. The default flow approves the claim first and writes the calendar event with the separate calendar tool. |
| A second calendar request does not create another event | That is expected for a claim that already has `calendar_event_id`; the assistant should say it is already on the calendar. |
| Calendar event time is wrong | Check whether the user gave a Chicago time. The app treats naive local datetimes as America/Chicago civil time. |
| Cancel CIBA email never arrives | Confirm the CIBA grant, Email notification channel, Asynchronous Approval template, and a verified email on the signed-in user. |
| Cancel CIBA times out | Approval lasts about five minutes because `requested_expiry=301`. Ask to cancel again after approving or declining the current email. |
| The manifest does not change after email approval | Wait for the page's next poll, then check whether the email request code matches the claim ID in the manifest. |
| Chat replies `Sorry, I encountered an error` | Check `AI_GATEWAY_API_KEY` locally or the Vercel OIDC integration in deployment, then check `AI_GATEWAY_MODEL`. |
| `DATABASE_URL is not set` | `.env.local` is missing, the key is absent, or the dev server was not restarted after editing the file. |
| `relation "claims" does not exist` | The schema was not run against the database named by `DATABASE_URL`. |
| An access token or refresh token appears in the browser or chat | Stop QA and file a security bug. Tokens should not be displayed. |

## QA sign-off

A passing customer-zero run means you can answer yes to all of these:

- The hosted or local app signs in the designated test user through Auth0 Universal Login.
- The admin test user can open `/settings`.
- Google consent completes with the designated Google test account.
- `/settings` reports Google Calendar as connected.
- The assistant asks for missing incident details before filing.
- The assistant summarizes the claim and waits for explicit submission confirmation.
- The claim is approved without mentioning a QR code or seated board when the board demo is off.
- The assistant does not invent a calendar appointment time.
- The Google Calendar event appears on the connected host calendar at the requested America/Chicago time.
- A repeated calendar request does not create a duplicate event for the same claim.
- `cancel my claim` starts a CIBA approval email for the signed-in user.
- The email request code matches the claim ID in the manifest.
- Selecting **Review** in the email and **Accept** on the Auth0 page marks the claim cancelled in the app.
- Declining or expiry leaves the claim unchanged.
- Hero Shield does not display access tokens or refresh tokens.
- No secret or token was pasted into the repo, an issue, or a pull request.
