import type { Metadata } from "next";
import Screen from "@/components/screen";
import IngestScreen from "@/components/screens/ingest-screen";

export const metadata: Metadata = { title: "Write" };

export default function IngestPage() {
  return (
    <Screen
      title="Add a chapter"
      intro="Write it here or paste it in. Inkwell reads it against everything the story has said so far."
      crop="50% 56%"
    >
      <IngestScreen />
    </Screen>
  );
}
