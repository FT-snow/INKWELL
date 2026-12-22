import type { Metadata } from "next";
import Screen from "@/components/screen";
import StoriesScreen from "@/components/screens/stories-screen";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesPage() {
  return (
    <Screen title="Stories" intro="Each story has its own memory. The open one is what you write in and ask about." crop="100% 88%">
      <StoriesScreen />
    </Screen>
  );
}
