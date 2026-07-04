import type { Metadata } from "next";
import { Syne, IBM_Plex_Mono } from "next/font/google";
import { StoryProvider } from "@/lib/story-context";
import { BackgroundBlur } from "@/components/background-blur";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "INKWELL — Vellox",
  description: "Cognee remembers your story better than you do",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${ibmPlexMono.variable}`}>
      <body className="relative min-h-screen bg-background text-foreground antialiased font-mono">
        <div className="pointer-events-none fixed inset-0 z-0">
          <video autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover">
            <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4" />
          </video>
          <div className="noise-overlay absolute inset-0 opacity-[0.4] mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
        </div>
        <BackgroundBlur />
        <div className="relative z-10"><StoryProvider>{children}</StoryProvider></div>
      </body>
    </html>
  );
}
