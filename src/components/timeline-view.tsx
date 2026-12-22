import { plural } from "@/lib/format";
import type { Chapter, Thread } from "@/lib/types";

const STATUS_ORDER = { open: 0, resolved: 1, archived: 2 };

export default function TimelineView({ threads, chapters }: { threads: Thread[]; chapters: Chapter[] }) {
  if (threads.length === 0) {
    return <p className="text-base text-muted">No plot threads on record yet. Inkwell looks for them each time you add a chapter.</p>;
  }

  const columns = [...new Set([
    ...chapters.map((c) => c.chapter_id),
    ...threads.flatMap((t) => [t.chapter_introduced, t.last_touched]),
  ])].sort((a, b) => a - b);
  const last = columns[columns.length - 1];
  const titles = new Map(chapters.map((c) => [c.chapter_id, c.title]));
  const quietFor = (t: Thread) => columns.filter((c) => c > t.last_touched).length;

  const sorted = [...threads].sort((a, b) =>
    (STATUS_ORDER[a.status] ?? 3) - (STATUS_ORDER[b.status] ?? 3) || b.urgency_score - a.urgency_score);
  const open = sorted.filter((t) => t.status === "open");
  const quietest = [...open].sort((a, b) => quietFor(b) - quietFor(a))[0];

  const grid = { gridTemplateColumns: `repeat(${columns.length}, minmax(2.75rem, 1fr))` };
  const row = "md:grid md:grid-cols-[20rem_minmax(0,1fr)] md:gap-6";

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-[-0.01em]">{plural(open.length, "open thread")}</h2>
      {quietest && quietFor(quietest) > 0 && (
        <p className="mt-1 max-w-[70ch] text-base text-muted">
          Quiet the longest: “{quietest.description}”, not touched since chapter {quietest.last_touched}.
        </p>
      )}
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-ui text-muted">
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-6 rounded-sm bg-ember" />Open, urgent</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-6 rounded-sm bg-ember/45" />Open</li>
        <li className="flex items-center gap-2"><span aria-hidden className="w-6 border-t-2 border-dashed border-ember/70" />Not touched since</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-6 rounded-sm border border-control" />Resolved or archived</li>
      </ul>

      <div className="mt-6 overflow-x-auto" tabIndex={0} role="group" aria-label="Threads by chapter">
        <div style={{ minWidth: `calc(${columns.length} * 2.75rem)` }}>
          <div className={`${row} border-b border-line pb-2 text-ui text-muted`}>
            <span className="hidden md:block">Thread</span>
            <div className="grid" style={grid}>
              {columns.map((c) => (
                <span key={c} title={titles.get(c) ?? undefined} className="px-1 tabular-nums">
                  <span className="sr-only">Chapter </span>
                  <span aria-hidden className="hidden lg:inline">Ch. </span>
                  {c}
                </span>
              ))}
            </div>
          </div>
          <ul>
            {sorted.map((t) => {
              const start = columns.indexOf(t.chapter_introduced);
              const end = columns.indexOf(t.last_touched);
              const isOpen = t.status === "open";
              return (
                <li key={t.description} className={`${row} items-center border-b border-line py-3`}>
                  <div className="sticky left-0 mb-2 max-w-[calc(100vw-2rem)] md:static md:mb-0">
                    <p className={`text-base ${isOpen ? "" : "text-muted"}`}>{t.description}</p>
                    <p className="text-meta text-muted">
                      {isOpen ? `Open since chapter ${t.chapter_introduced}` : t.status === "resolved" ? `Resolved in chapter ${t.last_touched}` : "Archived"}
                      {isOpen && t.last_touched < last && `, last touched in chapter ${t.last_touched}`}
                    </p>
                  </div>
                  <div aria-hidden className="grid h-5 items-center" style={grid}>
                    <span
                      className={`row-start-1 mr-1 h-5 rounded-sm ${isOpen ? (t.urgency_score > 0.7 ? "bg-ember" : "bg-ember/45") : "border border-control"}`}
                      style={{ gridColumn: `${start + 1} / ${Math.max(end, start) + 2}` }}
                    />
                    {isOpen && end < columns.length - 1 && (
                      <span className="row-start-1 border-t-2 border-dashed border-ember/70" style={{ gridColumn: `${end + 2} / -1` }} />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
