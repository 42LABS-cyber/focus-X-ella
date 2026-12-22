"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";

const channel = "https://whatsapp.com/channel/0029VbESLFAInlqMPESTJt3A";
type Mode = "signin" | "signup";

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [contact, setContact] = useState("");
  const [kind, setKind] = useState<"phone" | "username">("phone");
  const [followed, setFollowed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const db = supabase();
    db.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = db.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setSaved(false);
      return;
    }
    let active = true;
    (async () => {
      const { data: profile, error } = await supabase()
        .from("member_profiles")
        .select("whatsapp_contact,contact_kind,channel_follow_confirmed")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!active) return;
      if (error) {
        setMessage("You are signed in, but your member profile could not be loaded. Please try again.");
        setMessageType("error");
        return;
      }
      const { data: publicProfile } = await supabase().from("public_member_profiles").select("username,display_name,bio,avatar_url").eq("user_id", user.id).maybeSingle();
      if (publicProfile) {
        setUsername(publicProfile.username || "");
        setDisplayName(publicProfile.display_name || "");
        setBio(publicProfile.bio || "");
        setAvatarUrl(publicProfile.avatar_url || "");
      }
      if (profile) {
        setContact(profile.whatsapp_contact || "");
        setKind(profile.contact_kind || "phone");
        setFollowed(!!profile.channel_follow_confirmed);
        setSaved(true);
      }
    })();
    return () => { active = false; };
  }, [user]);

  function friendlyAuthError(error: { message: string; code?: string }) {
    const message = error.message || "Authentication failed. Please try again.";
    if (/invalid login credentials/i.test(message)) return "Email or password is incorrect. If you are new, create an account first.";
    if (/email not confirmed/i.test(message)) return "Your email still needs confirmation. Check your inbox, or ask the site administrator to disable email confirmation if registration should be immediate.";
    if (/user already registered|already been registered/i.test(message)) return "An account already exists with this email. Switch to Sign in instead.";
    if (/password should be at least/i.test(message)) return "Use a password with at least 8 characters.";
    return message;
  }

  async function authenticate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setMessageType("info");
    const db = supabase();
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (mode === "signup") {
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Your passwords do not match.");
        const { data, error } = await db.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: displayName.trim() || cleanEmail.split("@")[0] } }
        });
        if (error) throw error;
        if (data.session && data.user) {
          setMessage("Your account has been created. Complete your member profile below.");
          setMessageType("success");
          setUser(data.user);
        } else {
          setMessage("Your registration was received. Supabase is currently requiring email confirmation; check your inbox to activate the account, then sign in here.");
          setMessageType("info");
          setMode("signin");
        }
      } else {
        const { data, error } = await db.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        setUser(data.user);
        setMessage("You are signed in. Welcome back.");
        setMessageType("success");
      }
    } catch (error) {
      setMessage(friendlyAuthError(error as { message: string; code?: string }));
      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!email.trim()) {
      setMessage("Enter your email address first, then choose Forgot password.");
      setMessageType("error");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: window.location.origin + "/account"
    });
    setBusy(false);
    setMessage(error ? friendlyAuthError(error) : "If an account exists for that email, a password-reset link has been sent.");
    setMessageType(error ? "error" : "success");
  }

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    if (!followed) {
      setMessage("Please follow the official WhatsApp channel and confirm before completing your member profile.");
      setMessageType("error");
      return;
    }
    if (contact.trim().length < 3) {
      setMessage("Enter a valid WhatsApp number or username.");
      setMessageType("error");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
      setMessage("Choose a username with 3–24 letters, numbers or underscores.");
      setMessageType("error");
      return;
    }
    setBusy(true);
    setMessage("");
    const db = supabase();
    const { data: existing, error: readError } = await db.from("member_profiles")
      .select("registered_apps").eq("user_id", user.id).maybeSingle();
    if (readError) {
      setBusy(false);
      setMessage("Your account is active, but we could not read your member profile. Please try again.");
      setMessageType("error");
      return;
    }
    const apps = Array.from(new Set([...(existing?.registered_apps || []), "focus-x-ella"]));
    const { error } = await db.from("member_profiles").upsert({
      user_id: user.id,
      email: user.email,
      display_name: displayName.trim() || user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Member",
      whatsapp_contact: contact.trim(),
      contact_kind: kind,
      channel_follow_confirmed: true,
      channel_follow_confirmed_at: new Date().toISOString(),
      registered_apps: apps,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (!error) {
      const { error: publicError } = await db.from("public_member_profiles").upsert({
        user_id: user.id,
        username: username.trim(),
        display_name: displayName.trim() || user.user_metadata?.full_name || user.email?.split("@")[0] || "Member",
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (publicError) {
        setBusy(false);
        setMessage(publicError.code === "23505" ? "That username is already taken. Choose another one." : "Your private account details saved, but your public profile could not be saved. Please check your profile details and try again.");
        setMessageType("error");
        return;
      }
    }
    setBusy(false);
    if (error) {
      setMessage(error.message.includes("row-level security")
        ? "Your sign-in worked, but profile saving was blocked by database permissions. Contact the site administrator."
        : "Your sign-in worked, but the profile could not be saved. Please try again.");
      setMessageType("error");
    } else {
      setSaved(true);
      setMessage("Your member profile is saved. Welcome to Focus X-Ella.");
      setMessageType("success");
    }
  }

  async function signOut() {
    setBusy(true);
    const { error } = await supabase().auth.signOut();
    setBusy(false);
    if (error) {
      setMessage("We could not sign you out. Please try again.");
      setMessageType("error");
      return;
    }
    setUser(null);
    setSaved(false);
    setPassword("");
    setConfirmPassword("");
    setMessage("You have signed out.");
    setMessageType("success");
  }

  return (
    <main className="account-page">
      <a className="account-back" href="/">← Back to Focus X-Ella</a>
      <section className="account-card">
        <div className="account-mark">FX</div>
        <p className="account-kicker">FOCUS X-ELLA · MEMBER ACCESS</p>
        {!user ? <>
          <h1>{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
          <p className="account-copy">Use your email address and password to access your Focus X-Ella member account.</p>
          <div className="account-switch" role="tablist" aria-label="Account access">
            <button type="button" className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setMessage(""); }}>Sign in</button>
            <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setMessage(""); }}>Create account</button>
          </div>
          <form onSubmit={authenticate}>
            {mode === "signup" && <label>Full name
              <input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name" autoComplete="name"/>
            </label>}
            <label>Email address
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/>
            </label>
            <label>Password
              <div className="password-wrap">
                <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required/>
                <button type="button" className="show-password" onClick={() => setShowPassword(v => !v)}>{showPassword ? "Hide" : "Show"}</button>
              </div>
            </label>
            {mode === "signup" && <label>Confirm password
              <input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password" minLength={8} required/>
            </label>}
            <button className="account-primary" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in securely"}</button>
          </form>
          {mode === "signin" && <button className="account-forgot" type="button" onClick={resetPassword} disabled={busy}>Forgot password?</button>}
          <p className="account-small">{mode === "signup" ? "By creating an account, you agree to the site terms and privacy policy." : "Your account is protected by Supabase authentication."}</p>
        </> : <>
          <h1>Your member account</h1>
          <p className="account-copy">You are signed in. Complete or update your member profile below.</p>
          <div className="account-email"><span>SIGNED-IN EMAIL</span><strong>{user.email}</strong></div>
          <form onSubmit={saveProfile}>
            <label>Public username
              <input value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. 42_member" minLength={3} maxLength={24} required />
            </label>
            <label>Display name
              <input value={displayName || user.user_metadata?.full_name || user.user_metadata?.name || ""} onChange={e => setDisplayName(e.target.value)} placeholder="Your name"/>
            </label>
            <label>Profile photo URL (optional)
              <input type="url" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://example.com/photo.jpg" />
            </label>
            <label>About you (public bio)
              <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell other members a little about yourself" rows={4} maxLength={280} />
            </label>
            <label>WhatsApp contact type
              <select value={kind} onChange={e => setKind(e.target.value as "phone" | "username")}>
                <option value="phone">WhatsApp phone number</option>
                <option value="username">WhatsApp username</option>
              </select>
            </label>
            <label>WhatsApp number or username
              <input value={contact} onChange={e => setContact(e.target.value)} placeholder={kind === "phone" ? "+263 7… / +256 7…" : "Your WhatsApp username"} required minLength={3}/>
            </label>
            <a className="account-channel" href={channel} target="_blank" rel="noreferrer">Open and follow the official WhatsApp channel ↗</a>
            <label className="account-check"><input type="checkbox" checked={followed} onChange={e => setFollowed(e.target.checked)}/> I have followed the channel and agree to complete registration.</label>
            <button className="account-primary" type="submit" disabled={busy || !followed}>{busy ? "Saving profile…" : saved ? "Update member profile" : "Complete registration"}</button>
          </form>
          <a className="account-channel" href="/members">Browse member profiles ↗</a>
          <button className="account-signout" onClick={signOut} disabled={busy}>Sign out</button>
        </>}
        {message && <p className={"account-message " + messageType} role="status" aria-live="polite">{message}</p>}
        <p className="account-privacy">Your profile is stored securely. You can update your own profile. Other signed-in members can view your public username, display name, photo and bio; your email and WhatsApp contact remain private.</p>
      </section>
      <style jsx>{`
        .account-page{min-height:100vh;padding:32px 18px 70px;background:radial-gradient(circle at 20% 0,#d8efff,transparent 40%),#f4f8fc;color:#10243a;font-family:Arial,sans-serif}
        .account-back{display:inline-block;margin:4px auto 24px;color:#176fc4;text-decoration:none;font-weight:700}
        .account-card{max-width:510px;margin:24px auto;background:#fff;border:1px solid #dce7f0;border-radius:22px;padding:32px;box-shadow:0 24px 70px #0a31551a}
        .account-mark{width:58px;height:58px;border-radius:16px;background:linear-gradient(135deg,#071a31,#1786df);color:#fff;display:grid;place-items:center;font-weight:900;font-size:19px}
        .account-kicker{font-size:10px;letter-spacing:.16em;color:#1686d9;margin:24px 0 8px}
        h1{font-size:34px;letter-spacing:-1.2px;margin:0 0 10px}.account-copy{color:#63758a;line-height:1.7;margin:0 0 24px}
        label{display:block;font-size:13px;font-weight:700;margin:16px 0;color:#233a51}
        input:not([type=checkbox]),select{display:block;width:100%;margin-top:8px;border:1px solid #cbd9e7;border-radius:10px;padding:13px;font:inherit;background:#fff;color:#10243a;min-width:0}
        .account-switch{display:grid;grid-template-columns:1fr 1fr;gap:5px;background:#edf3f8;padding:5px;border-radius:12px;margin:0 0 20px}
        .account-switch button{border:0;border-radius:9px;padding:12px;background:transparent;color:#60758b;font-weight:800;cursor:pointer}
        .account-switch button.active{background:#fff;color:#0b2b4b;box-shadow:0 2px 8px #0a31551a}
        .password-wrap{display:flex;align-items:center;gap:8px}.password-wrap input{flex:1}
        .show-password{margin-top:8px;border:1px solid #cbd9e7;border-radius:9px;padding:12px;background:#f5f8fb;color:#173d5c;font-weight:700}
        .account-primary{width:100%;border:0;border-radius:11px;padding:15px;background:#0b2b4b;color:#fff;font-weight:800;cursor:pointer;margin-top:12px}
        .account-primary:disabled,.account-signout:disabled{opacity:.55;cursor:not-allowed}
        .account-forgot{display:block;margin:15px auto 0;background:transparent;border:0;color:#176fc4;font-weight:700;cursor:pointer}
        .account-small{font-size:11px;color:#8292a4;line-height:1.6;margin-top:18px}
        .account-email{padding:13px;border-radius:11px;background:#f1f6fb;display:grid;gap:5px;margin:18px 0}
        .account-email span{font-size:9px;letter-spacing:.14em;color:#718399}.account-email strong{font-size:14px;overflow-wrap:anywhere}
        .account-channel{display:block;padding:14px;border:1px solid #b9e3d1;background:#effbf5;border-radius:10px;color:#087a4c;font-weight:800;text-decoration:none;margin:20px 0 12px}
        .account-check{display:flex;align-items:flex-start;gap:10px;line-height:1.5}.account-check input{margin-top:2px}
        .account-signout{display:block;margin:15px auto 0;background:transparent;border:0;color:#60758b;text-decoration:underline;cursor:pointer}
        .account-message{padding:12px;border-radius:10px;line-height:1.5;font-size:13px}
        .account-message.success{background:#eaf8f0;color:#12643c}.account-message.error{background:#fff0ef;color:#a12d26}.account-message.info{background:#eef7ff;color:#164d7e}
        textarea{display:block;width:100%;margin-top:8px;border:1px solid #cbd9e7;border-radius:10px;padding:13px;font:inherit;background:#fff;color:#10243a;resize:vertical}\n        .account-privacy{font-size:11px;color:#8292a4;line-height:1.6;margin-top:24px}
        @media(max-width:520px){.account-card{padding:24px 19px}.account-page{padding-left:14px;padding-right:14px}}
      `}</style>
    </main>
  );
}
