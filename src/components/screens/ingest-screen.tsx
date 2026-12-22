"use client";

import dynamic from "next/dynamic";
import { useStory } from "@/lib/story-context";
import { Loading } from "@/components/status";

// The form restores a draft from this device, so it only renders in the browser.
const ChapterForm = dynamic(() => import("@/components/chapter-form"), {
  ssr: false,
  loading: () => <Loading label="Opening the editor" rows={4} />,
});

export default function IngestScreen() {
  const { currentStory } = useStory();
  return <ChapterForm key={currentStory} story={currentStory} />;
}
