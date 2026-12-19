import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { AccessToken } from "livekit-server-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization") || "";
    const accessToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!accessToken) return NextResponse.json({ error: "Sign in is required." }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const bookingId = typeof body.bookingId === "string" ? body.bookingId : "";
    if (!bookingId) return NextResponse.json({ error: "A lesson booking is required." }, { status: 400 });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const livekitUrl = process.env.LIVEKIT_URL;
    const livekitApiKey = process.env.LIVEKIT_API_KEY;
    const livekitApiSecret = process.env.LIVEKIT_API_SECRET;
    if (!supabaseUrl || !supabaseKey || !livekitUrl || !livekitApiKey || !livekitApiSecret) {
      return NextResponse.json({ error: "LiveKit is not configured yet. The administrator must add the LiveKit server environment variables." }, { status: 503 });
    }

    const db = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });
    const { data: authData, error: authError } = await db.auth.getUser(accessToken);
    if (authError || !authData.user) return NextResponse.json({ error: "Your session is invalid. Sign in again." }, { status: 401 });

    const { data: booking, error: bookingError } = await db
      .from("lesson_bookings")
      .select("id,tutor_user_id,learner_user_id,status,payment_status,scheduled_at")
      .eq("id", bookingId)
      .maybeSingle();
    if (bookingError || !booking) return NextResponse.json({ error: "Lesson booking not found." }, { status: 404 });

    const userId = authData.user.id;
    if (booking.tutor_user_id !== userId && booking.learner_user_id !== userId) {
      return NextResponse.json({ error: "You are not a participant in this lesson." }, { status: 403 });
    }
    if (booking.status !== "accepted" || booking.payment_status !== "paid") {
      return NextResponse.json({ error: "The class opens after the tutor accepts the request and payment is confirmed." }, { status: 403 });
    }

    const roomName = `fxe-class-${booking.id}`;
    const token = new AccessToken(livekitApiKey, livekitApiSecret, {
      identity: userId,
      ttl: "2h",
    });
    token.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true, canPublishData: true });
    const participantToken = await token.toJwt();

    return NextResponse.json(
      { serverUrl: livekitUrl, participantToken, roomName },
      { headers: { "Cache-Control": "no-store, private" } },
    );
  } catch {
    return NextResponse.json({ error: "Could not prepare the live class. Please try again." }, { status: 500 });
  }
}
