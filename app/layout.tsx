import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegister from "./pwa-register";
export const metadata: Metadata = {
  title: { default: "FOCUS X-ELLA | Innovating Today. Empowering Tomorrow.", template: "%s | FOCUS X-ELLA" },
  description: "FOCUS X-ELLA is a technology and innovation company building practical digital solutions, products and services for Uganda and beyond.",
  applicationName: "FOCUS X-ELLA",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "FOCUS X-ELLA" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" }
};
export const viewport: Viewport = { themeColor: "#071a31", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PwaRegister />{children}</body></html>;
}