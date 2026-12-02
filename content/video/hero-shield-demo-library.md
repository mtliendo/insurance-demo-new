# Hero Shield Demo Library walkthrough — Writer draft

Audience: developers evaluating Hero Shield Insurance from the Auth0 Demo Library.
Format: about 2 minute horizontal walkthrough, then vertical cutdowns.
Status: Writer draft for Video Producer, QA Engineer, and Michael approval.

## Writer notes

- The narration is written in a calm, matter-of-fact voice. Avoid upbeat filler, hype, and lines written only to sound clever.
- The spoken horizontal track is about 210 words. The edit should leave room for clicks, screen reads, setup cards, and pauses.
- Exact setup detail stays on the setup cards and in `docs/getting-started.md`. The narration only names the shape of the setup.
- Introduce Hero Shield, the claims assistant, the claim manifest, Auth0 Token Vault, and CIBA before relying on the names.
- “Ay-P-I” is intentional if a spoken line needs API. Do not normalize it back to “API” in the spoken lines.
- Writer verification on December 2, 2026: the claims flow and CIBA flow below match QA's customer-zero recording. The successful Google Calendar path is verified against the merged guide and the application code, but it is not shown in that recording.
- Vertical versions must be recomposed for vertical video. Crop or zoom into the relevant portion of the screen. Do not center a horizontal recording inside a vertical canvas with empty space around it.

## Fact basis

Verified against `docs/getting-started.md` on merged PR #14, QA's Hero Shield recording on December 2, 2026, and the application code:

- Hero Shield Insurance is a superhero car insurance demo built on Next.js, Auth0, Neon Postgres, and the Vercel AI SDK.
- The signed-out landing page is visible before login.
- Login goes through Auth0 Universal Login.
- The claims assistant collects the incident description, location, and damage extent through chat.
- The claim manifest shows the captured user ID, policy number, incident, location, damage extent, status, and cancel CIBA state.
- The assistant summarizes the claim and waits for explicit submission confirmation.
- In the default flow, confirming submission moves the claim to approved without a QR code or seated CIBA board.
- In QA's recording, the test user asks for a calendar appointment after approval. Google Calendar is not connected, and the assistant says no event was written.
- QA's recording does not show a successful Google Calendar write. The successful path is guide-verified only: the admin host connects Google Calendar in `/settings`, Auth0 Token Vault supplies the Google token to the server-side calendar tool, and the assistant writes one event with an America/Chicago time.
- The guide says a repeated calendar request for a claim that already has `calendar_event_id` should not create a duplicate event.
- Typing `cancel my claim` starts Client-Initiated Backchannel Authentication. The app calls it CIBA.
- Cancel CIBA emails the signed-in user. It does not email a seated board in the default flow.
- The email request code matches the claim as `Cancel-claim-#<id>`.
- The email button is **Review**. **Accept** and **Decline** are on the Auth0 page.
- Accept marks cancel CIBA approved and changes the claim status to cancelled.
- Decline marks cancel CIBA denied and leaves the claim approved.
- The request expiry is about five minutes because the app sends `requested_expiry=301`.
- Sign-out returns the signed-out landing page.
- The local setup path is clone, install with Corepack pnpm, copy `.env.example` to `.env.local`, configure Auth0 and Google, provision Neon with `db/schema.sql`, set the AI Gateway key, then run `corepack pnpm dev`.

Footage and configuration cautions:

- QA's recording includes the known non-admin issues from the held app build: **HOST** and **SETTINGS** are visible, and the assistant points the non-admin test user toward Settings for Calendar. Do not use those frames as proof of intended behavior. Crop them out or cover them when they appear.
- The assistant text in the recording says to hit **Accept** in email. The actual email button is **Review**. Use the email close-up and the corrected narration to make the real sequence clear.
- The successful host Calendar connection was untested in QA because the QA Google account was not listed as a test user on the Google OAuth client. Fresh host footage is required before showing a successful event write.
- The live `google-oauth2` connection is shared and can carry extra scopes from other demos. The guide only requires `https://www.googleapis.com/auth/calendar` for this app.
- The live app still had the default Implicit and Client Credentials grants when QA checked it. The merged guide tells readers to untick those defaults for a clean setup.

## At a glance

