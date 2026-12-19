export default function SocialLinks(){
 const links=[
  {name:"YouTube",url:"https://www.youtube.com/channel/UCPx3_mrTDfTu0WivBhHiApQ",label:"Watch Focus X-Ella on YouTube"},
  {name:"TikTok",url:"https://www.tiktok.com/@focusxella?is_from_webapp=1&sender_device=pc",label:"Follow Focus X-Ella on TikTok"},
  {name:"WhatsApp Channel",url:"https://whatsapp.com/channel/0029VbESLFAInlqMPESTJt3A",label:"Follow the Focus X-Ella WhatsApp channel"},
 ];
 return <section aria-label="Follow Focus X-Ella" style={{background:"#071426",color:"#eaf2ff",padding:"28px 6vw",borderTop:"1px solid #263b58"}}>
  <div style={{maxWidth:1180,margin:"0 auto",display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:18}}>
   <div><strong style={{display:"block",letterSpacing:".12em",fontSize:12}}>CONNECT WITH FOCUS X-ELLA</strong><span style={{display:"block",color:"#a8b8ce",fontSize:13,marginTop:6}}>Follow our latest updates, products and announcements.</span></div>
   <nav aria-label="Social media" style={{display:"flex",flexWrap:"wrap",gap:10}}>
    {links.map(link=><a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.label} style={{display:"inline-flex",alignItems:"center",padding:"10px 15px",border:"1px solid #48617f",borderRadius:999,color:"#fff",textDecoration:"none",fontSize:13,fontWeight:700}}>{link.name} ↗</a>)}
   </nav>
  </div>
 </section>;
}
