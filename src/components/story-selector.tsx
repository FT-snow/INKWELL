"use client";

import { useStory } from "@/lib/story-context";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";

export default function StorySelector() {
  const { currentStory, stories, setCurrentStory } = useStory();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 font-mono text-[10px] sm:text-xs text-muted hover:text-foreground hover:border-border-hover transition-colors"
      >
        {currentStory}
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-50 min-w-[140px] rounded-lg border border-border bg-card py-1 shadow-lg">
            {stories.map((name) => (
              <button
                key={name}
                onClick={() => { setCurrentStory(name); setOpen(false); }}
                className={`w-full px-3 py-1.5 text-left font-mono text-[11px] transition-colors ${
                  name === currentStory ? "text-foreground bg-card-hover" : "text-muted hover:text-foreground hover:bg-card-hover"
                }`}
              >
                {name}
              </button>
            ))}
            <div className="border-t border-border mt-1 pt-1">
              <Link
                href="/stories"
                onClick={() => setOpen(false)}
                className="block px-3 py-1.5 font-mono text-[11px] text-muted hover:text-foreground hover:bg-card-hover transition-colors"
              >
                Manage stories...
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
