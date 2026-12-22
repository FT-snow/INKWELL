"use client";

import { useEffect, useRef, useState } from "react";
import Annotations from "@/components/annotations";
import { chapterSpan, formatValue, humanize } from "@/lib/format";
import type { Entity, Chapter } from "@/lib/types";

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

function Attributes({ title, items }: { title: string; items: [string, unknown][] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-7">
      <h4 className="text-section font-semibold">{title}</h4>
      <dl className="mt-1">
        {items.map(([k, v]) => (
          <div key={k} className="grid gap-x-4 border-b border-line py-2.5 text-base sm:grid-cols-[9rem_1fr]">
            <dt className="text-muted">{humanize(k)}</dt>
            <dd className="[overflow-wrap:anywhere]">{formatValue(v)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Detail({ character: c, chapters, onBack }: { character: Entity; chapters: Chapter[]; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // On a phone the list is replaced by this view, so focus follows it.
    if (window.matchMedia("(max-width: 767px)").matches) heading.current?.focus();
  }, []);

  const { physical, relationships, other } = groupAttributes(c.attributes ?? {});
  const span = [...new Map(chapters.map((ch) => [ch.chapter_id, ch])).values()]
    .filter((ch) => ch.chapter_id >= c.first_appearance && ch.chapter_id <= c.last_mentioned)
    .sort((a, b) => a.chapter_id - b.chapter_id);

  return (
    <div>
      <button type="button" onClick={onBack} className="btn-text mb-2 md:hidden">All characters</button>
      <h3 ref={heading} tabIndex={-1} className="text-2xl font-semibold tracking-[-0.01em] outline-none">{c.name}</h3>
      {c.aliases?.length > 0 && <p className="mt-1 text-base text-muted">Also called {c.aliases.join(", ")}</p>}
      <Annotations targetType="entity" targetId={c.name} />

      <section className="mt-5">
        <h4 className="text-section font-semibold">{chapterSpan(c.first_appearance, c.last_mentioned)}</h4>
        <ol className="mt-2 space-y-1.5 text-base">
          {span.map((ch) => (
            <li key={ch.chapter_id} className="flex flex-wrap gap-x-3">
              <span className="w-5 text-right tabular-nums text-muted">{ch.chapter_id}</span>
              <span>{ch.title || "Untitled"}</span>
              <span className="text-muted">
                {ch.chapter_id === c.first_appearance && "First appears"}
                {c.first_appearance !== c.last_mentioned && ch.chapter_id === c.last_mentioned && "Last mentioned"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Attributes title="Appearance" items={physical} />
      <Attributes title="Ties to others" items={relationships} />
      <Attributes title="Details" items={other} />
      {physical.length + relationships.length + other.length === 0 && (
        <p className="mt-6 text-base text-muted">No details recorded yet.</p>
      )}
    </div>
  );
}

export default function CharacterArc({ entities, chapters }: { entities: Entity[]; chapters: Chapter[] }) {
  const [selected, setSelected] = useState("");
  const characters = entities
    .filter((e) => e.type === "character")
    .sort((a, b) => a.first_appearance - b.first_appearance || a.name.localeCompare(b.name));

  if (characters.length === 0) {
    return <p className="text-base text-muted">No characters on record yet. Inkwell looks for them each time you add a chapter.</p>;
  }

  // On wide screens the first character is shown until one is chosen.
  const current = characters.find((c) => c.name === selected) ?? characters[0];

  return (
    <div className="grid gap-10 md:grid-cols-[18rem_minmax(0,1fr)]">
      <ul className={`${selected ? "hidden md:block" : ""} self-start`}>
        {characters.map((c) => (
          <li key={c.name}>
            <button
              type="button"
              aria-current={c === current || undefined}
              onClick={() => setSelected(c.name)}
              className={`flex min-h-11 w-full flex-wrap items-baseline justify-between gap-x-3 rounded-control py-2.5 text-left text-base transition-colors hover:bg-surface md:px-3 ${c === current ? "md:bg-raised" : ""}`}
            >
              <span className="font-medium">
                {c.name}
                {c.status === "archived" && <span className="font-normal text-muted"> (archived)</span>}
              </span>
              <span className="text-meta text-muted">{chapterSpan(c.first_appearance, c.last_mentioned)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={selected ? "" : "hidden md:block"}>
        <Detail key={current.name} character={current} chapters={chapters} onBack={() => setSelected("")} />
      </div>
    </div>
  );
}
