# LiveKit setup for Focus X-Ella Learning

The Learning Center now includes a LiveKit classroom client and a server-side token endpoint. The server endpoint only issues a room token when the signed-in user is the tutor or learner on the booking, the tutor has accepted it, and the booking payment status is marked paid.

## 1. Create a LiveKit project

Create a project in LiveKit Cloud and copy its WebSocket URL, API key, and API secret from the project settings.

## 2. Add Vercel environment variables

In the Vercel project settings for `focus-x-ella`, add these variables to Production (and Preview if you want to test previews):

- `LIVEKIT_URL` — the LiveKit project WebSocket URL, usually beginning with `wss://`.
- `LIVEKIT_API_KEY` — the project API key.
- `LIVEKIT_API_SECRET` — the project API secret.

Keep the API secret server-side. Do not add it to a `NEXT_PUBLIC_*` variable, browser code, GitHub, or a public message.

The app already uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Supabase authentication.

## 3. Redeploy

After adding the variables, trigger a new Vercel production deployment. The server token endpoint will return a configuration message until all three LiveKit variables are present.

## 4. Test the lesson flow

1. Apply as a tutor and have an administrator approve the profile.
2. Request a private or group lesson as a learner.
3. Have the tutor accept the booking.
4. Have an administrator confirm the payment in the Learning admin dashboard.
5. Sign in as either the tutor or learner and select **Join live class** from the booking.

The classroom uses a separate room for each booking. Tokens are short-lived and are issued only to the two booking participants after acceptance and payment confirmation.

## Current payment limitation

The app's payment status is still updated manually by an administrator after payment is actually received. LiveKit provides the real-time audio/video room; it does not collect lesson payments or replace a payment gateway.
