import Link from "next/link";

function Mark({ children }: { children: React.ReactNode }) {
  return <mark className="bg-[#f0c08a] px-0.5 text-ink [box-decoration-break:clone]">{children}</mark>;
}

const KEPT = [
  { what: "Mira Voss, 34", kind: "Character" },
  { what: "Dr. Elias Thorne", kind: "Character" },
  { what: "Verannis", kind: "Place" },
  { what: "The glass harmonica", kind: "Object" },
];

/** The opening of The Glass Harmonica, the sample story in backend/seed_data.py. */
export default function ChapterExample() {
  return (
    <section className="mx-auto max-w-[1344px] px-4 py-20 sm:px-8 sm:py-28 xl:px-0">
      <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">You write it once. Inkwell keeps it.</h2>
      <div className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <figure data-paper className="rounded-panel bg-paper px-6 py-8 text-ink sm:px-12 sm:py-12">
          <blockquote className="font-serif text-lg leading-[1.7] sm:text-[1.375rem]">
            <p>
              <Mark>Mira Voss was 34</Mark> years old when she first heard <Mark>the glass harmonica</Mark>. It was a
              bitter autumn evening in the city of <Mark>Verannis</Mark>, and she was climbing the stairs to{" "}
              <Mark>Dr. Elias Thorne</Mark>&apos;s third-floor laboratory. The package had arrived that morning, wrapped in
              brown paper, <Mark>no return address</Mark>, tied with a faded blue ribbon. She had not opened it yet.
            </p>
            <p className="mt-[0.9em]">
              The harmonica&apos;s tone cut through the rain like a blade. Mira froze on the landing. She had never heard
              anything like it, a sound that seemed to come from inside her own skull.
            </p>
          </blockquote>
          <figcaption className="mt-6 text-ui text-ink-muted">Chapter 1 of The Glass Harmonica, our sample story</figcaption>
        </figure>

        <div className="grid content-between gap-8">
          <div>
            <h3 className="text-xl font-semibold">Who and what is in it</h3>
            <ul className="mt-2 text-base">
              {KEPT.map(({ what, kind }) => (
                <li key={what} className="flex justify-between gap-4 border-b border-line py-2">
                  {what} <span className="text-muted">{kind}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-semibold">What it leaves open</h3>
            <p className="mt-1 text-base text-muted">Who sent the package? The thread stays on your list until a chapter answers it.</p>
          </div>
          <div>
            <h3 className="text-xl font-semibold">What would contradict it</h3>
            <p className="mt-1 text-base text-muted">
              Call Mira 29 in a later chapter and Inkwell shows you both versions, with the chapter each came from.
            </p>
          </div>
          <Link href="/query" className="btn btn-secondary justify-self-start">Ask your story</Link>
        </div>
      </div>
    </section>
  );
}
