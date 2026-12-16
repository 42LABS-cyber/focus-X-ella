"use client";
import { useEffect, useState } from "react";
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export default function SiteTools() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const before = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPromptEvent); };
    const done = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", before);
    window.addEventListener("appinstalled", done);
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);
    return () => { window.removeEventListener("beforeinstallprompt", before); window.removeEventListener("appinstalled", done); };
  }, []);
  if (installed) return null;
  return <button className="fx-install" onClick={async () => {
    if (prompt) { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }
    else window.alert("To install Focus X-Ella, open your browser menu and choose Add to Home screen or Install app.");
  }}>＋ Install app</button>;
}
