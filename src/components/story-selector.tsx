"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import { useStory } from "@/lib/story-context";

export default function StorySelector() {
  const { currentStory, stories, setCurrentStory } = useStory();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const itemClass =
    "flex min-h-11 w-full items-center justify-between gap-3 px-4 text-left text-ui text-cream transition-colors hover:bg-raised focus-visible:-outline-offset-2";

  return (
    <div
      ref={root}
      className="relative min-w-0"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Current story: ${currentStory}. Change story`}
        className="flex min-h-11 max-w-full items-center gap-2 rounded-control border border-control bg-ground px-3 text-ui font-medium text-cream transition-colors hover:border-cream"
      >
        <span className="max-w-[9rem] truncate sm:max-w-[14rem]">{currentStory}</span>
        <ChevronDown aria-hidden size={16} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-panel border border-control bg-surface shadow-lg shadow-black/40">
          <ul className="max-h-72 overflow-y-auto py-1">
            {stories.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={name === currentStory || undefined}
                  onClick={() => {
                    setCurrentStory(name);
                    setOpen(false);
                    trigger.current?.focus();
                  }}
                  className={itemClass}
                >
                  <span className="truncate">{name}</span>
                  {name === currentStory && <Check aria-hidden size={16} className="shrink-0 text-ember" />}
                </button>
              </li>
            ))}
          </ul>
          <Link href="/stories" onClick={() => setOpen(false)} className={`${itemClass} border-t border-line`}>
            Manage stories
          </Link>
        </div>
      )}
    </div>
  );
}
