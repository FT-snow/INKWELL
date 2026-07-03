"use client";

import type { Entity, Chapter } from "@/lib/types";

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function groupAttributes(attrs: Record<string, unknown>) {
  const physical: [string, unknown][] = [];
  const relationships: [string, unknown][] = [];
  const other: [string, unknown][] = [];

  for (const [k, v] of Object.entries(attrs)) {
    const lk = k.toLowerCase();
    if (
      lk.includes("hair") ||
      lk.includes("eye") ||
      lk.includes("height") ||
      lk.includes("build") ||
      lk.includes("appearance") ||
      lk.includes("age") ||
      lk.includes("look") ||
      lk.includes("skin") ||
      lk.includes("face")
    ) {
      physical.push([k, v]);
    } else if (
      lk.includes("relation") ||
      lk.includes("friend") ||
      lk.includes("ally") ||
      lk.includes("enemy") ||
      lk.includes("family") ||
      lk.includes("parent") ||
      lk.includes("child") ||
      lk.includes("spouse") ||
      lk.includes("lover") ||
      lk.includes("partner") ||
      lk.includes("sibling")
    ) {
      relationships.push([k, v]);
    } else {
      other.push([k, v]);
    }
  }

  return { physical, relationships, other };
}

interface Props {
  entities: Entity[];
  chapters: Chapter[];
  selectedCharacter: string;
  onSelectCharacter: (name: string) => void;
}

export default function CharacterArc({
  entities,
  chapters,
  selectedCharacter,
  onSelectCharacter,
}: Props) {
  const characters = entities.filter((e) => e.type === "character");

  if (!selectedCharacter) {
    return (
      <div>
        <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-4">Characters</h2>
        <div className="space-y-2">
          {characters.length === 0 && (
            <p className="font-mono text-xs text-muted italic">No characters found.</p>
          )}
          {characters.map((c) => (
            <button
              key={c.name}
              onClick={() => onSelectCharacter(c.name)}
              className="w-full text-left border border-border px-4 py-3 font-mono text-sm text-foreground hover:bg-card-hover transition-colors"
            >
              <span className="text-foreground">{c.name}</span>
              <span className="text-muted ml-2">({c.status})</span>
              <span className="text-muted ml-2 text-xs">
                Ch.{c.first_appearance}–{c.last_mentioned}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const character = entities.find((e) => e.name === selectedCharacter);
  if (!character) return null;

  const timelineChapters = chapters.filter(
    (ch) =>
      ch.chapter_id >= character.first_appearance &&
      ch.chapter_id <= character.last_mentioned
  );

  const { physical, relationships, other } = groupAttributes(character.attributes);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-mono text-lg text-foreground">{character.name}</h2>
          <p className="font-mono text-xs text-muted mt-1">
            {character.type} &middot; Ch.{character.first_appearance}–{character.last_mentioned}{" "}
            &middot; {character.status}
          </p>
        </div>
        <button
          onClick={() => onSelectCharacter("")}
          className="border border-border px-3 py-1.5 font-mono text-xs text-muted hover:text-foreground hover:border-foreground transition-colors"
        >
          &larr; Back
        </button>
      </div>

      <div className="relative pl-6 border-l border-border">
        {timelineChapters.length === 0 && (
          <p className="font-mono text-xs text-muted italic py-4">No chapter data.</p>
        )}
        {timelineChapters.map((ch, i) => {
          const chapterAttrs =
            ch.chapter_id === character.last_mentioned
              ? getChapterAttrs(character, ch.chapter_id)
              : [];
          return (
            <div key={ch.chapter_id} className="relative pb-6 last:pb-0">
              <div
                className={`absolute -left-[25px] top-0 w-3 h-3 rounded-full border ${
                  ch.chapter_id === character.first_appearance
                    ? "bg-foreground border-foreground"
                    : ch.chapter_id === character.last_mentioned
                      ? "bg-background border-foreground"
                      : "bg-background border-border"
                }`}
              />
              <p className="font-mono text-xs text-muted mb-1">
                Ch.{ch.chapter_id}
                {ch.title ? ` — ${ch.title}` : ""}
              </p>
              {ch.chapter_id === character.first_appearance && (
                <p className="font-mono text-xs text-foreground">First appearance</p>
              )}
              {ch.chapter_id === character.last_mentioned && (
                <p className="font-mono text-xs text-foreground">Last mentioned</p>
              )}
              {chapterAttrs.length > 0 && (
                <div className="mt-2 space-y-0.5">
                  {chapterAttrs.map(([key, value]) => (
                    <p key={key} className="font-mono text-xs text-muted">
                      <span className="text-muted">{key}:</span> {formatValue(value)}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 border-t border-border pt-6">
        <h3 className="font-mono text-xs text-muted tracking-widest uppercase mb-4">
          Attributes
        </h3>

        {physical.length > 0 && (
          <div className="mb-5">
            <p className="font-mono text-[10px] text-muted tracking-wider uppercase mb-2">
              Physical
            </p>
            <div className="space-y-1.5">
              {physical.map(([k, v]) => (
                <div key={k} className="flex gap-3 font-mono text-sm">
                  <span className="text-muted w-28 shrink-0">{k}</span>
                  <span className="text-foreground">{formatValue(v)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {relationships.length > 0 && (
          <div className="mb-5">
            <p className="font-mono text-[10px] text-muted tracking-wider uppercase mb-2">
              Relationships
            </p>
            <div className="space-y-1.5">
              {relationships.map(([k, v]) => (
                <div key={k} className="flex gap-3 font-mono text-sm">
                  <span className="text-muted w-28 shrink-0">{k}</span>
                  <span className="text-foreground">{formatValue(v)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {other.length > 0 && (
          <div>
            <p className="font-mono text-[10px] text-muted tracking-wider uppercase mb-2">
              Other
            </p>
            <div className="space-y-1.5">
              {other.map(([k, v]) => (
                <div key={k} className="flex gap-3 font-mono text-sm">
                  <span className="text-muted w-28 shrink-0">{k}</span>
                  <span className="text-foreground">{formatValue(v)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {Object.keys(character.attributes).length === 0 && (
          <p className="font-mono text-xs text-muted italic">No attributes recorded.</p>
        )}
      </div>
    </div>
  );
}

function getChapterAttrs(entity: Entity, chapterId: number): [string, unknown][] {
  return Object.entries(entity.attributes);
}
