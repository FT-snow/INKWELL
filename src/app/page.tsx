import Hero from "@/components/ui/prisma-hero";

export default function Home() {
  return (
    <div className="h-screen overflow-hidden">
      <Hero />
      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-6">
          <p className="font-mono text-[11px] text-muted tracking-wider">
            INKWELL &middot; WeMakeDevs &middot; Cognee &middot; 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
