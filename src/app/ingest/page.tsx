"use client";

import dynamic from "next/dynamic";
import { useState, useCallback } from "react";
import { useIngest } from "@/hooks/use-story";
import { useStory } from "@/lib/story-context";
import ReviewPanel from "@/components/review-panel";
import StorySelector from "@/components/story-selector";
import { NAV_ITEMS } from "@/lib/nav-data";
import Link from "next/link";

const RichEditor = dynamic(() => import("@/components/rich-editor"), { ssr: false });

function stripHtml(html: string) {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}

export default function IngestPage() {
  const [chapterId, setChapterId] = useState("");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [html, setHtml] = useState("");
  const { ingest, loading, review, error } = useIngest();
  const { currentStory } = useStory();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterId || !html) return;
    const text = stripHtml(html);
    if (!text.trim()) return;
    await ingest(parseInt(chapterId), text, title || undefined, author.trim() || undefined, currentStory);
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <nav className="flex items-center justify-between border-b border-border pb-5 mb-10">
        <Link href="/" className="font-mono text-sm tracking-widest text-foreground uppercase">INKWELL</Link>
        <div className="flex items-center gap-4">
          <StorySelector />
          {NAV_ITEMS.filter((item) => item !== "Stories").map((item) => (
            <Link key={item} href={`/${item.toLowerCase()}`} className="font-mono text-xs text-muted hover:text-foreground transition-colors">{item}</Link>
          ))}
        </div>
      </nav>

      <div className="mb-6 font-mono text-[10px] text-muted tracking-wider">Story: {currentStory}</div>

      <h1 className="font-mono text-xs text-muted tracking-widest uppercase mb-8">Ingest Chapter</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex gap-4">
          <div className="w-20">
            <input
              type="number"
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="w-full border border-border bg-card px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
              placeholder="#"
              required
            />
          </div>
          <div className="flex-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-border bg-card px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
              placeholder="Title (optional)"
            />
          </div>
        </div>

        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="w-full border border-border bg-card px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
          placeholder="Author name"
        />

        <RichEditor value={html} onChange={setHtml} placeholder="Write your chapter..." />

        <button
          type="submit"
          disabled={loading}
          className="border border-foreground px-5 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-30"
        >
          {loading ? "Processing..." : "Ingest Chapter"}
        </button>
      </form>

      {loading && (
        <div className="mt-8 space-y-2">
          {["Remembering", "Extracting entities", "Detecting contradictions", "Improving graph"].map(
            (step, i) => (
              <div key={i} className="flex items-center gap-2 font-mono text-xs text-muted animate-pulse">
                <span className="h-1 w-1 rounded-full bg-foreground" />
                {step}
              </div>
            )
          )}
        </div>
      )}

      {error && (
        <div className="mt-6 font-mono text-xs text-muted">{error}</div>
      )}

      {review && <ReviewPanel review={review} />}
    </div>
  );
}
