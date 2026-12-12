"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import "../../portal.css";

const ADMIN_EMAIL = "e45971854@gmail.com";

export default function AdminCreateAccountPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 12) {
      setError("Use a password with at least 12 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const { data, error: signUpError } = await supabase().auth.signUp({
        email: ADMIN_EMAIL,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/admin`,
        },
      });

      if (signUpError) throw signUpError;

      if (data.session) {
        await supabase().auth.signOut();
        setMessage("Your account has been created. Return to administrator sign in and use your new password.");
      } else {
        setMessage("Registration submitted. Check the inbox for " + ADMIN_EMAIL + " and verify the email address. After verification, return to administrator sign in.");
      }
      setPassword("");
      setConfirmPassword("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create the administrator account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="portal">
      <div className="portal-card portal-login">
        <div className="portal-brand" style={{ color: "#0b2948" }}>
          FOCUS X-ELLA <small>ADMINISTRATOR ACCOUNT SETUP</small>
        </div>
        <h1>Create admin account</h1>
        <p className="portal-muted">
          This setup is restricted to the authorised administrator email. Verify access to that inbox before signing in.
        </p>
        <form className="portal-form" onSubmit={createAccount}>
          <label>
            Authorised email address
            <input type="email" value={ADMIN_EMAIL} readOnly />
          </label>
          <label>
            Create password
            <input
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 12 characters"
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter the same password again"
            />
          </label>
          {error && <div className="portal-error" role="alert">{error}</div>}
          {message && <div className="portal-success" role="status">{message}</div>}
          <button disabled={busy}>{busy ? "Creating account…" : "Create administrator account"}</button>
        </form>
        <p className="portal-muted" style={{ marginTop: 18 }}>
          <Link href="/admin" style={{ color: "#147bd1", fontWeight: 700 }}>Back to administrator sign in</Link>
        </p>
      </div>
    </main>
  );
}
