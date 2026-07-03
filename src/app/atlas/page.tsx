"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import TimelineView from "@/components/timeline-view";
import TensionMap from "@/components/tension-map";
import CharacterArc from "@/components/character-arc";
import RelationshipGraph from "@/components/relationship-graph";
import StorySelector from "@/components/story-selector";
import { useStory } from "@/lib/story-context";
import { NAV_ITEMS } from "@/lib/nav-data";
import type { HistoryData } from "@/lib/types";

const TABS = ["Timeline", "Tension", "Characters", "Relationships"] as const;
type Tab = (typeof TABS)[number];

export default function AtlasPage() {
  const { currentStory } = useStory();
  const [data, setData] = useState<HistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("Timeline");
  const [selectedCharacter, setSelectedCharacter] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/history?story_name=${encodeURIComponent(currentStory)}`)
      .then((r) => r.json())
      .then((d) => { setData(d as HistoryData); setLoading(false); })
      .catch(() => { setLoading(false); });
  }, [currentStory]);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <nav className="flex items-center justify-between border-b border-border pb-5 mb-10">
        <Link href="/" className="font-mono text-sm tracking-widest text-foreground uppercase">INKWELL</Link>
        <div className="flex items-center gap-4">
          <StorySelector />
          {NAV_ITEMS.filter((i) => i !== "Stories").map((item) => (
            <Link key={item} href={`/${item.toLowerCase()}`} className="font-mono text-xs text-muted hover:text-foreground transition-colors">{item}</Link>
          ))}
        </div>
      </nav>

      <div className="mb-6 font-mono text-[10px] text-muted tracking-wider">Story: {currentStory}</div>

      <div className="flex items-center gap-6 mb-8 border-b border-border pb-4">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`font-mono text-xs tracking-widest uppercase transition-colors ${
              tab === t ? "text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="font-mono text-xs text-muted animate-pulse">Loading...</p>
      ) : !data ? (
        <p className="font-mono text-sm text-muted">No story data yet.</p>
      ) : (
        <>
          {tab === "Timeline" && <TimelineView threads={data.threads} chapters={data.chapters} />}
          {tab === "Tension" && <TensionMap threads={data.threads} chapters={data.chapters} entities={data.entities} />}
          {tab === "Characters" && (
            <CharacterArc
              entities={data.entities}
              chapters={data.chapters}
              selectedCharacter={selectedCharacter}
              onSelectCharacter={setSelectedCharacter}
            />
          )}
          {tab === "Relationships" && (
            <RelationshipGraph entities={data.entities} chapters={data.chapters} />
          )}
        </>
      )}
    </div>
  );
}