| Time | Part | What is on screen | Who is talking |
| --- | --- | --- | --- |
| 0:00-0:06 | Hook | `cancel my claim` chat message and pending cancel CIBA state | Voiceover |
| 0:06-0:15 | Premise | Hero Shield landing page, claims assistant, claim manifest | Voiceover |
| 0:15-0:37 | File the claim | Universal Login, incident chat, summary, explicit confirmation, approved status | Voiceover |
| 0:37-0:55 | Calendar boundary | Settings card, guide screenshots, or fresh host Calendar footage when available | Voiceover |
| 0:55-1:25 | Cancel with CIBA | Cancel request, email, Review button, Auth0 decision page, manifest states | Voiceover |
| 1:25-1:32 | Approval boundary | Three short labels: submit, calendar, cancel | Voiceover |
| 1:32-1:56 | Getting started | Guide, setup cards, schema command, `corepack pnpm dev` | Voiceover |
| 1:56-2:03 | Why it matters | One HeyGen talking-head beat, maximum 8 seconds | Michael avatar |
| 2:03-2:08 | Close | Hero Shield title and Demo Library URL | Voiceover |

## Horizontal script

### 0:00-0:06 — Hook

[Open on a tight crop of the user message `cancel my claim`. Cut to the manifest while cancel CIBA is pending.]

When this driver types cancel my claim, Hero Shield does not cancel it in chat. It sends an email approval first.

### 0:06-0:15 — Premise

[Show the Hero Shield landing page. Cut to the claims assistant and the claim manifest. Label them before they are used again.]

Hero Shield is a superhero car insurance demo. A claims assistant collects incident details. A claim manifest shows what was captured.

### 0:15-0:37 — File the claim

