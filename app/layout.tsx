import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegister from "./pwa-register";
import SiteTools from "./site-tools";
import SocialLinks from "./social-links";
export const metadata: Metadata = {
 metadataBase:new URL("https://focus-x-ella-git-main-bot42s54n95-8381s-projects.vercel.app"),
 title:{default:"FOCUS X-ELLA v1.2 | Innovating Today. Empowering Tomorrow.",template:"%s | FOCUS X-ELLA"},
 description:"Focus X-Ella is a Uganda-first technology company developing digital products, websites, mobile applications and practical software solutions for businesses and communities.",
 applicationName:"FOCUS X-ELLA v1.2",manifest:"/manifest.json",alternates:{canonical:"/"},
 openGraph:{type:"website",locale:"en_UG",url:"https://focus-x-ella-git-main-bot42s54n95-8381s-projects.vercel.app",siteName:"FOCUS X-ELLA",title:"FOCUS X-ELLA | Innovating Today. Empowering Tomorrow.",description:"We build innovative digital solutions that connect people, empower businesses and transform ideas into technology."},
 twitter:{card:"summary_large_image",title:"FOCUS X-ELLA",description:"Innovating Today. Empowering Tomorrow."},
 appleWebApp:{capable:true,statusBarStyle:"default",title:"FOCUS X-ELLA"},icons:{icon:"/icon.svg",apple:"/icon.svg"}
};
export const viewport:Viewport={themeColor:"#071a31",width:"device-width",initialScale:1};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><body><PwaRegister/><SiteTools/>{children}<SocialLinks/></body></html>}