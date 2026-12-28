import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL?.trim() || "https://sdl-lab.vercel.app"),
  title: {
    default: "System Design Lab — Learn system design by making the calls",
    template: "%s · System Design Lab",
  },
  description:
    "A calmer, hands-on way to learn system design: short lessons, real simulations, design studios, and mock interviews.",
  applicationName: "System Design Lab",
  openGraph: {
    title: "System Design Lab — Learn system design by making the calls",
    description:
      "Short lessons, real simulations, and honest feedback for the moments you have to defend a design decision.",
    type: "website",
    siteName: "System Design Lab",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "System Design Lab — Learn system design by making the calls",
    description:
      "Short lessons, real simulations, and honest feedback for the moments you have to defend a design decision.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f7fc",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
