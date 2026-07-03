"use client";

import type { Thread, Chapter, Entity } from "@/lib/types";

export default function TensionMap({
  threads,
  chapters,
  entities,
}: {
  threads: Thread[];
  chapters: Chapter[];
  entities: Entity[];
}) {
  const maxChapter = Math.max(...chapters.map((c) => c.chapter_id), 0);
  if (maxChapter === 0) return null;

  const data = Array.from({ length: maxChapter }, (_, i) => {
    const chapterNum = i + 1;
    const openThreads = threads.filter(
      (t) => t.status === "open" && t.chapter_introduced <= chapterNum,
    ).length;
    const contradictions = entities.filter(
      (e) => e.last_mentioned === chapterNum,
    ).length;
    return { chapter: chapterNum, openThreads, contradictions };
  });

  const maxY = Math.max(
    ...data.map((d) => Math.max(d.openThreads, d.contradictions)),
    1,
  );

  const M = { top: 24, right: 24, bottom: 32, left: 40 };
  const W = 640;
  const H = 300;
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const numYTicks = Math.min(maxY + 1, 6);

  const x = (ch: number) =>
    M.left + ((ch - 1) / Math.max(maxChapter - 1, 1)) * plotW;
  const y = (val: number) => M.top + plotH - (val / maxY) * plotH;

  const openPath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${x(d.chapter)} ${y(d.openThreads)}`)
    .join(" ");

  const contraPath = data
    .map((d, i) =>
      `${i === 0 ? "M" : "L"} ${x(d.chapter)} ${y(d.contradictions)}`,
    )
    .join(" ");

  return (
    <div className="border border-border p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        {Array.from({ length: numYTicks }, (_, i) => {
          const val = Math.round((maxY / Math.max(numYTicks - 1, 1)) * i);
          return (
            <g key={i}>
              <line
                x1={M.left}
                y1={y(val)}
                x2={W - M.right}
                y2={y(val)}
                stroke="rgba(225,224,204,0.06)"
                strokeWidth={1}
              />
              <text
                x={M.left - 8}
                y={y(val) + 3}
                textAnchor="end"
                fill="rgba(225,224,204,0.45)"
                className="font-mono text-[10px]"
              >
                {val}
              </text>
            </g>
          );
        })}

        {data.map((d) => (
          <text
            key={d.chapter}
            x={x(d.chapter)}
            y={H - M.bottom + 16}
            textAnchor="middle"
            fill="rgba(225,224,204,0.45)"
            className="font-mono text-[10px]"
          >
            {d.chapter}
          </text>
        ))}

        <path
          d={openPath}
          fill="none"
          stroke="rgba(225,224,204,0.8)"
          strokeWidth={2}
        />

        {data.map((d) => (
          <circle
            key={`o-${d.chapter}`}
            cx={x(d.chapter)}
            cy={y(d.openThreads)}
            r={3}
            fill="rgba(225,224,204,0.8)"
          />
        ))}

        <path
          d={contraPath}
          fill="none"
          stroke="rgba(220,80,80,0.7)"
          strokeWidth={2}
          strokeDasharray="4 3"
        />

        {data.map((d) => (
          <circle
            key={`c-${d.chapter}`}
            cx={x(d.chapter)}
            cy={y(d.contradictions)}
            r={3}
            fill="rgba(220,80,80,0.7)"
          />
        ))}

        <g transform={`translate(${W - M.right - 150}, ${M.top + 8})`}>
          <line
            x1={0}
            y1={6}
            x2={16}
            y2={6}
            stroke="rgba(225,224,204,0.8)"
            strokeWidth={2}
          />
          <text
            x={22}
            y={9}
            fill="rgba(225,224,204,0.45)"
            className="font-mono text-[10px]"
          >
            Open threads
          </text>
          <line
            x1={0}
            y1={22}
            x2={16}
            y2={22}
            stroke="rgba(220,80,80,0.7)"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <text
            x={22}
            y={25}
            fill="rgba(225,224,204,0.45)"
            className="font-mono text-[10px]"
          >
            Contradictions
          </text>
        </g>
      </svg>
    </div>
  );
}
