import type { Metadata } from "next";
import { Suspense } from "react";
import Screen from "@/components/screen";
import { Loading } from "@/components/status";
import QueryScreen from "@/components/screens/query-screen";

export const metadata: Metadata = { title: "Ask" };

export default function QueryPage() {
  return (
    <Screen
      title="Ask your story"
      intro="Inkwell answers from the chapters you have added, and says so when they don't cover it."
      crop="100% 36%"
    >
      <Suspense fallback={<Loading label="Opening" />}>
        <QueryScreen />
      </Suspense>
    </Screen>
  );
}
