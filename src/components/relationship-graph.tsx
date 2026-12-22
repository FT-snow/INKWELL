"use client";

import { useId, useState } from "react";
import { chapterSpan, plural } from "@/lib/format";
import type { Entity, Chapter } from "@/lib/types";

const RADIUS = 200;
const TYPES: { type: Entity["type"]; label: string }[] = [
  { type: "character", label: "Characters" },
  { type: "location", label: "Places" },
  { type: "object", label: "Objects" },
  { type: "rule", label: "Rules" },
];

function Shape({ type, r }: { type: Entity["type"]; r: number }) {
  if (type === "location") return <rect x={-r * 0.9} y={-r * 0.9} width={r * 1.8} height={r * 1.8} />;
  if (type === "object") return <polygon points={`0,${-r * 1.2} ${r * 1.2},0 0,${r * 1.2} ${-r * 1.2},0`} />;
  if (type === "rule") {
    const x = r * 0.95;
    return <polygon points={`0,${-r * 1.1} ${x},${-r * 0.55} ${x},${r * 0.55} 0,${r * 1.1} ${-x},${r * 0.55} ${-x},${-r * 0.55}`} />;
  }
  return <circle r={r} />;
}

const overlap = (a: Entity, b: Entity) => a.first_appearance <= b.last_mentioned && b.first_appearance <= a.last_mentioned;

export default function RelationshipGraph({ entities, chapters }: { entities: Entity[]; chapters: Chapter[] }) {
  const id = useId();
  const chapterIds = [...new Set(chapters.map((c) => c.chapter_id))].sort((a, b) => a - b);
  const [step, setStep] = useState(chapterIds.length - 1);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const chapter = chapterIds[Math.min(step, chapterIds.length - 1)];
  const visible = TYPES.flatMap(({ type }) => entities.filter((e) => e.type === type && e.first_appearance <= chapter));
  const nodes = visible.map((entity, i) => {
    const angle = (2 * Math.PI * i) / visible.length - Math.PI / 2;
    return { entity, x: RADIUS * Math.cos(angle), y: RADIUS * Math.sin(angle), cos: Math.cos(angle), sin: Math.sin(angle) };
  });
  const focus = nodes.find((n) => n.entity.name === (hovered ?? selected));
  const chosen = visible.find((e) => e.name === selected);
  const together = chosen ? visible.filter((e) => e !== chosen && overlap(e, chosen)) : [];

  if (entities.length === 0) {
    return <p className="text-base text-muted">Nobody and nothing on record yet. Inkwell looks for them each time you add a chapter.</p>;
  }

  return (
    <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-[-0.01em]">
          {plural(visible.length, "name")} by chapter {chapter}
        </h2>
        <p className="mt-1 text-base text-muted">A line joins two names whose chapters overlap. Choose one to see its lines.</p>

        {chapterIds.length > 1 && (
          <div className="mt-4 flex items-center gap-4">
            <label htmlFor={`${id}-step`} className="shrink-0 text-ui font-medium">Up to chapter {chapter}</label>
            <input
              id={`${id}-step`}
              type="range"
              min={0}
              max={chapterIds.length - 1}
              value={step}
              aria-valuetext={`Chapter ${chapter}`}
              onChange={(e) => setStep(Number(e.target.value))}
              className="h-11 w-full max-w-md accent-ember"
            />
          </div>
        )}

        <svg viewBox="-370 -250 740 500" aria-hidden className="mt-2 hidden h-auto w-full sm:block">
          {nodes.flatMap((a, i) =>
            nodes.slice(i + 1).filter((b) => overlap(a.entity, b.entity)).map((b) => {
              const lit = focus === a || focus === b;
              return (
                <line
                  key={`${a.entity.name}|${b.entity.name}`}
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  className={lit ? "stroke-ember" : "stroke-line"}
                  strokeWidth={lit ? 1.5 : 1}
                  opacity={focus && !lit ? 0.4 : 1}
                />
              );
            }),
          )}
          {nodes.map(({ entity, x, y, cos, sin }) => {
            const r = 6 + Math.min(entity.last_mentioned - entity.first_appearance, 6) * 1.5;
            const lit = focus?.entity === entity;
            return (
              <g
                key={entity.name}
                transform={`translate(${x.toFixed(2)},${y.toFixed(2)})`}
                onMouseEnter={() => setHovered(entity.name)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(entity.name)}
                className="cursor-pointer"
              >
                <circle r={20} fill="transparent" />
                <g className={lit ? "fill-ember" : "fill-cream"}><Shape type={entity.type} r={r} /></g>
                <text
                  x={(cos * (r + 9)).toFixed(2)}
                  y={(sin * (r + 13)).toFixed(2)}
                  dy=".35em"
                  textAnchor={Math.abs(cos) < 0.15 ? "middle" : cos > 0 ? "start" : "end"}
                  className={`text-[13px] ${lit ? "fill-ember font-semibold" : "fill-cream"}`}
                >
                  {entity.name.length > 22 ? `${entity.name.slice(0, 21)}…` : entity.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="min-w-0">
        <div aria-live="polite">
          {chosen && (
            <div className="mb-8 rounded-panel bg-surface p-5">
              <h3 className="text-section font-semibold">{chosen.name}</h3>
              <p className="text-ui text-muted">{chapterSpan(chosen.first_appearance, chosen.last_mentioned)}</p>
              <p className="mt-2 text-base">
                {together.length === 0 ? "Shares no chapters with anyone on record." : `Shares chapters with ${together.map((e) => e.name).join(", ")}.`}
              </p>
            </div>
          )}
        </div>
        {TYPES.map(({ type, label }) => {
          const items = visible.filter((e) => e.type === type);
          return items.length === 0 ? null : (
            <section key={type} className="mb-5">
              <h3 className="flex items-center gap-2 text-ui text-muted">
                <svg aria-hidden viewBox="-8 -8 16 16" className="size-3.5 fill-cream"><Shape type={type} r={6} /></svg>
                {label}
              </h3>
              <ul className="mt-1 flex flex-wrap gap-x-4">
                {items.map((e) => (
                  <li key={e.name}>
                    <button
                      type="button"
                      aria-pressed={selected === e.name}
                      onClick={() => setSelected(selected === e.name ? null : e.name)}
                      onMouseEnter={() => setHovered(e.name)}
                      onMouseLeave={() => setHovered(null)}
                      className="min-h-11 text-left text-base transition-colors hover:text-ember aria-pressed:font-semibold aria-pressed:text-ember sm:min-h-9"
                    >
                      {e.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
