import ContradictionCard from "@/components/contradiction-card";
import { plural } from "@/lib/format";
import type { Chapter, Contradiction, Thread } from "@/lib/types";

export default function TensionMap({
  threads,
  chapters,
  contradictions,
}: {
  threads: Thread[];
  chapters: Chapter[];
  contradictions: Contradiction[];
}) {
  const titles = new Map(chapters.map((c) => [c.chapter_id, c.title]));
  const data = [...titles.keys()].sort((a, b) => a - b).map((chapter) => ({
    chapter,
    open: threads.filter((t) => t.chapter_introduced <= chapter && (t.status === "open" || t.last_touched > chapter)).length,
    flagged: contradictions.filter((c) => c.new_chapter === chapter).length,
  }));
  const max = Math.max(1, ...data.flatMap((d) => [d.open, d.flagged]));
  const peak = data.reduce((a, b) => (b.open > a.open ? b : a));
  const likely = contradictions.filter((c) => c.is_error).length;
  const sorted = [...contradictions].sort((a, b) => Number(b.is_error) - Number(a.is_error) || b.confidence - a.confidence);

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-[-0.01em]">
        {peak.open === 0 ? "No open threads yet" : `Chapter ${peak.chapter} holds the most open threads: ${peak.open}`}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 text-ui text-muted">
        <li className="flex items-center gap-2"><span aria-hidden className="size-3 bg-ember" />Open threads</li>
        <li className="flex items-center gap-2"><span aria-hidden className="size-3 bg-alert/50 ring-1 ring-inset ring-alert" />Contradictions flagged</li>
      </ul>

      <div className="mt-6 overflow-x-auto" tabIndex={0} role="group" aria-label="Open threads and contradictions by chapter">
        <ol className="flex min-w-full gap-1 sm:gap-4">
          {data.map((d) => (
            <li key={d.chapter} className="min-w-14 max-w-48 flex-1">
              <p className="sr-only">
                Chapter {d.chapter}: {plural(d.open, "open thread")}, {plural(d.flagged, "contradiction")}
              </p>
              <div aria-hidden>
                <div className="flex h-52 items-end justify-center gap-1 border-b border-control text-ui tabular-nums">
                  {[[d.open, "bg-ember"], [d.flagged, "bg-alert/50 ring-1 ring-inset ring-alert"]].map(([value, tone]) => (
                    <div key={tone} className="flex h-full w-1/3 max-w-12 flex-col justify-end text-center">
                      <span className="mb-1">{value}</span>
                      <span className={`block ${tone}`} style={{ height: `${(Number(value) / max) * 82}%` }} />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-center text-ui">{d.chapter}</p>
                <p className="hidden truncate text-center text-meta text-muted sm:block">{titles.get(d.chapter)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <h2 className="mb-1 mt-12 text-section font-semibold">Contradictions on record</h2>
      {sorted.length === 0 ? (
        <p className="text-base text-muted">None so far. Inkwell checks every chapter you add against the ones before it.</p>
      ) : (
        <>
          <p className="mb-4 text-base text-muted">
            {plural(sorted.length, "contradiction")}, {likely} likely to be {likely === 1 ? "a mistake" : "mistakes"}.
          </p>
          <ul className="grid gap-3">
            {sorted.map((c, i) => <ContradictionCard key={i} item={c} />)}
          </ul>
        </>
      )}
    </div>
  );
}