[Use QA's login and claim-filing footage. Show the Hulk prompt, the follow-up question, the summary, the explicit confirmation, and the approved manifest state. Crop the test overlay and browser chrome.]

Sign-in runs through Auth0 Universal Login. The user describes a Hulk incident. The assistant asks for missing details, summarizes the claim, and waits. The user confirms submission. Then the claim moves to approved. There is no QR code or seated board in this default flow.

### 0:37-0:55 — Calendar boundary

[Use the Settings card and the guide's Token Vault setup screenshots. If fresh host footage is available, show Google consent, the connected state, the calendar tool result, and the event on Google Calendar. If only QA's current recording is available, show the assistant saying no event was written.]

After approval, an admin can ask for an appointment at a specific Chicago time. In the full setup, the host connects Google Calendar in Settings. Auth0 Token Vault supplies the Google token to the server-side calendar tool. The tool writes one event and reports the time in CT. The QA recording shows what happens before that setup. Google is not connected. No event is written.

### 0:55-1:25 — Cancel with CIBA

[Show `cancel my claim`, the pending manifest state, the Gmail message, the matching request code, the Review button, the Auth0 decision page, and the accepted result. Then cut to the separate declined result. Keep the claim IDs readable.]

Canceling is stricter. When the user types cancel my claim, Hero Shield starts Client-Initiated Backchannel Authentication. The demo calls it CIBA. CIBA emails the signed-in user. The email shows a request code for the same claim. The user selects Review. Then they accept or decline on the Auth0 page. The manifest stays pending. Accept cancels the claim. Decline leaves it approved.

### 1:25-1:32 — Approval boundary

[Put three short labels over the footage: “submit needs confirmation,” “calendar belongs to the host,” and “cancel needs email approval.”]

The chat is not the authority. Submission needs confirmation. Calendar access belongs to the host. Cancellation needs the user's email decision.

### 1:32-1:56 — Getting started

[Show the getting-started guide. Put seven short setup cards on screen: Regular Web Application, required grants, CIBA email, Asynchronous Approval, connected accounts, Google Calendar plus Token Vault, Neon plus AI Gateway. End on `corepack pnpm dev`.]

To run it yourself, follow the getting-started guide. Create a regular web application in Auth0. Enable the required grants, CIBA email, and the Asynchronous Approval template. Configure connected accounts, Google Calendar, Neon, the AI Gateway, and the local environment. Apply the schema. Then run corepack pnpm dev.

### 1:56-2:03 — HeyGen beat

[One HeyGen talking-head beat. Maximum 8 seconds. Use Michael's ElevenLabs voice line as the lip-sync source. Do not use it as the hook.]

CIBA makes cancellation a user decision. Token Vault keeps Google access server-side.

### 2:03-2:08 — Close

[Return to the Hero Shield title screen. End on the Demo Library URL.]

Hero Shield shows an agent workflow with explicit approval points. File the claim. Connect the host calendar. Let the user decide.

## Vertical cutdowns

[Vertical framing requirement for every clip: recompose each shot for 9:16. Crop or zoom into the active prompt, assistant reply, claim manifest, email request code, Auth0 decision button, Settings card, guide section, env block, schema command, or dev command. Use pan-and-scan when needed. Text that matters should be readable on a phone. Do not place the full horizontal recording in the middle of a vertical layout.]

### Clip 1 — File the claim, 38 seconds

[Open with a tight crop on the claims assistant. Cut to the Hulk prompt, the missing-detail question, the summary, the confirmation, and the approved manifest state. Keep the claim manifest in a zoomed side crop or use sequential crops. Do not show the full desktop.]

Hero Shield is a superhero car insurance demo.

Sign-in runs through Auth0 Universal Login. The claims assistant collects the incident in plain language. It asks for missing details before filing. Then it summarizes the claim and waits.

The user explicitly confirms submission. Only then does the claim move to approved. There is no QR code or seated board in this default flow.

The claim manifest is the record of what was captured.

### Clip 2 — Email approval before cancellation, 45 seconds

[Open with a tight crop on `cancel my claim`. Cut to the pending manifest state, the Gmail message, the request code, the Review button, the Auth0 decision page, Accept, and the cancelled state. End with a quick crop of the separate decline result if time allows.]

When this driver types cancel my claim, Hero Shield does not cancel it in chat.

It starts Client-Initiated Backchannel Authentication. The demo calls it CIBA.

CIBA emails the signed-in user. The email shows a request code for the same claim. The user selects Review. Then they accept or decline on the Auth0 page.

The manifest stays pending while the chat waits. Accept cancels the claim. Decline leaves it approved.

The chat is not the authority. The user is.

### Clip 3 — Run the full demo, 50 seconds

[Use close crops of the hosted demo path, the getting-started guide, the Auth0 setup cards, the Google connection card, the env block, the schema command, and `corepack pnpm dev`. Show one action at a time.]

Start with the hosted demo. Sign in. File the Hulk claim. Confirm submission. Ask to cancel it. Review the email. Then accept or decline on the Auth0 page.

To run the full setup yourself, clone the repository and follow the getting-started guide.

Create a regular web application in Auth0. Enable the required grants. Turn on CIBA email and the Asynchronous Approval template. Configure connected accounts, refresh tokens, Google Calendar, Neon, the AI Gateway, and the local environment.

Apply the schema. Then run corepack pnpm dev.

Connect Google Calendar as the admin host before testing the Token Vault event.

## Production notes

- Use QA's verified recording for login, claim filing, cancel CIBA Accept, cancel CIBA Decline, and sign-out.
- Do not use QA's recording as evidence of a successful Google Calendar write. That path was untested in the recording. Capture fresh admin host footage before using the success visuals.
- The recording contains test-annotation overlays at the top of the browser. Crop them out.
- Crop browser chrome, the taskbar, off-topic tabs, and the localhost URL where possible.
- Do not show access tokens, refresh tokens, passwords, client secrets, database connection strings, AI Gateway keys, or real credential values.
- Blur or cover the QA test email address and the full Auth0 user ID wherever they appear.
- Keep the email request code and the manifest claim ID readable in the CIBA sequence. The match is the proof.
- Avoid frames where **HOST** or **SETTINGS** is visible for the non-admin QA user. Those are known issues in the held build, not intended product behavior.
- If the assistant's incorrect “hit Accept in email” text is visible, crop it or cover it. The correct user path is **Review** in email, then **Accept** or **Decline** on the Auth0 page.
- Read `cancel my claim` as the user's typed prompt, not as a command to the editor.
- Read `Cancel-claim-#<id>` as “cancel claim number” plus the short claim ID when needed. Do not read the angle brackets.
- Read `corepack pnpm dev` as “corepack p-n-p-m dev.”
- Read `google-oauth2` as “Google oh-auth-two” if it is mentioned.
- Write spoken API as “Ay-P-I” so the clone pronounces it correctly.
- Enable the platform AI-generated or altered-content label if this is published with the cloned voice or HeyGen avatar.
