import type { Entity, Thread } from "@/lib/types";

/** Questions built from what the story really contains, with general ones as a fallback. */
export function suggestQuestions(entities: Entity[], threads: Thread[]): string[] {
  const latest = (a: Entity, b: Entity) => b.last_mentioned - a.last_mentioned;
  const character = entities.filter((e) => e.type === "character").sort(latest)[0];
  const place = entities.filter((e) => e.type === "location").sort(latest)[0];
  const open = threads.some((t) => t.status === "open");

  return [
    character ? `What do we know about ${character.name}?` : "What do we know about the main character?",
    open || threads.length === 0 ? "Which plot threads are still unresolved?" : "How were the plot threads resolved?",
    place ? `What has the story established about ${place.name}?` : "Describe the world and its rules",
  ];
}
