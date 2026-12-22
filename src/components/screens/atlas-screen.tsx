"use client";

import { useState } from "react";
import Link from "next/link";
import CharacterArc from "@/components/character-arc";
import RelationshipGraph from "@/components/relationship-graph";
import TensionMap from "@/components/tension-map";
import TimelineView from "@/components/timeline-view";
import Tabs from "@/components/tabs";
import { Empty, ErrorNotice, Loading } from "@/components/status";
import { useHistory } from "@/hooks/use-story";
import { useStory } from "@/lib/story-context";

const TABS = [
  { id: "timeline", label: "Timeline" },
  { id: "tension", label: "Tension" },
  { id: "characters", label: "Characters" },
  { id: "relationships", label: "Relationships" },
] as const;

export default function AtlasScreen() {
  const { currentStory } = useStory();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("timeline");
  const { data, error, loading, reload } = useHistory(currentStory);

  if (error) return <ErrorNotice error={error} onRetry={reload}>The atlas for {currentStory} didn&apos;t load.</ErrorNotice>;
  if (loading || !data) return <Loading label="Loading the atlas" rows={5} />;
  if (data.chapters.length === 0) {
    return (
      <Empty title={`${currentStory} has no chapters yet`} action={<Link href="/ingest" className="btn btn-primary">Add the first chapter</Link>}>
        The atlas draws itself from the chapters you add.
      </Empty>
    );
  }

  return (
    <Tabs label="Atlas views" tabs={TABS} value={tab} onChange={setTab}>
      {tab === "timeline" && <TimelineView threads={data.threads} chapters={data.chapters} />}
      {tab === "tension" && <TensionMap threads={data.threads} chapters={data.chapters} contradictions={data.contradictions} />}
      {tab === "characters" && <CharacterArc key={currentStory} entities={data.entities} chapters={data.chapters} />}
      {tab === "relationships" && <RelationshipGraph key={currentStory} entities={data.entities} chapters={data.chapters} />}
    </Tabs>
  );
}
