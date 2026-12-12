import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "FOCUS X-ELLA CONTROL CENTER", description: "The central launchpad for Focus X-Ella administration, shopping and partner operations.", applicationName: "FOCUS X-ELLA CONTROL CENTER", manifest: "/manifest.webmanifest", appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "FOCUS X-ELLA" }, icons: { icon: "/icon.svg", apple: "/icon.svg" } };
export const viewport: Viewport = { themeColor: "#07111f", width: "device-width", initialScale: 1 };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
