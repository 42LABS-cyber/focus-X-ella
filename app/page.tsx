"use client";
import { useState } from "react";

const nav = [["Home","home"],["About","about"],["Products","products"],["Services","services"],["Innovation","innovation"],["Careers","careers"],["Insights","insights"],["Contact","contact"]];
const highlights = [
  { n:"01", title:"SMART X SHOPPING", type:"Digital commerce", copy:"A smarter shopping experience designed to connect people with products and services." },
  { n:"02", title:"UGANDA SCHOOL ASSOCIATION", type:"Education platform · Planned", copy:"A future-facing platform concept supporting connection and collaboration across schools." }
];
const services = [
  ["Digital transformation","Practical technology strategies that help organisations modernise and grow."],
  ["Software & web solutions","Purpose-built digital experiences, platforms and business tools."],
  ["Innovation & consulting","Research, product thinking and technology guidance from idea to execution."]
];
export default function Home() {
  const [menu,setMenu] = useState(false);
  const [sent,setSent] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (!url || !key) throw new Error("The contact form is being configured. Please email us directly for now.");
      const db = createClient(url,key);
      const { error } = await db.from("inquiries").insert({ inquiry_type:"contact", full_name:payload.name, email:payload.email, subject:payload.subject || "Website enquiry", message:payload.message });
      if (error) throw error;
      setSent(true); e.currentTarget.reset();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to send your message. Please try again."); }
    finally { setBusy(false); }
  }
  return <main>
    <header className="header"><a className="brand" href="#home"><span className="brand-mark">FX</span><span>FOCUS <b>X-ELLA</b><small>INNOVATION • TECHNOLOGY • IMPACT</small></span></a>
      <button className="menu-toggle" onClick={()=>setMenu(!menu)} aria-label="Toggle navigation">☰</button>
      <nav className={menu?"nav open":"nav"}>{nav.map(([label,id])=><a key={id} href={`#${id}`} onClick={()=>setMenu(false)}>{label}</a>)}<a className="nav-cta" href="#contact">Let's talk <span>↗</span></a></nav>
    </header>
    <section className="hero" id="home"><div className="hero-glow"/><div className="hero-content"><div className="eyebrow"><i/> TECHNOLOGY WITH PURPOSE</div><h1>Innovating Today.<br/><em>Empowering</em> Tomorrow.</h1><p className="hero-copy">We turn ambitious ideas into practical digital solutions — building technology that moves businesses, communities and the future forward.</p><div className="hero-actions"><a className="button primary" href="#products">Explore our work <span>↗</span></a><a className="button secondary" href="#about">Discover FOCUS X-ELLA</a></div><div className="hero-meta"><span>01 / UGANDA</span><span>BUILT FOR WHAT'S NEXT</span></div></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orb-core"><span>FX</span><i/></div><div className="float-card card-a">IDEAS <b>→</b> IMPACT</div><div className="float-card card-b"><small>OUR APPROACH</small><b>Human-first<br/>innovation.</b></div><div className="vertical-label">FOCUS ON THE FUTURE</div></div></section>
    <div className="ticker"><span>INNOVATION</span><i>✳</i><span>TECHNOLOGY</span><i>✳</i><span>EMPOWERMENT</span><i>✳</i><span>UGANDA & BEYOND</span><i>✳</i></div>
    <section className="section about" id="about"><div className="section-kicker">01 / WHO WE ARE</div><div className="about-grid"><h2>Technology should<br/>make <em>progress</em> possible.</h2><div><p className="lead">FOCUS X-ELLA is an innovation-driven technology company focused on creating useful digital products, services and experiences.</p><p>Our work brings together creativity, technology and a clear understanding of real-world needs. We are starting in Uganda with a vision to grow our impact across borders.</p><a className="text-link" href="#contact">Get to know us <span>↗</span></a></div></div><div className="values"><div><b>01</b><strong>Purpose-led</strong><span>We start with the problem worth solving.</span></div><div><b>02</b><strong>Future-focused</strong><span>We build with curiosity and ambition.</span></div><div><b>03</b><strong>People-powered</strong><span>We believe progress works best together.</span></div></div></section>
    <section className="section products" id="products"><div className="section-head"><div><div className="section-kicker">02 / OUR PRODUCTS</div><h2>Ideas made <em>real.</em></h2></div><p>Discover our growing ecosystem of digital products and platforms.</p></div><div className="product-grid">{highlights.map((p,i)=><article className="product-card" key={p.n}><div className="product-top"><span>{p.n} / PRODUCT</span><span className="product-symbol">{i===0?"✳":"⌘"}</span></div><div className="product-visual"><div className="visual-ring"/><div className="visual-word">{i===0?"SMART X":"USA"}</div><div className="visual-caption">{i===0?"SHOPPING EXPERIENCE":"EDUCATION NETWORK"}</div></div><div className="product-bottom"><div><span className="tag">{p.type}</span><h3>{p.title}</h3><p>{p.copy}</p></div><a href="#contact" aria-label={`Ask about ${p.title}`}>↗</a></div></article>)}</div></section>
    <section className="section services" id="services"><div className="section-kicker">03 / WHAT WE DO</div><div className="section-head"><h2>Built around<br/><em>possibility.</em></h2><p>Technology services shaped around your goals — from the first question to the finished solution.</p></div><div className="service-list">{services.map((s,i)=><div className="service-row" key={s[0]}><span>0{i+1}</span><h3>{s[0]}</h3><p>{s[1]}</p><a href="#contact">↗</a></div>)}</div></section>
    <section className="innovation" id="innovation"><div className="innovation-inner"><div className="section-kicker">04 / INNOVATION IN ACTION</div><h2>Tomorrow is not<br/>something we wait for.<br/><em>It's something we build.</em></h2><p>We are developing a portfolio of ideas and projects designed to solve meaningful challenges. More updates will be shared as our work evolves.</p><a className="button light" href="#contact">Collaborate with us <span>↗</span></a><div className="innovation-stamp">FOCUS<br/>X-ELLA<br/><small>EST. 2026</small></div></div></section>
    <section className="section careers" id="careers"><div className="section-kicker">05 / CAREERS & PARTNERSHIPS</div><div className="careers-grid"><h2>Make an impact<br/>with <em>us.</em></h2><div><p className="lead">Great ideas grow when the right people come together.</p><p>We welcome conversations with talented people, organisations and potential partners who share our commitment to meaningful innovation.</p><a className="text-link" href="#contact">Start a conversation <span>↗</span></a></div></div></section>
    <section className="section insights" id="insights"><div className="section-head"><div><div className="section-kicker">06 / INSIGHTS</div><h2>Ideas. Trends.<br/><em>What's next.</em></h2></div><p>Our technology news and insights journal is coming soon. Check back for perspectives, announcements and project updates.</p></div><div className="coming"><span>FOCUS X-ELLA JOURNAL</span><b>COMING SOON</b><span>TECHNOLOGY • INNOVATION • PEOPLE</span></div></section>
    <section className="section contact" id="contact"><div className="section-kicker">07 / GET IN TOUCH</div><div className="contact-grid"><div><h2>Let's build<br/>what's <em>next.</em></h2><p className="lead">Have a project, a question or an idea worth exploring? We'd like to hear from you.</p><div className="contact-note"><span>BASED IN</span><b>Uganda · Working towards global impact</b></div><div className="contact-note"><span>EMAIL</span><b>Contact details to be configured</b></div></div><form className="contact-form" onSubmit={submit}><label>Your name<input name="name" required minLength={2} placeholder="How should we address you?"/></label><label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label><label>Subject<input name="subject" placeholder="What would you like to discuss?"/></label><label>Your message<textarea name="message" required minLength={5} rows={4} placeholder="Tell us a little about it..."/></label><button className="button primary" disabled={busy}>{busy?"Sending...":"Send message"} <span>↗</span></button>{sent&&<p className="success">Thank you — your message has been received.</p>}{error&&<p className="error">{error}</p>}</form></div></section>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark">FX</span><span>FOCUS <b>X-ELLA</b><small>INNOVATING TODAY. EMPOWERING TOMORROW.</small></span></a><div className="footer-links"><a href="#about">About</a><a href="#products">Products</a><a href="#services">Services</a><a href="#contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div><div className="copyright">© 2026 FOCUS X-ELLA. ALL RIGHTS RESERVED.</div></footer>
  </main>;
}