"use client";

import { useState, useMemo } from "react";
import type { Entity, Chapter } from "@/lib/types";

interface Props {
  entities: Entity[];
  chapters: Chapter[];
}

function circularLayout(count: number, radius: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
  });
}

function getRadius(entity: Entity): number {
  const span = entity.last_mentioned - entity.first_appearance + 1;
  return 12 + Math.min(span, 8) * 4;
}

export default function RelationshipGraph({ entities, chapters }: Props) {
  const maxChapter = Math.max(1, chapters.length);
  const [chapter, setChapter] = useState(maxChapter);

  const visibleEntities = useMemo(
    () => entities.filter((e) => e.first_appearance <= chapter),
    [entities, chapter],
  );

  const positions = useMemo(
    () => circularLayout(visibleEntities.length, 220),
    [visibleEntities.length],
  );

  const edges = useMemo(() => {
    const result: [number, number][] = [];
    for (let i = 0; i < visibleEntities.length; i++) {
      for (let j = i + 1; j < visibleEntities.length; j++) {
        const a = visibleEntities[i];
        const b = visibleEntities[j];
        if (a.first_appearance <= b.last_mentioned && b.first_appearance <= a.last_mentioned) {
          result.push([i, j]);
        }
      }
    }
    return result;
  }, [visibleEntities]);

  const [hovered, setHovered] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const legend: { shape: string; label: string }[] = [
    { shape: "circle", label: "Character" },
    { shape: "square", label: "Location" },
    { shape: "diamond", label: "Object" },
    { shape: "hexagon", label: "Rule" },
  ];

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <span className="font-mono text-xs text-muted tracking-widest uppercase shrink-0">
          Chapter
        </span>
        <input
          type="range"
          min={1}
          max={maxChapter}
          value={chapter}
          onChange={(e) => setChapter(Number(e.target.value))}
          className="w-full accent-foreground"
        />
        <span className="font-mono text-xs text-foreground w-6 text-right shrink-0">
          {chapter}
        </span>
        <span className="font-mono text-[10px] text-muted">
          {visibleEntities.length} entity{visibleEntities.length !== 1 ? "ies" : "y"}
        </span>
      </div>

      <div className="relative border border-border">
        <svg
          viewBox="-250 -250 500 500"
          className="w-full h-[500px]"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setTooltipPos({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
            });
          }}
        >
          {edges.map(([i, j]) => (
            <line
              key={`${i}-${j}`}
              x1={positions[i].x}
              y1={positions[i].y}
              x2={positions[j].x}
              y2={positions[j].y}
              stroke="rgba(225,224,204,0.06)"
              strokeWidth={1}
            />
          ))}

          {visibleEntities.map((entity, i) => {
            const pos = positions[i];
            const r = getRadius(entity);
            const isHovered = hovered === i;
            const strokeColor = isHovered ? "#e1e0cc" : "rgba(225,224,204,0.25)";
            const strokeW = isHovered ? 2 : 1;

            const label =
              entity.name.length > 12
                ? entity.name.slice(0, 11) + "\u2026"
                : entity.name;

            if (entity.type === "character") {
              return (
                <g
                  key={entity.name}
                  transform={`translate(${pos.x},${pos.y})`}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle r={r} fill="#0a0a0a" stroke={strokeColor} strokeWidth={strokeW} />
                  <text
                    textAnchor="middle"
                    dy=".35em"
                    fill="#e1e0cc"
                    fontSize={9}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {label}
                  </text>
                </g>
              );
            }

            if (entity.type === "location") {
              const s = r * 1.6;
              return (
                <g
                  key={entity.name}
                  transform={`translate(${pos.x},${pos.y})`}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={-s / 2}
                    y={-s / 2}
                    width={s}
                    height={s}
                    fill="#0a0a0a"
                    stroke={strokeColor}
                    strokeWidth={strokeW}
                  />
                  <text
                    textAnchor="middle"
                    dy=".35em"
                    fill="#e1e0cc"
                    fontSize={9}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {label}
                  </text>
                </g>
              );
            }

            if (entity.type === "object") {
              const s = r * 1.3;
              return (
                <g
                  key={entity.name}
                  transform={`translate(${pos.x},${pos.y})`}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ cursor: "pointer" }}
                >
                  <polygon
                    points={`0,${-s} ${s},0 0,${s} ${-s},0`}
                    fill="#0a0a0a"
                    stroke={strokeColor}
                    strokeWidth={strokeW}
                  />
                  <text
                    textAnchor="middle"
                    dy=".35em"
                    fill="#e1e0cc"
                    fontSize={9}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {label}
                  </text>
                </g>
              );
            }

            const s = r * 1.2;
            const hexPoints = [0, -s, s * 0.866, -s * 0.5, s * 0.866, s * 0.5, 0, s, -s * 0.866, s * 0.5, -s * 0.866, -s * 0.5]
              .map((v, idx) => (idx % 2 === 0 ? v : ` ${v}`))
              .join(",");
            return (
              <g
                key={entity.name}
                transform={`translate(${pos.x},${pos.y})`}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: "pointer" }}
              >
                <polygon
                  points={`0,${-s} ${(s * 0.866).toFixed(1)},${(-s * 0.5).toFixed(1)} ${(s * 0.866).toFixed(1)},${(s * 0.5).toFixed(1)} 0,${s} ${(-s * 0.866).toFixed(1)},${(s * 0.5).toFixed(1)} ${(-s * 0.866).toFixed(1)},${(-s * 0.5).toFixed(1)}`}
                  fill="#0a0a0a"
                  stroke={strokeColor}
                  strokeWidth={strokeW}
                />
                <text
                  textAnchor="middle"
                  dy=".35em"
                  fill="#e1e0cc"
                  fontSize={9}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>

        {hovered !== null && hovered < visibleEntities.length && (
          <div
            className="absolute pointer-events-none border border-border bg-card px-4 py-3 max-w-56 z-10"
            style={{
              left: Math.min(tooltipPos.x + 12, 450),
              top: Math.max(tooltipPos.y - 40, 8),
            }}
          >
            <p className="font-mono text-sm text-foreground">
              {visibleEntities[hovered].name}
            </p>
            <p className="font-mono text-xs text-muted mt-1">
              Type: {visibleEntities[hovered].type}
            </p>
            <p className="font-mono text-xs text-muted">
              Chapters: {visibleEntities[hovered].first_appearance}
              {"\u2013"}
              {visibleEntities[hovered].last_mentioned}
            </p>
            <p className="font-mono text-xs text-muted">
              Status: {visibleEntities[hovered].status}
            </p>
          </div>
        )}

        <div className="absolute bottom-3 left-3 flex gap-4">
          {legend.map((l) => (
            <div key={l.shape} className="flex items-center gap-1.5">
              {l.shape === "circle" && (
                <span className="inline-block w-2 h-2 rounded-full border border-border" />
              )}
              {l.shape === "square" && (
                <span className="inline-block w-2 h-2 border border-border" />
              )}
              {l.shape === "diamond" && (
                <span className="inline-block w-2 h-2 border border-border rotate-45" />
              )}
              {l.shape === "hexagon" && (
                <span
                  className="inline-block w-2 h-2 border border-border"
                  style={{ clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" }}
                />
              )}
              <span className="font-mono text-[10px] text-muted">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {visibleEntities.length === 0 && (
        <p className="font-mono text-xs text-muted italic text-center py-8">
          No entities found for chapter {chapter}.
        </p>
      )}
    </div>
  );
}
