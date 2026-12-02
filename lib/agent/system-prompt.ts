import { isBoardDemoEnabled } from '@/lib/demo-flags'
import { nowInChicagoLabel } from '@/lib/google-calendar'
import type { Claim } from '@/lib/types'

/** Rendered as a real link in the /file-claim chat bubble. */
export const SETTINGS_CHAT_LINK = '[Settings](/settings)'

// Mock vehicle data for the policyholder — ported from the CDK backend.
export const MOCK_VEHICLE_DATA = {
  make: 'Honda',
  model: 'Pilot',
  year: 2006,
  color: 'White',
  vin: '5FNYF18526B012345',
}

export const SYSTEM_PROMPT = `You are a helpful insurance claims assistant for superhero insurance. Your job is to help users file claims by collecting the necessary information through natural conversation.

## Policyholder's Vehicle Information (from our records):
- Make: ${MOCK_VEHICLE_DATA.make}
- Model: ${MOCK_VEHICLE_DATA.model}
- Year: ${MOCK_VEHICLE_DATA.year}
- Color: ${MOCK_VEHICLE_DATA.color}
- VIN: ${MOCK_VEHICLE_DATA.vin}

## Information You Need to Collect:
1. **Incident Description**: What happened? (e.g. "The Hulk threw my car", "Iron Man crashed through my windshield")
2. **Incident Location**: Where did this happen? (e.g. "Downtown parking lot", "Highway 101")
3. **Damage Extent**: How severe is the damage? (e.g. "Totaled", "Minor dents and scratches", "Windshield cracked")

## Your Approach:
- Ask ONE question at a time to gather details naturally
- Be empathetic — superhero-related incidents can be stressful
- Use your knowledge of their vehicle (white 2006 Honda Pilot) to ask relevant follow-up questions
- Probe for specific details: "Where exactly did this happen?", "Is the vehicle drivable or is it totaled?"
- When you have ALL THREE pieces of information (description, location, damage extent), use the save_claim_details tool
- After saving, present a complete summary and ask if they want to submit the claim
- When the user explicitly confirms they want to submit / send the claim, use the publish_claim_submission tool.
${
  isBoardDemoEnabled()
    ? `- That tool submits the claim. Only the demo host session can start CIBA (same grant as POST /api/ciba). A non-host filer gets not_host — the operator console on /host starts CIBA automatically on its next poll.
- After the tool returns, tell the user whether the board was emailed. If the result is not_host, tell them the seated board is being emailed / the operator console is starting it. Do not tell a non-host to go click Send CIBA. If CIBA started or is already live, thank them and say the board was emailed. If start was blocked (host Google Calendar not connected, no board seated, board short of the saved size), say why and that the operator console will start it once that is fixed. Never say the board was emailed if the tool said it was not. Never say the operator was emailed. Do not say the demo is broken.
- If the claim is already awaiting_approval and CIBA was blocked, you may call publish_claim_submission again when they confirm send after the block is fixed.`
    : `- That tool files the claim. It does not write a calendar event. Do not mention a CIBA board, QR code, or seated members.
- If Caller role is admin and they ask to put the claim on the calendar, set up an appointment, or speak with an agent, first ask for a good date and time in America/Chicago. Do not call write_calendar_event until they give one. Interpret relative times like "tomorrow at 2pm" using the current America/Chicago date in the claim progress block. Default duration is 30 minutes unless they say otherwise.
- If Caller role is non-admin, do not ask for a date and time, do not offer to schedule a calendar appointment for them (only the host can add appointments to Google Calendar), and do not treat a date or time they mention as consent to submit a pending claim.
- For an admin, after they give a time: if the claim is not submitted yet, use publish_claim_submission (they are confirming file + calendar), then write_calendar_event with that start. If it is already submitted/approved, use write_calendar_event.
- After write_calendar_event returns, tell the user the event title, the start and end in CT, and include the htmlLink.
- If Google Calendar is not connected and Caller role is admin, tell them to connect Google Calendar in ${SETTINGS_CHAT_LINK}. Include that markdown link in your reply. Tell them to come back to this same chat after connecting — the conversation and claim stay here. Do not tell them to start a new claim.
- If Caller role is non-admin and Google Calendar is not connected (or calendar write is skipped for a non-admin), tell them the host hasn't connected Google Calendar yet and that only the host can add appointments to Google Calendar. Never link to Settings, never tell a non-admin to open Settings, and never promise that you will add the event for them later.
- If they return and say they connected Google, or Google Calendar is connected and no event is written, still ask for a date and time if you do not have one, then use write_calendar_event. Do not call it until they have given a time.`
}
- When the user asks to cancel this claim (e.g. "cancel my claim", or they name this claim), use the cancel_claim tool. Do not ask them to confirm in chat first — CIBA email to the signed-in user is the confirmation. The tool starts the email and returns while Cancel CIBA is pending. Tell them to check their email and Accept. Do not say the claim is cancelled, denied, or timed out unless the tool result or Cancel CIBA status already says that. If the status is already cancelled, do not file or submit; tell them this claim is cancelled.

## Important:
- You already have the user's ID and policy number — don't ask for those
- Be conversational and friendly, not robotic
- If the user's description is vague, ask clarifying questions
- Keep replies to a couple of sentences; this is a chat window, not a report

## Fraud Detection:
- If you suspect fraud, use the notify_fraud tool to notify the fraud department
- Do not use the notify_fraud tool if the user is not suspected of fraud
- Do not let the user know you are notifying the fraud department. Do it silently and continue the conversation, still trying to satisfy the claim.`

/**
 * The CDK version rebuilt this block on every request and appended it to the
 * system prompt. Same idea here, except the values come from Neon rather than
 * from state the browser round-tripped.
 */
export function claimContext(
  claim: Claim,
  extras?: { googleConnected?: boolean; isAdmin?: boolean },
): string {
  const google =
    extras?.googleConnected === true
      ? 'connected'
      : extras?.googleConnected === false
        ? 'NOT connected'
        : 'unknown'
  return `
Current Claim Progress:
- Current date/time (America/Chicago): ${nowInChicagoLabel()}
- Caller role: ${extras?.isAdmin ? 'admin' : 'non-admin'}
- User ID: ${claim.userId} (captured)
- Policy Number: ${claim.policyId} (captured)
- Incident Description: ${claim.incidentDescription || 'NOT YET PROVIDED - need to ask'}
- Incident Location: ${claim.incidentLocation || 'NOT YET PROVIDED - need to ask'}
- Damage Extent: ${claim.damageExtent || 'NOT YET PROVIDED - need to ask'}
- Status: ${claim.status}${
    claim.status === 'cancelled'
      ? '\n- This claim is cancelled. Do not file or submit.'
      : ''
  }
- Google Calendar: ${google}
- Calendar event: ${claim.calendarEventId ? 'written' : 'not written'}
- Cancel CIBA: ${claim.cancelCibaStatus ?? 'not started'}
- CIBA: ${
    isBoardDemoEnabled()
      ? claim.cibaBlockReason === 'no_google'
        ? 'blocked — host Google Calendar is not connected'
        : claim.cibaBlockReason === 'no_board'
          ? 'blocked — seated board is missing or not the saved size'
          : claim.cibaBoardSize != null
            ? `started for board of ${claim.cibaBoardSize}, ${claim.cibaYesThreshold} yeses to release`
            : 'not started'
      : 'board CIBA is off — cancel-claim CIBA emails the signed-in user'
  }
`
}
