"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Member = { username: string; display_name: string; bio: string | null; avatar_url: string | null };
export default function MemberProfilePage({ params }: { params: { username: string } }) {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    (async () => {
      const db = supabase();
      const { data: session } = await db.auth.getSession();
      if (!session.session) { if (active) { setMessage("Sign in to view member profiles."); setLoading(false); } return; }
      const username = decodeURIComponent(params.username);
      const { data, error } = await db.from("public_member_profiles").select("username,display_name,bio,avatar_url").eq("username", username).maybeSingle();
      if (!active) return;
      if (error || !data) setMessage("This member profile could not be found.");
      else setMember(data);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [params.username]);
  return <main className="profile"><a href="/members">← All members</a>{loading ? <p>Loading profile…</p> : member ? <article>{member.avatar_url ? <img src={member.avatar_url} alt={member.display_name} /> : <div className="avatar">{member.display_name?.slice(0,1)?.toUpperCase() || "M"}</div>}<span>FOCUS X-ELLA MEMBER</span><h1>{member.display_name}</h1><strong>@{member.username}</strong><p>{member.bio || "This member has not added a bio yet."}</p><a className="button" href="/account">Manage my profile</a></article> : <p className="notice">{message} <a href="/account">Go to sign in</a></p>}<style jsx>{`
.profile{min-height:100vh;padding:34px 18px;background:radial-gradient(circle at 50% 0,#d9efff,transparent 40%),#f4f8fc;color:#10243a;font-family:Arial,sans-serif}.profile>a{color:#176fc4;text-decoration:none;font-weight:700}.profile article{max-width:560px;margin:65px auto;padding:36px;background:white;border:1px solid #dce7f0;border-radius:22px;text-align:center;box-shadow:0 24px 70px #0a31551a}.profile img,.avatar{width:124px;height:124px;border-radius:50%;object-fit:cover;margin:0 auto 20px}.avatar{display:grid;place-items:center;background:#0b2b4b;color:white;font-size:42px;font-weight:800}.profile article span{font-size:10px;letter-spacing:.16em;color:#1686d9}.profile h1{font-size:34px;margin:10px 0}.profile strong{color:#1686d9}.profile article p{color:#63758a;line-height:1.7;margin:22px 0}.button{display:inline-block;padding:13px 18px;background:#0b2b4b;color:white;border-radius:10px;text-decoration:none;font-weight:800}.notice{max-width:560px;margin:60px auto;padding:22px;background:white;border-radius:14px}.notice a{color:#176fc4}
`}</style></main>;
}
