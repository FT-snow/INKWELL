"use client";

import type { Thread, Chapter } from "@/lib/types";

export default function TimelineView({
  threads,
  chapters,
}: {
  threads: Thread[];
  chapters: Chapter[];
}) {
  const maxChapter = Math.max(...chapters.map((c) => c.chapter_id), 0);
  if (maxChapter === 0) return null;

  const colWidth = 72;
  const labelWidth = 220;
  const rowHeight = 40;
  const chapterNumbers = Array.from({ length: maxChapter }, (_, i) => i + 1);

  return (
    <div className="overflow-x-auto border border-border">
      <div style={{ minWidth: labelWidth + maxChapter * colWidth }}>
        <div className="flex border-b border-border">
          <div
            style={{ width: labelWidth, minHeight: rowHeight }}
            className="shrink-0 flex items-center px-3 font-mono text-[10px] text-muted uppercase tracking-wider"
          >
            Thread
          </div>
          <div className="flex">
            {chapterNumbers.map((ch) => (
              <div
                key={ch}
                style={{ width: colWidth, minHeight: rowHeight }}
                className="shrink-0 flex items-center justify-center font-mono text-[10px] text-muted"
              >
                {ch}
              </div>
            ))}
          </div>
        </div>

        {threads.map((thread, idx) => {
          const startCol = thread.chapter_introduced - 1;
          const solidEndCol = thread.last_touched - 1;
          const solidWidth = (solidEndCol - startCol + 1) * colWidth;
          const isOpen = thread.status === "open";
          const hasDashed = isOpen && thread.last_touched < maxChapter;

          return (
            <div
              key={idx}
              className="flex border-b border-border/50 group"
              title={`${thread.description}\nStatus: ${thread.status}\nUrgency: ${(thread.urgency_score * 100).toFixed(0)}%`}
            >
              <div
                style={{ width: labelWidth, height: rowHeight }}
                className="shrink-0 flex items-center px-3 font-mono text-[11px] text-muted truncate"
              >
                {thread.description}
              </div>
              <div className="flex-1 relative" style={{ height: rowHeight }}>
                {chapterNumbers.map((ch, i) => (
                  <div
                    key={i}
                    style={{ width: colWidth, left: i * colWidth }}
                    className="absolute top-0 bottom-0 border-r border-border/20"
                  />
                ))}
                <div
                  className="absolute top-1/2 -translate-y-1/2 h-6 flex items-center px-2"
                  style={{
                    left: startCol * colWidth,
                    width: solidWidth,
                    backgroundColor:
                      thread.urgency_score > 0.7
                        ? "rgba(220, 80, 80, 0.5)"
                        : thread.urgency_score > 0.4
                          ? "rgba(200, 180, 60, 0.4)"
                          : "rgba(225, 224, 204, 0.1)",
                  }}
                >
                  <span
                    className="font-mono text-[10px] truncate"
                    style={{
                      color:
                        thread.urgency_score > 0.4
                          ? "#0a0a0a"
                          : "#e1e0cc",
                    }}
                  >
                    {thread.description}
                  </span>
                </div>
                {hasDashed && (
                  <div
                    className="absolute top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{
                      left: thread.last_touched * colWidth,
                      width: (maxChapter - thread.last_touched) * colWidth,
                      height: 0,
                      borderTop: "1px dashed rgba(225,224,204,0.2)",
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
