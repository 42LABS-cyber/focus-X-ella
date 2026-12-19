"use client";

import { useEffect, useRef, useState } from "react";
import { Room, RoomEvent, Track } from "livekit-client";
import { supabase } from "@/lib/supabase";

type Props = { bookingId: string; onClose: () => void };

export default function LiveClass({ bookingId, onClose }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<Room | null>(null);
  const [status, setStatus] = useState("Preparing your secure classroom…");
  const [error, setError] = useState("");
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let room: Room | null = null;

    const attachTrack = (track: any, local: boolean) => {
      const stage = stageRef.current;
      if (!stage) return;
      const element = track.attach() as HTMLMediaElement;
      element.autoplay = true;
      if (element instanceof HTMLVideoElement) {
        element.playsInline = true;
        element.className = "fx-live-video";
        if (local) element.style.transform = "scaleX(-1)";
      } else {
        element.className = "fx-live-audio";
      }
      stage.appendChild(element);
    };

    async function connect() {
      try {
        const { data: sessionData, error: sessionError } = await supabase().auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (sessionError || !accessToken) throw new Error("Sign in again to join this lesson.");
        const response = await fetch("/api/learning/livekit-token", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
          body: JSON.stringify({ bookingId }),
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to join the live class.");
        if (cancelled) return;

        room = new Room({ adaptiveStream: true, dynacast: true });
        roomRef.current = room;
        room.on(RoomEvent.TrackSubscribed, (track) => attachTrack(track, false));
        room.on(RoomEvent.TrackUnsubscribed, (track) => track.detach().forEach((element) => element.remove()));
        room.on(RoomEvent.Disconnected, () => setStatus("You left the classroom."));
        setStatus("Connecting to the classroom…");
        await room.connect(payload.serverUrl, payload.participantToken);
        await room.localParticipant.enableCameraAndMicrophone();
        room.localParticipant.trackPublications.forEach((publication) => {
          if (publication.track) attachTrack(publication.track, true);
        });
        if (!cancelled) setStatus("Connected · live lesson in progress");
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not connect to the live class.");
          setStatus("Connection unavailable");
        }
      }
    }

    connect();
    return () => {
      cancelled = true;
      if (room) {
        room.removeAllListeners();
        room.disconnect();
        roomRef.current = null;
      }
      if (stageRef.current) stageRef.current.replaceChildren();
    };
  }, [bookingId]);

  async function toggleMic() {
    const next = !micOn;
    setMicOn(next);
    await roomRef.current?.localParticipant.setMicrophoneEnabled(next);
  }

  async function toggleCamera() {
    const next = !cameraOn;
    setCameraOn(next);
    await roomRef.current?.localParticipant.setCameraEnabled(next);
  }

  async function leave() {
    roomRef.current?.disconnect();
    roomRef.current = null;
    onClose();
  }

  return (
    <div className="fx-live-overlay" role="dialog" aria-modal="true" aria-label="Live lesson classroom">
      <section className="fx-live-panel">
        <header><div><span>FOCUS X-ELLA · LIVE CLASSROOM</span><p>{status}</p></div><button onClick={leave} aria-label="Close classroom">×</button></header>
        {error && <p className="fx-live-error">{error}</p>}
        <div className="fx-live-stage" ref={stageRef}>
          {!error && <div className="fx-live-placeholder">Camera and participant video will appear here when connected.</div>}
        </div>
        <footer>
          <button onClick={toggleMic} disabled={!roomRef.current}>{micOn ? "Mute microphone" : "Unmute microphone"}</button>
          <button onClick={toggleCamera} disabled={!roomRef.current}>{cameraOn ? "Turn camera off" : "Turn camera on"}</button>
          <button className="fx-live-leave" onClick={leave}>Leave class</button>
        </footer>
      </section>
      <style jsx>{`
        .fx-live-overlay{position:fixed;inset:0;z-index:1000;background:#080b16eF;display:grid;place-items:center;padding:18px}
        .fx-live-panel{width:min(100%,1050px);background:#11182a;color:#fff;border:1px solid #39435d;border-radius:18px;overflow:hidden;box-shadow:0 24px 90px #0008}
        header,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px}
        header{border-bottom:1px solid #303a50}header span{font:11px monospace;letter-spacing:.14em;color:#b5a8ff}header p{margin:6px 0 0;color:#c6ccda;font-size:13px}
        button{border:0;border-radius:9px;padding:11px 14px;background:#303b55;color:#fff;font-weight:700;cursor:pointer}button:disabled{opacity:.45;cursor:not-allowed}
        header button{font-size:24px;padding:4px 12px}.fx-live-stage{min-height:320px;height:min(62vh,650px);background:#080d19;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:10px;padding:12px;position:relative}
        .fx-live-placeholder{color:#9ca8bd;text-align:center;font-size:13px}.fx-live-stage :global(.fx-live-video){width:min(48%,720px);min-width:260px;max-height:58vh;object-fit:cover;border-radius:12px;background:#05070d}.fx-live-stage :global(.fx-live-audio){display:none}
        .fx-live-error{margin:12px 20px;color:#ffc1c1}.fx-live-leave{background:#b83249}footer{justify-content:center;flex-wrap:wrap}
        @media(max-width:600px){.fx-live-stage{min-height:280px}.fx-live-stage :global(.fx-live-video){width:100%;min-width:0}footer button{flex:1}}
      `}</style>
    </div>
  );
}
