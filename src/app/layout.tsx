import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Literata } from "next/font/google";
import { StoryProvider } from "@/lib/story-context";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  style: ["normal", "italic"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Inkwell: story memory for fiction writers", template: "%s | Inkwell" },
  description:
    "Add your chapters and Inkwell remembers every character, contradiction and unresolved thread, so you can ask your story anything. Powered by Cognee.",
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

export const viewport: Viewport = { themeColor: "#0f1214" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hanken.variable} ${literata.variable}`}>
      <body className="min-h-dvh bg-ground font-sans text-ui text-cream antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed! focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-cream focus:px-4! focus:py-3! focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>
        <StoryProvider>{children}</StoryProvider>
      </body>
    </html>
  );
}
