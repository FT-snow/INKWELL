import ChapterExample from "@/components/chapter-example";
import Hero from "@/components/ui/prisma-hero";

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Hero />
      <ChapterExample />
    </main>
  );
}
