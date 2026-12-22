"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Member = { user_id: string; username: string; display_name: string; bio: string | null; avatar_url: string | null };
export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Sign in to browse member profiles.");
  useEffect(() => {
    let active = true;
    (async () => {
      const db = supabase();
      const { data: session } = await db.auth.getSession();
      if (!session.session) { if (active) setLoading(false); return; }
      const { data, error } = await db.from("public_member_profiles").select("user_id,username,display_name,bio,avatar_url").order("display_name");
      if (!active) return;
      if (error) setMessage("Could not load member profiles. Please try again.");
      else { setMembers(data || []); setMessage((data || []).length ? "" : "No public profiles yet. Complete your profile to appear here."); }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);
  return <main className="directory"><a href="/account">← My account</a><header><span>FOCUS X-ELLA COMMUNITY</span><h1>Member profiles</h1><p>Discover and connect with members of the Focus X-Ella community.</p></header>{loading ? <p>Loading members…</p> : message ? <p className="notice">{message} <a href="/account">Open your account</a></p> : <section className="grid">{members.map(member => <a className="member" href={"/members/" + encodeURIComponent(member.username)} key={member.user_id}>{member.avatar_url ? <img src={member.avatar_url} alt="" /> : <div className="avatar">{member.display_name?.slice(0,1)?.toUpperCase() || "M"}</div>}<strong>{member.display_name}</strong><span>@{member.username}</span><p>{member.bio || "Focus X-Ella member"}</p><b>View profile ↗</b></a>)}</section>}<style jsx>{`
.directory{min-height:100vh;padding:32px max(18px,calc((100vw - 1100px)/2));background:radial-gradient(circle at 15% 0,#d9efff,transparent 38%),#f4f8fc;color:#10243a;font-family:Arial,sans-serif}.directory>a{color:#176fc4;text-decoration:none;font-weight:700}.directory header{margin:45px 0 28px}.directory header span{font-size:10px;letter-spacing:.16em;color:#1686d9;font-weight:800}.directory h1{font-size:clamp(32px,6vw,48px);margin:10px 0}.directory header p{color:#63758a;line-height:1.6}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px}.member{display:flex;flex-direction:column;gap:8px;padding:22px;background:white;border:1px solid #dce7f0;border-radius:18px;text-decoration:none;color:#10243a;box-shadow:0 12px 34px #0a31550d}.member img,.avatar{width:76px;height:76px;border-radius:50%;object-fit:cover}.avatar{display:grid;place-items:center;background:#0b2b4b;color:white;font-size:27px;font-weight:800}.member span{color:#1686d9;font-size:13px}.member p{color:#63758a;line-height:1.5;min-height:38px}.member b{color:#176fc4;font-size:13px}.notice{padding:20px;background:white;border-radius:14px}.notice a{color:#176fc4}
`}</style></main>;
}
