import type { Metadata } from "next";
import Screen from "@/components/screen";
import NotesScreen from "@/components/screens/notes-screen";

export const metadata: Metadata = { title: "Notes" };

export default function NotesPage() {
  return (
    <Screen title="Notes" intro="What your readers noticed, and what you and your co-writers left for later. Kept for all your stories together." crop="0% 46%">
      <NotesScreen />
    </Screen>
  );
}
