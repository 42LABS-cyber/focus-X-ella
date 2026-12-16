"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";

const channel = "https://whatsapp.com/channel/0029VbEhjGyDZ4LixZWP4d1e";

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [contact, setContact] = useState("");
  const [kind, setKind] = useState<"phone" | "username">("phone");
  const [followed, setFollowed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const db = supabase();
    db.auth.getSession().then(async ({ data }) => {
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        const { data: profile } = await db.from("member_profiles").select("*").eq("user_id", data.session.user.id).maybeSingle();
        if (profile) {
          setContact(profile.whatsapp_contact || "");
          setKind(profile.contact_kind || "phone");
          setFollowed(!!profile.channel_follow_confirmed);
          setSaved(true);
        }
      }
    });
    const { data: listener } = db.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function googleSignIn() {
    setBusy(true); setMessage("");
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/account" }
    });
    if (error) { setMessage(error.message); setBusy(false); }
  }

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    if (!followed) { setMessage("Please follow the WhatsApp channel and confirm before registering."); return; }
    if (contact.trim().length < 3) { setMessage("Enter a valid WhatsApp number or username."); return; }
    setBusy(true); setMessage("");
    const db = supabase();
    const { data: existing } = await db.from("member_profiles").select("registered_apps").eq("user_id", user.id).maybeSingle();
    const apps = Array.from(new Set([...(existing?.registered_apps || []), "focus-x-ella"]));
    const { error } = await db.from("member_profiles").upsert({
      user_id: user.id,
      email: user.email,
      display_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Member",
      whatsapp_contact: contact.trim(),
      contact_kind: kind,
      channel_follow_confirmed: true,
      channel_follow_confirmed_at: new Date().toISOString(),
      registered_apps: apps,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    setBusy(false);
    if (error) setMessage(error.message);
    else { setSaved(true); setMessage("Your account is saved. Welcome to Focus X-Ella."); }
  }

  async function signOut() { await supabase().auth.signOut(); setUser(null); setSaved(false); setContact(""); setMessage("You have signed out."); }

  return <main className="account-page">
    <a className="account-back" href="/">← Back to Focus X-Ella</a>
    <section className="account-card">
      <div className="account-mark">FX</div>
      <p className="account-kicker">FOCUS X-ELLA · MEMBER ACCESS</p>
      <h1>Create your account</h1>
      <p className="account-copy">Use your Google account, add a WhatsApp contact and join our official channel to complete registration.</p>
      {!user ? <button className="account-google" onClick={googleSignIn} disabled={busy}>{busy ? "Connecting…" : "Continue with Google"}</button> : <>
        <div className="account-email"><span>GOOGLE ACCOUNT</span><strong>{user.email}</strong></div>
        <form onSubmit={saveProfile}>
          <label>WhatsApp contact type
            <select value={kind} onChange={e => setKind(e.target.value as "phone" | "username")}>
              <option value="phone">WhatsApp phone number</option>
              <option value="username">WhatsApp username</option>
            </select>
          </label>
          <label>WhatsApp number or username
            <input value={contact} onChange={e => setContact(e.target.value)} placeholder={kind === "phone" ? "+263 7… / +256 7…" : "Your WhatsApp username"} required minLength={3}/>
          </label>
          <a className="account-channel" href={channel} target="_blank" rel="noreferrer">1. Open and follow the official WhatsApp channel ↗</a>
          <label className="account-check"><input type="checkbox" checked={followed} onChange={e => setFollowed(e.target.checked)}/> 2. I have followed the channel and agree to complete registration.</label>
          <button className="account-google" type="submit" disabled={busy || !followed}>{busy ? "Saving account…" : saved ? "Update saved account" : "Complete registration"}</button>
        </form>
        <button className="account-signout" onClick={signOut}>Sign out</button>
      </>}
      {message && <p className="account-message" role="status">{message}</p>}
      <p className="account-privacy">Your profile is stored securely. You can access and update only your own account.</p>
    </section>
    <style jsx>{`
      .account-page{min-height:100vh;padding:32px 18px 70px;background:radial-gradient(circle at 20% 0,#d8efff,transparent 40%),#f4f8fc;color:#10243a;font-family:Arial,sans-serif}
      .account-back{display:inline-block;margin:4px auto 24px;color:#176fc4;text-decoration:none;font-weight:700}
      .account-card{max-width:510px;margin:24px auto;background:#fff;border:1px solid #dce7f0;border-radius:22px;padding:32px;box-shadow:0 24px 70px #0a31551a}
      .account-mark{width:58px;height:58px;border-radius:16px;background:linear-gradient(135deg,#071a31,#1786df);color:#fff;display:grid;place-items:center;font-weight:900;font-size:19px}
      .account-kicker{font-size:10px;letter-spacing:.16em;color:#1686d9;margin:24px 0 8px}
      h1{font-size:34px;letter-spacing:-1.2px;margin:0 0 10px}.account-copy{color:#63758a;line-height:1.7;margin:0 0 24px}
      label{display:block;font-size:13px;font-weight:700;margin:16px 0;color:#233a51}input:not([type=checkbox]),select{display:block;width:100%;margin-top:8px;border:1px solid #cbd9e7;border-radius:10px;padding:13px;font:inherit;background:#fff;color:#10243a}
      .account-google{width:100%;border:0;border-radius:11px;padding:15px;background:#0b2b4b;color:#fff;font-weight:800;cursor:pointer;margin-top:12px}.account-google:disabled{opacity:.55}
      .account-email{padding:13px;border-radius:11px;background:#f1f6fb;display:grid;gap:5px;margin:18px 0}.account-email span{font-size:9px;letter-spacing:.14em;color:#718399}.account-email strong{font-size:14px;overflow-wrap:anywhere}
      .account-channel{display:block;padding:14px;border:1px solid #b9e3d1;background:#effbf5;border-radius:10px;color:#087a4c;font-weight:800;text-decoration:none;margin:20px 0 12px}
      .account-check{display:flex;align-items:flex-start;gap:10px;line-height:1.5}.account-check input{margin-top:2px}
      .account-signout{display:block;margin:15px auto 0;background:transparent;border:0;color:#60758b;text-decoration:underline;cursor:pointer}
      .account-message{padding:12px;border-radius:10px;background:#eef7ff;color:#164d7e;line-height:1.5}.account-privacy{font-size:11px;color:#8292a4;line-height:1.6;margin-top:24px}
      @media(max-width:520px){.account-card{padding:24px 19px}.account-page{padding-left:14px;padding-right:14px}}
    `}</style>
  </main>;
}
