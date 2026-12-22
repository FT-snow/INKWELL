"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Tabs from "@/components/tabs";
import AskTab from "@/components/query/ask-tab";
import WhatIfTab from "@/components/query/what-if-tab";
import AuthorsTab from "@/components/query/authors-tab";
import { useHistory } from "@/hooks/use-story";
import { useStory } from "@/lib/story-context";

const TABS = [
  { id: "ask", label: "Ask" },
  { id: "what-if", label: "What if" },
  { id: "authors", label: "Authors" },
] as const;

export default function QueryScreen() {
  const { currentStory } = useStory();
  const initialQuestion = useSearchParams().get("q") ?? "";
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("ask");
  const history = useHistory(currentStory);

  return (
    <Tabs label="Ways to ask" tabs={TABS} value={tab} onChange={setTab}>
      {/* Tabs stay mounted so an answer in progress survives switching. */}
      <div hidden={tab !== "ask"}>
        <AskTab key={`${currentStory}:${initialQuestion}`} story={currentStory} history={history} initialQuestion={initialQuestion} />
      </div>
      <div hidden={tab !== "what-if"}>
        <WhatIfTab key={currentStory} story={currentStory} history={history} />
      </div>
      <div hidden={tab !== "authors"}>
        <AuthorsTab />
      </div>
    </Tabs>
  );
}
