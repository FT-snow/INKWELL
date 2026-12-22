import type { Metadata } from "next";
import Screen from "@/components/screen";
import AtlasScreen from "@/components/screens/atlas-screen";

export const metadata: Metadata = { title: "Atlas" };

export default function AtlasPage() {
  return (
    <Screen title="Story atlas" intro="Every thread, contradiction and character on record, chapter by chapter." crop="20% 16%">
      <AtlasScreen />
    </Screen>
  );
}
